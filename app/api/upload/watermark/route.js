import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DL_ROOT = path.join(process.cwd(), 'public', 'downloads');
if (!fs.existsSync(DL_ROOT)) fs.mkdirSync(DL_ROOT, { recursive: true });

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, opts);
    let stdout = '', stderr = '';
    child.stdout?.on('data', (d) => { stdout += d.toString(); });
    child.stderr?.on('data', (d) => { stderr += d.toString(); });
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, opts.timeoutMs || 180000);
    child.on('close', (code) => { clearTimeout(timer); code === 0 ? resolve({ stdout, stderr }) : reject(new Error(stderr || stdout || `Exit ${code}`)); });
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
  });
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const preset = formData.get('preset') || 'gemini_br';
    const x = formData.get('x'), y = formData.get('y'), w = formData.get('w'), h = formData.get('h');
    if (!file) return NextResponse.json({ error: 'Dosya gerekli' }, { status: 400 });

    const id = uuidv4();
    const outDir = path.join(DL_ROOT, id);
    fs.mkdirSync(outDir, { recursive: true });

    // Determine extension
    const name = file.name || 'input.mp4';
    const ext = path.extname(name).toLowerCase() || '.mp4';
    const isImage = /\.(jpe?g|png|webp|bmp)$/i.test(ext);
    const inputPath = path.join(outDir, 'input' + ext);
    const bytes = new Uint8Array(await file.arrayBuffer());
    fs.writeFileSync(inputPath, Buffer.from(bytes));

    // Probe dimensions
    const { stdout: probe } = await run('ffprobe', ['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0', inputPath]);
    const [W, H] = probe.trim().split(',').map(Number);

    let region;
    if (x && y && w && h) {
      region = { x: Number(x), y: Number(y), w: Number(w), h: Number(h) };
    } else if (preset === 'gemini_br' || preset === 'bottom_right') {
      const ww = Math.round(W * 0.14);
      const hh = Math.round(H * 0.07);
      region = { x: W - ww - Math.round(W*0.01), y: H - hh - Math.round(H*0.01), w: ww, h: hh };
    } else if (preset === 'bottom_left') {
      const ww = Math.round(W * 0.14); const hh = Math.round(H * 0.07);
      region = { x: Math.round(W*0.01), y: H - hh - Math.round(H*0.01), w: ww, h: hh };
    } else if (preset === 'top_right') {
      const ww = Math.round(W * 0.14); const hh = Math.round(H * 0.07);
      region = { x: W - ww - Math.round(W*0.01), y: Math.round(H*0.01), w: ww, h: hh };
    } else {
      const ww = Math.round(W * 0.14); const hh = Math.round(H * 0.07);
      region = { x: W - ww - Math.round(W*0.01), y: H - hh - Math.round(H*0.01), w: ww, h: hh };
    }

    const outName = 'temiz' + (isImage ? '.jpg' : '.mp4');
    const outPath = path.join(outDir, outName);
    const filter = `delogo=x=${region.x}:y=${region.y}:w=${region.w}:h=${region.h}:show=0`;

    if (isImage) {
      await run('ffmpeg', ['-y','-i',inputPath,'-vf',filter,outPath], { timeoutMs: 60000 });
    } else {
      await run('ffmpeg', ['-y','-i',inputPath,'-vf',filter,'-c:a','copy','-preset','fast', outPath], { timeoutMs: 240000 });
    }

    // Clean input to save space
    try { fs.unlinkSync(inputPath); } catch {}
    const stat = fs.statSync(outPath);
    return NextResponse.json({
      id, file_url: `/downloads/${id}/${encodeURIComponent(outName)}`,
      file_name: outName, size_mb: +(stat.size/(1024*1024)).toFixed(2),
      width: W, height: H, region, is_image: isImage,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export const config = { api: { bodyParser: false } };
