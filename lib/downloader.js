import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export const DL_ROOT = path.join(process.cwd(), 'public', 'downloads');
if (!fs.existsSync(DL_ROOT)) fs.mkdirSync(DL_ROOT, { recursive: true });

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts });
    let stdout = '', stderr = '';
    child.stdout?.on('data', (d) => { stdout += d.toString(); });
    child.stderr?.on('data', (d) => { stderr += d.toString(); });
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, opts.timeoutMs || 180000);
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(stderr || stdout || `Exit ${code}`));
    });
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
  });
}

/** Download a YouTube video with yt-dlp. quality: '1080','720','480','360','audio' */
export async function downloadYouTube({ url, quality = '720' }) {
  const id = uuidv4();
  const outDir = path.join(DL_ROOT, id);
  fs.mkdirSync(outDir, { recursive: true });

  let format;
  if (quality === 'audio') format = 'bestaudio[ext=m4a]/bestaudio';
  else if (quality === '1080') format = 'bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best[height<=1080]';
  else if (quality === '720') format = 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best[height<=720]';
  else if (quality === '480') format = 'bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480]';
  else format = 'bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/best[height<=360]';

  const outTemplate = path.join(outDir, '%(title).80s.%(ext)s');
  await run('yt-dlp', [
    '-f', format,
    '--merge-output-format', 'mp4',
    '--restrict-filenames',
    '--no-playlist',
    '-o', outTemplate,
    url,
  ], { timeoutMs: 180000 });

  const files = fs.readdirSync(outDir).map(f => ({ name: f, size: fs.statSync(path.join(outDir, f)).size }));
  if (!files.length) throw new Error('İndirilen dosya bulunamadı');
  const main = files.sort((a,b) => b.size - a.size)[0];
  return {
    id,
    file_name: main.name,
    file_url: `/downloads/${id}/${encodeURIComponent(main.name)}`,
    size_mb: +(main.size / (1024*1024)).toFixed(2),
  };
}

/** Apply ffmpeg delogo to remove watermark. region: {x,y,w,h} in pixels of source. */
export async function removeWatermark({ inputPath, region, outputName = 'clean.mp4' }) {
  const outDir = path.dirname(inputPath);
  const outPath = path.join(outDir, outputName);
  // delogo params (x=W-w-margin etc if using preset)
  const { x, y, w, h } = region;
  const filter = `delogo=x=${x}:y=${y}:w=${w}:h=${h}:show=0`;
  await run('ffmpeg', ['-y', '-i', inputPath, '-vf', filter, '-c:a', 'copy', outPath], { timeoutMs: 180000 });
  const stat = fs.statSync(outPath);
  return { file_path: outPath, file_name: outputName, size_mb: +(stat.size/(1024*1024)).toFixed(2) };
}

/** Convenience: URL -> download -> delogo -> return public path */
export async function urlRemoveWatermark({ url, region, preset }) {
  const dl = await downloadYouTube({ url, quality: '720' });
  const inputPath = path.join(DL_ROOT, dl.id, dl.file_name);
  // Probe dimensions
  const { stdout } = await run('ffprobe', ['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0', inputPath]);
  const [W, H] = stdout.trim().split(',').map(Number);
  let r = region;
  if (preset === 'gemini_br' || (!r && preset)) {
    // Gemini watermark: bottom-right, roughly 12% wide x 6% tall, 1% margin
    const ww = Math.round(W * 0.14);
    const hh = Math.round(H * 0.07);
    const xx = W - ww - Math.round(W * 0.01);
    const yy = H - hh - Math.round(H * 0.01);
    r = { x: xx, y: yy, w: ww, h: hh };
  }
  if (!r) throw new Error('Bölge veya preset gerekli');
  const out = await removeWatermark({ inputPath, region: r });
  return { id: dl.id, file_name: out.file_name, file_url: `/downloads/${dl.id}/${encodeURIComponent(out.file_name)}`, size_mb: out.size_mb, width: W, height: H, region: r };
}
