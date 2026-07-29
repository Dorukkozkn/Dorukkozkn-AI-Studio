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
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, opts.timeoutMs || 240000);
    child.on('close', (code) => { clearTimeout(timer); code === 0 ? resolve({ stdout, stderr }) : reject(new Error(stderr || stdout || `Exit ${code}`)); });
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
  });
}

async function detectWatermarkAI(imageBase64Jpeg) {
  // Uses OpenAI-compatible vision via Emergent proxy (gemini-2.5-flash)
  const res = await fetch(`${process.env.EMERGENT_LLM_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.EMERGENT_LLM_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gemini/gemini-2.5-flash',
      temperature: 0.1,
      messages: [
        { role: 'system', content: 'You are a computer vision expert. Detect any watermark, logo, TV/app overlay, or brand mark in the image. Return STRICT JSON only. No code fences, no markdown.' },
        { role: 'user', content: [
          { type: 'text', text: 'Find the primary AI/tool watermark or logo in this image (e.g., Gemini/Veo/Runway/Pika/Kling/Luma/Hailuo/TikTok). Return normalized bounding box coordinates (values 0-1 relative to image size). Include a small margin (5-10%) around the watermark so it is fully covered.\n\nReturn ONLY JSON (no markdown, no code fences): { "found": boolean, "confidence": 0-1, "corner": "bottom_right|bottom_left|top_right|top_left|center", "bbox": {"x": 0-1, "y": 0-1, "w": 0-1, "h": 0-1}, "label": "what it says" }\n\nIf no watermark, set found=false. bbox coordinates: x,y = top-left corner. Include 8% margin around detected watermark.' },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64Jpeg}` } },
        ] },
      ],
    }),
  });
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '{}';
  try { return JSON.parse(text); } catch {
    const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    try { return JSON.parse(cleaned); } catch {}
    const m = cleaned.match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : { found: false };
  }
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const preset = String(formData.get('preset') || 'auto');
    const x = formData.get('x'), y = formData.get('y'), w = formData.get('w'), h = formData.get('h');
    if (!file) return NextResponse.json({ error: 'Dosya gerekli' }, { status: 400 });

    const id = uuidv4();
    const outDir = path.join(DL_ROOT, id);
    fs.mkdirSync(outDir, { recursive: true });

    const name = file.name || 'input.mp4';
    const ext = path.extname(name).toLowerCase() || '.mp4';
    const isImage = /\.(jpe?g|png|webp|bmp)$/i.test(ext);
    const inputPath = path.join(outDir, 'input' + ext);
    const bytes = new Uint8Array(await file.arrayBuffer());
    fs.writeFileSync(inputPath, Buffer.from(bytes));

    // Probe dimensions
    const { stdout: probe } = await run('ffprobe', ['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0', inputPath]);
    const [W, H] = probe.trim().split(',').map(Number);

    let region, detection = null;

    if (x && y && w && h) {
      region = { x: Number(x), y: Number(y), w: Number(w), h: Number(h) };
    } else if (preset === 'auto') {
      // Extract a frame for vision detection
      let frameB64;
      if (isImage) {
        // Resize input to <= 1024 for vision analysis to save tokens
        const framePath = path.join(outDir, 'frame.jpg');
        await run('ffmpeg', ['-y','-i',inputPath,'-vf','scale=min(1024\\,iw):-1','-frames:v','1', framePath]);
        frameB64 = fs.readFileSync(framePath).toString('base64');
      } else {
        // Sample a mid-frame
        const framePath = path.join(outDir, 'frame.jpg');
        // Get duration
        let dur = 1;
        try {
          const { stdout: d } = await run('ffprobe', ['-v','error','-show_entries','format=duration','-of','csv=p=0', inputPath]);
          dur = parseFloat(d.trim()) || 1;
        } catch {}
        const ts = Math.max(0, dur * 0.5);
        await run('ffmpeg', ['-y','-ss', String(ts), '-i', inputPath, '-vf','scale=min(1024\\,iw):-1','-frames:v','1', framePath]);
        frameB64 = fs.readFileSync(framePath).toString('base64');
      }
      detection = await detectWatermarkAI(frameB64);
      if (!detection.found || !detection.bbox) {
        return NextResponse.json({ error: 'Filigran bulunamadı — manuel bir konum seçin', detection }, { status: 422 });
      }
      const b = detection.bbox;
      const bx = Math.max(0, Math.round(b.x * W));
      const by = Math.max(0, Math.round(b.y * H));
      const bw = Math.min(W - bx, Math.round(b.w * W));
      const bh = Math.min(H - by, Math.round(b.h * H));
      region = { x: bx, y: by, w: bw, h: bh };
    } else {
      // Fixed presets
      const ww = Math.round(W * 0.16), hh = Math.round(H * 0.08), m = Math.round(W * 0.015);
      if (preset === 'gemini_br' || preset === 'bottom_right') region = { x: W-ww-m, y: H-hh-m, w: ww, h: hh };
      else if (preset === 'bottom_left') region = { x: m, y: H-hh-m, w: ww, h: hh };
      else if (preset === 'top_right') region = { x: W-ww-m, y: m, w: ww, h: hh };
      else if (preset === 'top_left') region = { x: m, y: m, w: ww, h: hh };
      else region = { x: W-ww-m, y: H-hh-m, w: ww, h: hh };
    }

    // Clamp region
    region.x = Math.max(1, Math.min(region.x, W-2));
    region.y = Math.max(1, Math.min(region.y, H-2));
    region.w = Math.max(4, Math.min(region.w, W-region.x-1));
    region.h = Math.max(4, Math.min(region.h, H-region.y-1));

    const outName = 'temiz' + (isImage ? '.jpg' : '.mp4');
    const outPath = path.join(outDir, outName);
    const filter = `delogo=x=${region.x}:y=${region.y}:w=${region.w}:h=${region.h}:show=0`;

    if (isImage) {
      await run('ffmpeg', ['-y','-i',inputPath,'-vf',filter,outPath], { timeoutMs: 60000 });
    } else {
      await run('ffmpeg', ['-y','-i',inputPath,'-vf',filter,'-c:a','copy','-preset','veryfast', outPath], { timeoutMs: 300000 });
    }

    try { fs.unlinkSync(inputPath); } catch {}
    const stat = fs.statSync(outPath);
    return NextResponse.json({
      id, file_url: `/downloads/${id}/${encodeURIComponent(outName)}`,
      file_name: outName, size_mb: +(stat.size/(1024*1024)).toFixed(2),
      width: W, height: H, region, is_image: isImage,
      detection,
      auto: preset === 'auto',
    });
  } catch (e) {
    console.error('watermark error', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
