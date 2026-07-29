import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { llmJSON, llmChat, getLLM } from '@/lib/emergent-llm';
import { geminiAnalyzeYouTube } from '@/lib/gemini';
import { resolveChannel, fetchRecentVideos, parseISO8601Duration } from '@/lib/youtube';
import { downloadYouTube, urlRemoveWatermark } from '@/lib/downloader';
import { db } from '@/lib/mongo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function ok(data, init) { return NextResponse.json(data, init); }
function err(message, status = 500) { return NextResponse.json({ error: message }, { status }); }

async function getPath({ params }) {
  const p = await params;
  return (p?.path || []).join('/');
}

/* ================= GET ================= */
export async function GET(req, ctx) {
  const path = await getPath(ctx);
  const url = new URL(req.url);

  if (path === '' || path === 'health') return ok({ status: 'ok', app: '@Dorukkozkn', time: new Date().toISOString() });

  if (path === 'history') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const items = await database.collection('history').find({}).sort({ createdAt: -1 }).limit(50).toArray();
    return ok({ items: items.map(({ _id, ...rest }) => rest) });
  }

  if (path === 'favorites') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const items = await database.collection('favorites').find({}).sort({ createdAt: -1 }).toArray();
    return ok({ items: items.map(({ _id, ...rest }) => rest) });
  }

  if (path === 'prompts') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const items = await database.collection('prompts').find({}).sort({ createdAt: -1 }).toArray();
    return ok({ items: items.map(({ _id, ...rest }) => rest) });
  }

  if (path === 'assets') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const items = await database.collection('assets').find({}).sort({ createdAt: -1 }).toArray();
    return ok({ items: items.map(({ _id, ...rest }) => rest) });
  }

  if (path === 'calendar') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const items = await database.collection('calendar').find({}).sort({ date: 1 }).toArray();
    return ok({ items: items.map(({ _id, ...rest }) => rest) });
  }

  if (path === 'dashboard/stats') {
    const database = await db();
    let generations = 0, favCount = 0, promptCount = 0, historyCount = 0;
    if (database) {
      generations = await database.collection('history').countDocuments({});
      favCount = await database.collection('favorites').countDocuments({});
      promptCount = await database.collection('prompts').countDocuments({});
      historyCount = await database.collection('history').countDocuments({});
    }
    return ok({ generations, favorites: favCount, prompts: promptCount, history: historyCount });
  }

  if (path === 'settings/channel') {
    const database = await db();
    if (!database) return ok({ channel: null });
    const doc = await database.collection('settings').findOne({ id: 'default' });
    return ok({ channel: doc?.channel || null, connectedAt: doc?.connectedAt || null });
  }

  if (path === 'instagram/clients') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const items = await database.collection('ig_clients').find({}).sort({ createdAt: -1 }).toArray();
    return ok({ items: items.map(({ _id, ...rest }) => rest) });
  }

  if (path === 'instagram/dashboard/stats') {
    const database = await db();
    let clients = 0, activeClients = 0, monthlyRevenue = 0, generations = 0;
    if (database) {
      clients = await database.collection('ig_clients').countDocuments({});
      activeClients = await database.collection('ig_clients').countDocuments({ status: 'active' });
      const active = await database.collection('ig_clients').find({ status: 'active' }).toArray();
      monthlyRevenue = active.reduce((s, c) => s + (Number(c.monthlyFee) || 0), 0);
      generations = await database.collection('history').countDocuments({ kind: { $regex: '^ig_' } });
    }
    return ok({ clients, activeClients, monthlyRevenue, generations });
  }

  return err('Bulunamadı', 404);
}

/* ================= POST / DELETE ================= */
export async function DELETE(req, ctx) {
  const path = await getPath(ctx);
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (!id) return err('id gerekli', 400);
  const database = await db();
  if (!database) return err('DB unavailable', 500);
  const collections = { favorites: 'favorites', prompts: 'prompts', assets: 'assets', calendar: 'calendar' };
  const seg = path.split('/')[0];
  // Handle nested paths like instagram/clients
  if (path === 'instagram/clients') {
    await database.collection('ig_clients').deleteOne({ id });
    return ok({ ok: true });
  }
  if (!collections[seg]) return err('Bulunamadı', 404);
  await database.collection(collections[seg]).deleteOne({ id });
  return ok({ ok: true });
}

export async function POST(req, ctx) {
  const path = await getPath(ctx);
  let body = {};
  try { body = await req.json(); } catch {}

  try {
    /* ---- YouTube channel resolve ---- */
    if (path === 'youtube/channel') {
      const { input } = body;
      if (!input) return err('input gerekli', 400);
      const channel = await resolveChannel(input);
      const videos = await fetchRecentVideos(channel, 25);
      return ok({ channel: shapeChannel(channel), videos });
    }

    /* ---- STRATEGIST (flagship) ---- */
    if (path === 'strategist/generate') {
      const { channelInput, count = 25, focus = '' } = body;
      if (!channelInput) return err('Kanal gerekli', 400);
      const channel = await resolveChannel(channelInput);
      const videos = await fetchRecentVideos(channel, 30);
      const avgViews = videos.length ? Math.round(videos.reduce((s,v)=>s+v.views,0)/videos.length) : 0;
      const topVideos = [...videos].sort((a,b)=>b.views-a.views).slice(0,10);
      const worstVideos = [...videos].sort((a,b)=>a.views-b.views).slice(0,5);
      const avgDurationSec = videos.length ? Math.round(videos.reduce((s,v)=>s+parseISO8601Duration(v.duration),0)/videos.length) : 0;
      const channelSummary = {
        title: channel.snippet.title,
        subscribers: Number(channel.statistics.subscriberCount || 0),
        totalViews: Number(channel.statistics.viewCount || 0),
        videoCount: Number(channel.statistics.videoCount || 0),
        description: (channel.snippet.description || '').slice(0, 400),
        topics: (channel.topicDetails?.topicCategories || []).map(t => t.split('/').pop().replace(/_/g,' ')),
        country: channel.snippet.country,
        avgViewsPerVideo: avgViews,
        avgDurationSeconds: avgDurationSec,
        topPerformingTitles: topVideos.map(v => ({ title: v.title, views: v.views, tags: v.tags.slice(0,8) })),
        underperformingTitles: worstVideos.map(v => ({ title: v.title, views: v.views })),
      };
      const system = `Sen dünyanın en iyi YouTube büyüme stratejisti ve viral içerik mimarısın. Bir kanalı derinlemesine analiz eder, en iyi içeriklerini neyin viral yaptığını çözer, ve kanalın niş'ine + izleyicisine uygun TAZE ve YÜKSEK VIRAL POTANSIYELLI video fikirleri üretirsin. SADECE geçerli JSON döndür. Prose, markdown, code fences YOK. TÜM METİNLER TÜRKÇE olacak.`;
      const user = `KANAL VERİSİ:\n${JSON.stringify(channelSummary, null, 2)}\n\nKULLANICI ODAK (opsiyonel): ${focus || 'yok'}\n\nGÖREV:\nBU kanal için tam olarak ${count} adet benzersiz, tekrarsız, yüksek potansiyelli video fikri üret. En iyi başlıklardaki desenleri (kanca, duygusal tetikleyici, merak boşluğu, sayı, kontrast) çöz. Her fikir kanala doğal hissetmeli ama daha yüksek görüntülenme bölgesine itmeli.\n\nHer fikir için gerçekçi tahmin skorları (0-100 arası tam sayı, görüntülenme/abone/gelir tam sayı). Kanalın gerçek ortalama görüntülenmesi (${avgViews}) ve abone sayısı (${channelSummary.subscribers}) baz alınmalı. Absürt sayılar üretme.\n\nBu ŞEMA ile JSON dön:\n{\n  "analysis": {\n    "channel_dna": "1-2 cümlede bu kanalı ne çalıştırıyor",\n    "winning_patterns": ["desen 1","desen 2","desen 3"],\n    "gaps_and_opportunities": ["fırsat 1","fırsat 2"],\n    "best_upload_window": "örn. Sal-Per 19:00-21:00 TR"\n  },\n  "ideas": [\n    {\n      "title": "70 karakter altı tıklanabilir Türkçe başlık",\n      "thumbnail_concept": "görsel: özne, ifade, metin, renkler",\n      "hook": "ilk 8 saniyelik sözlü kanca",\n      "script_outline": ["beat 1","beat 2","beat 3","beat 4","beat 5"],\n      "scene_list": ["sahne 1","sahne 2","sahne 3"],\n      "ai_prompt": "AI video modelinin b-roll üretmesi için verilecek prompt",\n      "seo": { "description":"2-3 satırlık YouTube açıklaması","tags":["etiket1"],"hashtags":["#bir"],"keywords":["kw1"] },\n      "best_upload_time": "gün + saat aralığı",\n      "expected_audience": "örn. 18-34, TR, teknoloji meraklıları",\n      "scores": { "virality":0-100,"competition":0-100,"rpm":0-100,"growth":0-100,"difficulty":0-100,"overall":0-100 },\n      "estimates": { "views_30d":0,"subscribers_30d":0,"revenue_usd_30d":0 }\n    }\n  ]\n}\n\nKURALLAR:\n- ideas.length TAM OLARAK ${count}\n- ideas dizisi scores.overall'a göre AZALAN sıralı\n- Aynı başlık tekrarlanmasın\n- Başlıklar en üst seviye YouTube başlıkları gibi: sayılar, duygusal ödül, merak boşluğu\n- Tüm metin TÜRKÇE`;
      const result = await llmJSON({ system, user, model: 'gpt-4o', temperature: 0.85, max_tokens: 8000 });
      const record = {
        id: uuidv4(), kind: 'strategist',
        channelId: channel.id, channelTitle: channel.snippet.title,
        channelThumbnail: channel.snippet.thumbnails?.default?.url,
        count, focus, createdAt: new Date().toISOString(),
        result, channelSummary,
      };
      const database = await db();
      if (database) await database.collection('history').insertOne(record);
      return ok(record);
    }

    /* ---- SEO ---- */
    if (path === 'seo/generate') {
      const { topic, keywords = '' } = body;
      if (!topic) return err('Konu gerekli', 400);
      const result = await llmJSON({
        system: 'Sen YouTube SEO uzmanısın. SADECE JSON, TÜRKÇE.',
        user: `Konu: ${topic}\nAnahtar kelimeler: ${keywords}\n\nJSON: { "titles":[10 tıklanabilir Türkçe başlık], "description":"tam YouTube açıklaması paragraflarla ve hashtag bloğuyla", "tags":[30 etiket], "hashtags":[15 hashtag], "keywords":[20 anahtar kelime], "pinned_comment":"sabitlenmiş yorum", "community_post":"topluluk gönderisi" }`,
        temperature: 0.7,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'seo', topic, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- SCRIPT ---- */
    if (path === 'script/generate') {
      const { topic, style = 'storytelling', length = 'short' } = body;
      if (!topic) return err('Konu gerekli', 400);
      const result = await llmJSON({
        system: 'Sen retention için optimize edilmiş viral YouTube senaryo yazarısın. SADECE JSON, TÜRKÇE.',
        user: `Konu: ${topic}\nStil: ${style}\nUzunluk: ${length} (short=60sn, medium=5dk, long=15dk)\n\nJSON: { "title":"", "hook":"ilk 8 saniye", "script":"[B-ROLL: ...] ve [CUT] işaretlemeli tam senaryo", "chapters":[{"time":"0:00","title":""}], "cta":"eylem çağrısı" }`,
        temperature: 0.9, max_tokens: 6000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'script', topic, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- CHAT ---- */
    if (path === 'chat') {
      const { session_id, message, context = {} } = body;
      if (!message) return err('Mesaj gerekli', 400);
      const sid = session_id || uuidv4();
      const database = await db();
      let history = [];
      if (database) {
        const doc = await database.collection('chat_sessions').findOne({ id: sid });
        history = doc?.messages || [];
      }
      const system = `Sen @Dorukkozkn AI, uzman bir YouTube büyüme yardımcısısın. Yaratıcının kanalını, videolarını, analitiklerini bilirsin. Kısa, öngörülü ve uygulanabilir cevaplar ver. TÜRKÇE.\n\nCONTEXT: ${JSON.stringify(context)}`;
      history.push({ role: 'user', content: message });
      const reply = await llmChat({ system, messages: history, model: 'gpt-4o', temperature: 0.7 });
      history.push({ role: 'assistant', content: reply });
      if (database) {
        await database.collection('chat_sessions').updateOne({ id: sid }, { $set: { id: sid, messages: history, updatedAt: new Date().toISOString() } }, { upsert: true });
      }
      return ok({ session_id: sid, reply, messages: history });
    }

    /* ---- TRENDS (Turkey-focused) ---- */
    if (path === 'trends/explore') {
      const { topic = 'youtube büyüme 2025' } = body;
      const result = await llmJSON({
        system: 'Sen Türkiye pazarına odaklı trend tahmin uzmanısın. YouTube/Google/TikTok/Reddit/X desenlerini bilirsin. SADECE JSON, TÜRKÇE.',
        user: `Konu alanı: ${topic}\nBölge: Türkiye\n\nJSON: { "exploding_keywords":[{"keyword":"","growth":"örn +240%","volume":"örn 1.2M/ay"}], "low_competition":[{"keyword":"","score":0-100}], "seasonal":[{"topic":"","peak_month":""}], "fastest_growing":[{"topic":"","platform":""}] }\n\nSadece Türkiye pazarında güncel ve gerçekçi olanları döndür.`,
        temperature: 0.7,
      });
      return ok(result);
    }

    /* ---- COMPETITOR / CHANNEL ANALYTICS ---- */
    if (path === 'analytics/channel' || path === 'competitor/analyze') {
      const { channelInput } = body;
      if (!channelInput) return err('Kanal gerekli', 400);
      const channel = await resolveChannel(channelInput);
      const videos = await fetchRecentVideos(channel, 30);
      const subs = Number(channel.statistics.subscriberCount || 0);
      const totalViews = Number(channel.statistics.viewCount || 0);
      const videoCount = Number(channel.statistics.videoCount || 0);
      const avgViews = videos.length ? Math.round(videos.reduce((s,v)=>s+v.views,0)/videos.length) : 0;
      const avgLikes = videos.length ? Math.round(videos.reduce((s,v)=>s+v.likes,0)/videos.length) : 0;
      const avgComments = videos.length ? Math.round(videos.reduce((s,v)=>s+v.comments,0)/videos.length) : 0;
      const avgDurationSec = videos.length ? Math.round(videos.reduce((s,v)=>s+parseISO8601Duration(v.duration),0)/videos.length) : 0;
      const engagementRate = avgViews ? +((avgLikes + avgComments) / avgViews * 100).toFixed(2) : 0;
      const top = [...videos].sort((a,b)=>b.views-a.views).slice(0,5);
      const worst = [...videos].sort((a,b)=>a.views-b.views).slice(0,5);
      const uploadDays = {};
      videos.forEach(v => { const d = new Date(v.publishedAt).getDay(); uploadDays[d] = (uploadDays[d]||0)+1; });
      const uploadCadence = videos.length >= 2 ? Math.round((new Date(videos[0].publishedAt) - new Date(videos[videos.length-1].publishedAt))/(videos.length-1)/(1000*60*60*24)) : 0;

      // LLM insights
      const insights = await llmJSON({
        system: 'YouTube analiz uzmanı. SADECE JSON, TÜRKÇE.',
        user: `Kanal: ${channel.snippet.title}\nAbone: ${subs}\nOrt. görüntüleme: ${avgViews}\nEtkileşim: ${engagementRate}%\nEn iyi videolar: ${JSON.stringify(top.map(v=>({title:v.title,views:v.views})))}\nEn düşük videolar: ${JSON.stringify(worst.map(v=>({title:v.title,views:v.views})))}\n\nJSON: { "summary":"3 cümlelik durum özeti", "strengths":["güçlü yön 1","2","3"], "weaknesses":["zayıf yön 1","2","3"], "growth_recommendations":["öneri 1","2","3","4","5"], "predicted_next_month": { "views":"tahmin","subscribers":"tahmin" }, "best_content_type":"örn 8-12 dk teknoloji incelemeleri" }`,
        temperature: 0.5,
      });

      // Revenue estimation (very rough)
      const monthlyViews = Math.round(avgViews * (30 / Math.max(uploadCadence || 7, 1)));
      const rpm = 2.5; // USD, Türkiye ortalaması yaklaşık
      const monthlyRevenueUsd = Math.round(monthlyViews / 1000 * rpm);

      return ok({
        channel: shapeChannel(channel),
        metrics: { subs, totalViews, videoCount, avgViews, avgLikes, avgComments, avgDurationSec, engagementRate, uploadCadence, monthlyViews, monthlyRevenueUsd, rpm },
        top: top.map(v => ({ id: v.id, title: v.title, views: v.views, likes: v.likes, comments: v.comments, thumbnail: v.thumbnail })),
        worst: worst.map(v => ({ id: v.id, title: v.title, views: v.views, thumbnail: v.thumbnail })),
        uploadDays,
        insights,
      });
    }

    /* ---- SHORTS SUGGEST from a YouTube video ---- */
    if (path === 'shorts/suggest') {
      const { videoInput } = body;
      if (!videoInput) return err('Video URL/ID gerekli', 400);
      // extract video id
      const idMatch = String(videoInput).match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || String(videoInput).match(/^([\w-]{11})$/);
      const vid = idMatch ? idMatch[1] : videoInput;
      const meta = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${vid}&key=${process.env.YOUTUBE_API_KEY}`).then(r=>r.json());
      const v = meta.items?.[0];
      if (!v) return err('Video bulunamadı', 404);
      const durationSec = parseISO8601Duration(v.contentDetails.duration);
      const result = await llmJSON({
        system: 'Sen viral Shorts editörüsün. SADECE JSON, TÜRKÇE.',
        user: `Video başlığı: ${v.snippet.title}\nAçıklama: ${(v.snippet.description||'').slice(0,600)}\nSüre: ${durationSec}sn\nGörüntülenme: ${v.statistics.viewCount}\n\n5 adet Shorts fikri üret (10/20/30/60sn karışık). Her biri için: hedef zaman aralığı, kanca, üstteki metin, emoji altyazı örneği (3 satır), hashtag'ler, başlık.\n\nJSON: { "video_title":"", "shorts":[{ "duration_sec":number, "time_range":"örn 03:20 - 03:50", "hook":"", "text_overlay":"", "caption_lines":["🔥 satır 1","satır 2","satır 3"], "hashtags":["#..."], "short_title":"" }] }`,
        temperature: 0.85,
      });
      return ok({ video: { id: v.id, title: v.snippet.title, thumbnail: v.snippet.thumbnails?.high?.url, duration: durationSec, views: Number(v.statistics.viewCount||0) }, ...result });
    }

    /* ---- CAPTIONS translate/generate ---- */
    if (path === 'captions/generate') {
      const { text, language = 'Türkçe', style = 'clean' } = body;
      if (!text) return err('Metin gerekli', 400);
      const result = await llmJSON({
        system: 'Sen çok dilli altyazı üreticisisin. SADECE JSON.',
        user: `Metin: ${text}\nHedef dil: ${language}\nStil: ${style} (clean/emoji/hype)\n\nJSON: { "language":"${language}", "srt":"WEBVTT format string with cue times spread over ~30 seconds", "lines":[{"time":"00:00-00:03","text":""}], "hashtags":["#..."] }`,
        temperature: 0.6,
      });
      return ok(result);
    }

    /* ---- THUMBNAIL analyze (vision) ---- */
    if (path === 'thumbnail/analyze') {
      const { image_url, image_base64 } = body;
      if (!image_url && !image_base64) return err('Görsel gerekli', 400);
      const client = getLLM();
      const image = image_url || `data:image/jpeg;base64,${image_base64}`;
      const res = await client.chat.completions.create({
        model: 'gpt-4o',
        temperature: 0.4,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Sen YouTube thumbnail uzmanısın. Görseli analiz et. SADECE JSON döndür, TÜRKÇE.' },
          { role: 'user', content: [
            { type: 'text', text: 'Bu YouTube thumbnail için analiz yap. JSON: { "ctr_score": 0-100, "readability": 0-100, "emotion": "duygu", "focal_point": "asıl odak", "colors": ["renk1","renk2"], "text_legibility": "iyi/orta/kötü + kısa neden", "strengths": ["+1","+2"], "weaknesses": ["-1","-2"], "improvements": ["iyileştirme 1","2","3"], "predicted_ctr_percent": 3.5, "suggested_titles": ["daha iyi başlık 1","2","3"] }' },
            { type: 'image_url', image_url: { url: image } },
          ] },
        ],
      });
      const text = res.choices?.[0]?.message?.content || '{}';
      let parsed;
      try { parsed = JSON.parse(text); } catch { const m = text.match(/\{[\s\S]*\}/); parsed = m ? JSON.parse(m[0]) : {}; }
      return ok(parsed);
    }

    /* ---- FAVORITES ---- */
    if (path === 'favorites') {
      const { idea, channelTitle } = body;
      if (!idea) return err('Fikir gerekli', 400);
      const record = { id: uuidv4(), idea, channelTitle: channelTitle || '', createdAt: new Date().toISOString() };
      const database = await db();
      if (database) await database.collection('favorites').insertOne(record);
      return ok(record);
    }

    /* ---- PROMPTS CRUD ---- */
    if (path === 'prompts') {
      const { title, body: content, category = 'Genel', variables = [] } = body;
      if (!title || !content) return err('Başlık ve içerik gerekli', 400);
      const record = { id: uuidv4(), title, body: content, category, variables, createdAt: new Date().toISOString() };
      const database = await db();
      if (database) await database.collection('prompts').insertOne(record);
      return ok(record);
    }

    /* ---- ASSETS CRUD ---- */
    if (path === 'assets') {
      const { title, kind = 'note', content = '', tags = [] } = body;
      if (!title) return err('Başlık gerekli', 400);
      const record = { id: uuidv4(), title, kind, content, tags, createdAt: new Date().toISOString() };
      const database = await db();
      if (database) await database.collection('assets').insertOne(record);
      return ok(record);
    }

    /* ---- CALENDAR ---- */
    if (path === 'calendar') {
      const { title, date, note = '', ideaId = '' } = body;
      if (!title || !date) return err('Başlık ve tarih gerekli', 400);
      const record = { id: uuidv4(), title, date, note, ideaId, createdAt: new Date().toISOString() };
      const database = await db();
      if (database) await database.collection('calendar').insertOne(record);
      return ok(record);
    }

    /* ---- AUTO METADATA (Automations) ---- */
    if (path === 'auto/metadata') {
      const { topic } = body;
      if (!topic) return err('Konu gerekli', 400);
      const result = await llmJSON({
        system: 'Sen otomatik YouTube metadata üretecesin. SADECE JSON, TÜRKÇE.',
        user: `Konu: ${topic}\n\nJSON: { "title":"nihai başlık", "description":"tam açıklama", "tags":[20 etiket], "hashtags":[8], "chapters":[{"time":"0:00","title":""}], "thumbnail_prompt":"thumbnail için görsel prompt", "upload_time_suggestion":"gün + saat TR" }`,
        temperature: 0.7,
      });
      return ok(result);
    }

    /* ---- DOWNLOAD info (metadata + qualities) ---- */
    if (path === 'download/info') {
      const { url } = body;
      if (!url) return err('URL gerekli', 400);
      const m = String(url).match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || String(url).match(/^([\w-]{11})$/);
      const vid = m ? m[1] : null;
      if (!vid) return err('Geçerli YouTube URL gerekli', 400);
      const meta = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${vid}&key=${process.env.YOUTUBE_API_KEY}`).then(r=>r.json());
      const v = meta.items?.[0];
      if (!v) return err('Video bulunamadı', 404);
      return ok({
        id: v.id,
        title: v.snippet.title,
        channel: v.snippet.channelTitle,
        thumbnail: v.snippet.thumbnails?.maxres?.url || v.snippet.thumbnails?.high?.url,
        publishedAt: v.snippet.publishedAt,
        duration: parseISO8601Duration(v.contentDetails.duration),
        views: Number(v.statistics.viewCount||0),
        likes: Number(v.statistics.likeCount||0),
        description: v.snippet.description,
        qualities: ['2160p','1440p','1080p','720p','480p','360p','Audio (m4a)'],
        thumbnail_urls: {
          maxres: v.snippet.thumbnails?.maxres?.url,
          high: v.snippet.thumbnails?.high?.url,
          medium: v.snippet.thumbnails?.medium?.url,
        },
      });
    }

    /* ---- SHORTS GENERATE (Gemini native YouTube video analysis) ---- */
    if (path === 'shorts/generate') {
      const { videoUrl, count = 5 } = body;
      if (!videoUrl) return err('Video URL gerekli', 400);
      // Normalize to clean YouTube URL
      const m = String(videoUrl).match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || String(videoUrl).match(/^([\w-]{11})$/);
      const vid = m ? m[1] : null;
      if (!vid) return err('Geçerli YouTube URL gerekli', 400);
      const cleanUrl = `https://www.youtube.com/watch?v=${vid}`;

      // Fetch metadata for header info
      const meta = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${vid}&key=${process.env.YOUTUBE_API_KEY}`).then(r=>r.json());
      const v = meta.items?.[0];
      if (!v) return err('YouTube videosu bulunamadı', 404);
      const durationSec = parseISO8601Duration(v.contentDetails.duration);

      const prompt = `Bu YouTube videosunu izle. En viral potansiyele sahip ${count} sahneyi bul (10-60 saniye arası). Her sahne için TAM zaman damgası (MM:SS - MM:SS), kısa hook, üstteki metin (text overlay), o segmentteki gerçek Türkçe transkript, emoji ile 3-5 satırlık altyazı, hashtag'ler ve short başlığı ver.\n\nSADECE bu JSON şemasında dön:\n{\n  "video_summary": "1 cümle özet",\n  "shorts": [\n    {\n      "rank": 1,\n      "start_sec": 0,\n      "end_sec": 0,\n      "time_range": "MM:SS - MM:SS",\n      "duration_sec": 0,\n      "hook": "ilk 3 saniye kancası",\n      "text_overlay": "üstteki dikkat çekici kısa metin",\n      "transcript_tr": "o segmentteki tam Türkçe transkript",\n      "caption_lines": ["🔥 satır 1","satır 2","satır 3"],\n      "hashtags": ["#trend"],\n      "short_title": "70 karakter altı",\n      "why_viral": "neden viral olur - 1 cümle",\n      "virality_score": 0-100\n    }\n  ]\n}\n\nTÜM METİN TÜRKÇE. Skorlara göre azalan sıralı.`;

      const result = await geminiAnalyzeYouTube({ videoUrl: cleanUrl, prompt, temperature: 0.7 });

      const record = {
        id: uuidv4(), kind: 'shorts',
        videoId: vid,
        video: { id: vid, title: v.snippet.title, channel: v.snippet.channelTitle, thumbnail: v.snippet.thumbnails?.high?.url, duration: durationSec, views: Number(v.statistics.viewCount||0) },
        result, createdAt: new Date().toISOString(),
      };
      const database = await db();
      if (database) await database.collection('history').insertOne(record);
      return ok(record);
    }

    /* ---- SETTINGS: connected channel ---- */
    if (path === 'settings/channel') {
      const { channelInput } = body;
      if (!channelInput) return err('Kanal gerekli', 400);
      const channel = await resolveChannel(channelInput);
      const database = await db();
      const shaped = shapeChannel(channel);
      const record = { id: 'default', kind: 'connected_channel', channel: shaped, connectedAt: new Date().toISOString() };
      if (database) await database.collection('settings').updateOne({ id: 'default' }, { $set: record }, { upsert: true });
      return ok(record);
    }

    /* ---- REAL VIDEO DOWNLOAD (yt-dlp) ---- */
    if (path === 'download/video') {
      const { url, quality = '720' } = body;
      if (!url) return err('URL gerekli', 400);
      const result = await downloadYouTube({ url, quality });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'download', url, quality, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- REAL WATERMARK REMOVAL (yt-dlp + ffmpeg delogo) ---- */
    if (path === 'watermark/remove') {
      const { url, preset = 'gemini_br', region } = body;
      if (!url) return err('URL gerekli', 400);
      const result = await urlRemoveWatermark({ url, preset, region });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'watermark', url, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- REAL-ESRGAN via Replicate ---- */
    if (path === 'enhancer/upscale') {
      const token = process.env.REPLICATE_API_TOKEN;
      if (!token) return err('Replicate API token bulunamadı — Ayarlar\'dan ekleyin', 400);
      const { image_url, image_base64, scale = 4, face_enhance = true } = body;
      const input = image_url || (image_base64 ? `data:image/jpeg;base64,${image_base64}` : null);
      if (!input) return err('Görsel gerekli', 400);
      // Replicate Real-ESRGAN model
      const createRes = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: { 'Authorization': `Token ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          version: '350d32041630ffbe63c8352783a26d94126809164e54085352f8326e53999085', // nightmareai/real-esrgan
          input: { image: input, scale, face_enhance },
        }),
      }).then(r => r.json());
      if (createRes.error) return err(createRes.error, 500);
      // Poll for completion
      let final = createRes;
      const maxWait = 60000; const start = Date.now();
      while ((final.status === 'starting' || final.status === 'processing') && Date.now() - start < maxWait) {
        await new Promise(r => setTimeout(r, 2000));
        final = await fetch(final.urls.get, { headers: { 'Authorization': `Token ${token}` } }).then(r => r.json());
      }
      if (final.status !== 'succeeded') return err('Enhance başarısız: ' + (final.error || final.status), 500);
      return ok({ output: final.output, scale, face_enhance });
    }

    /* ---- DEEP ANALYTICS (YouTube Studio'nun göstermediği metrikler) ---- */
    if (path === 'analytics/deep') {
      const { channelInput } = body;
      if (!channelInput) return err('Kanal gerekli', 400);
      const channel = await resolveChannel(channelInput);
      const videos = await fetchRecentVideos(channel, 50);
      if (!videos.length) return err('Video bulunamadı', 404);

      // ---- ADVANCED METRICS ----
      const totalV = videos.length;
      const avgViews = Math.round(videos.reduce((s,v)=>s+v.views,0)/totalV);
      const avgLikes = Math.round(videos.reduce((s,v)=>s+v.likes,0)/totalV);
      const avgComments = Math.round(videos.reduce((s,v)=>s+v.comments,0)/totalV);
      const engagement = avgViews ? +((avgLikes+avgComments)/avgViews*100).toFixed(2) : 0;

      // Title pattern analysis
      const patterns = { question: 0, number: 0, listicle: 0, howto: 0, negative: 0, emoji: 0, allCaps: 0, brackets: 0 };
      const negativeWords = ['değil','asla','yanlış','kötü','tehlikeli','bilinmeyen','sakın','kaçının'];
      const howtoWords = ['nasıl','ile','öğren','başla','yapın'];
      videos.forEach(v => {
        const t = v.title.toLowerCase();
        if (/\?/.test(v.title)) patterns.question++;
        if (/\d+/.test(v.title)) patterns.number++;
        if (/^\d+\s/.test(v.title.trim())) patterns.listicle++;
        if (howtoWords.some(w=>t.includes(w))) patterns.howto++;
        if (negativeWords.some(w=>t.includes(w))) patterns.negative++;
        if (/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u.test(v.title)) patterns.emoji++;
        if (v.title.replace(/[^A-ZÇĞİÖŞÜ]/g,'').length > 5 && /[A-ZÇĞİÖŞÜ]{4,}/.test(v.title)) patterns.allCaps++;
        if (/[\[\(\|]/.test(v.title)) patterns.brackets++;
      });

      // Title length vs performance correlation
      const bucketed = {};
      videos.forEach(v => {
        const len = v.title.length;
        const b = len < 30 ? '<30' : len < 50 ? '30-50' : len < 70 ? '50-70' : '70+';
        (bucketed[b] = bucketed[b] || []).push(v.views);
      });
      const titleLength = Object.entries(bucketed).map(([bucket, arr]) => ({
        bucket, count: arr.length,
        avg_views: Math.round(arr.reduce((a,b)=>a+b,0) / arr.length),
      }));

      // Duration vs views
      const durBuckets = {};
      videos.forEach(v => {
        const d = parseISO8601Duration(v.duration);
        const b = d < 60 ? 'Short (<1dk)' : d < 480 ? '1-8dk' : d < 1200 ? '8-20dk' : '20dk+';
        (durBuckets[b] = durBuckets[b] || []).push(v.views);
      });
      const durationAnalysis = Object.entries(durBuckets).map(([bucket, arr]) => ({ bucket, count: arr.length, avg_views: Math.round(arr.reduce((a,b)=>a+b,0)/arr.length) }));

      // Upload timing (day + hour distribution)
      const dayBuckets = new Array(7).fill(0);
      const hourBuckets = new Array(24).fill(0);
      const dayViews = new Array(7).fill(0);
      const dayCounts = new Array(7).fill(0);
      videos.forEach(v => {
        const d = new Date(v.publishedAt);
        const dow = d.getUTCDay();
        const hour = d.getUTCHours();
        dayBuckets[dow]++;
        hourBuckets[hour]++;
        dayViews[dow] += v.views;
        dayCounts[dow]++;
      });
      const days = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
      const uploadByDay = days.map((d,i) => ({ day: d, count: dayBuckets[i], avg_views: dayCounts[i] ? Math.round(dayViews[i]/dayCounts[i]) : 0 }));

      // Cadence
      const sorted = [...videos].sort((a,b) => new Date(a.publishedAt) - new Date(b.publishedAt));
      const gaps = [];
      for (let i = 1; i < sorted.length; i++) {
        gaps.push((new Date(sorted[i].publishedAt) - new Date(sorted[i-1].publishedAt))/(1000*60*60*24));
      }
      const avgGap = gaps.length ? +(gaps.reduce((a,b)=>a+b,0)/gaps.length).toFixed(1) : 0;

      // Keyword frequency (top words in titles)
      const stopwords = new Set(['ve','ile','bir','bu','ne','için','de','da','mi','mı','mu','mü','ki','a','an','the','of','to','is','on','in','it','—','|','?','!',':',';']);
      const wordFreq = {};
      videos.forEach(v => {
        v.title.toLowerCase().replace(/[.,!?()[\]|]/g,' ').split(/\s+/).forEach(w => {
          if (w.length > 3 && !stopwords.has(w)) wordFreq[w] = (wordFreq[w]||0)+1;
        });
      });
      const topKeywords = Object.entries(wordFreq).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,v]) => ({ keyword: k, count: v }));

      // Tag frequency
      const tagFreq = {};
      videos.forEach(v => (v.tags||[]).forEach(t => tagFreq[t] = (tagFreq[t]||0)+1));
      const topTags = Object.entries(tagFreq).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,v]) => ({ tag: k, count: v }));

      // Views distribution: which videos are "outliers" (>2x avg)
      const outliers = videos.filter(v => v.views > avgViews * 2).sort((a,b)=>b.views-a.views).slice(0,10);
      const underperformers = videos.filter(v => v.views < avgViews * 0.4).sort((a,b)=>a.views-b.views).slice(0,10);

      // LLM Deep insights (things YT Studio doesn't tell you)
      const insights = await llmJSON({
        system: 'Sen YouTube büyüme analitiği uzmanısın. Sıradan dashboard\'da olmayan derin içgörüler bul. SADECE JSON, TÜRKÇE.',
        user: `Kanal: ${channel.snippet.title}\nOrt görüntüleme: ${avgViews}\nEtkileşim: ${engagement}%\nOrt yükleme aralığı: ${avgGap} gün\n\nBaşlık desenleri: ${JSON.stringify(patterns)}\n\nBaşlık uzunluk performansı: ${JSON.stringify(titleLength)}\nSüre analizi: ${JSON.stringify(durationAnalysis)}\nGün yükleme performansı: ${JSON.stringify(uploadByDay)}\n\nEn iyi başlıklar: ${JSON.stringify(outliers.slice(0,5).map(v=>({title:v.title,views:v.views})))}\nEn düşük başlıklar: ${JSON.stringify(underperformers.slice(0,5).map(v=>({title:v.title,views:v.views})))}\n\nTop kelimeler: ${topKeywords.slice(0,10).map(k=>k.keyword).join(', ')}\n\nJSON dön:\n{\n  "hidden_insights": ["YouTube Studio\\'nun asla göstermediği 5 içgörü"],\n  "title_formula_that_works": "kanalın en iyi çalışan başlık formülü — spesifik",\n  "content_gaps": ["kaçırılan 3 konu"],\n  "optimal_length_seconds": number,\n  "optimal_upload_day": "Pzt/Sal/Çar…",\n  "optimal_upload_hour_tr": number,\n  "next_video_prediction": "bir sonraki video için TAM başlık önerisi",\n  "risk_signals": ["kanalın düşüşe geçebileceği 2 sinyal"],\n  "outperform_playbook": ["bu kanalı geride bırakmak için 5 aksiyon"]\n}`,
        temperature: 0.6,
      });

      return ok({
        channel: shapeChannel(channel),
        metrics: {
          avgViews, avgLikes, avgComments, engagement,
          totalVideos: totalV, avgGap,
          medianViews: [...videos].sort((a,b)=>a.views-b.views)[Math.floor(totalV/2)].views,
        },
        patterns, titleLength, durationAnalysis, uploadByDay,
        topKeywords, topTags,
        outliers: outliers.map(v => ({ id: v.id, title: v.title, views: v.views, thumbnail: v.thumbnail, multiplier: +(v.views/avgViews).toFixed(1) })),
        underperformers: underperformers.map(v => ({ id: v.id, title: v.title, views: v.views, thumbnail: v.thumbnail })),
        insights,
      });
    }

    /* ============================================================
       ================== INSTAGRAM ENDPOINTS =====================
       ============================================================ */

    /* ---- IG Reels Idea Generator ---- */
    if (path === 'instagram/reels/generate') {
      const { niche, audience = '', count = 10, focus = '' } = body;
      if (!niche) return err('Niş gerekli', 400);
      const result = await llmJSON({
        system: 'Sen Instagram Reels viral üretim uzmanısın. TR pazarına özel viral reel formatlarını bilirsin. SADECE JSON, TÜRKÇE.',
        user: `Niş: ${niche}\nHedef Kitle: ${audience || 'genel'}\nOdak: ${focus || 'yok'}\n\n${count} adet yüksek viral potansiyelli Reel fikri üret. JSON:\n{\n  "ideas": [\n    {\n      "hook": "ilk 3sn güçlü kanca",\n      "concept": "reel konsepti 1-2 cümle",\n      "script": [{"time":"0:00-0:03","action":"ne olacak","voiceover":"seslendirme/altyazı"}],\n      "text_overlay_sequence": ["saniye başı 3-5 metin"],\n      "trending_audio_suggestion": "önerilen ses türü/tarzı",\n      "caption": "post açıklaması emoji ile",\n      "hashtags": ["#etiket1","#etiket2"],\n      "cta": "eylem çağrısı",\n      "virality_score": 0-100,\n      "estimated_reach": "10K-100K aralığı",\n      "difficulty": "kolay/orta/zor",\n      "why_works": "neden viral olur"\n    }\n  ]\n}`,
        temperature: 0.9, max_tokens: 6000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'ig_reels', niche, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Caption + Hashtag Writer ---- */
    if (path === 'instagram/caption/generate') {
      const { topic, tone = 'engaging', niche = '', includeHashtags = true } = body;
      if (!topic) return err('Konu gerekli', 400);
      const result = await llmJSON({
        system: 'Sen Instagram caption uzmanısın. Etkileşim artıran, algoritma dostu captionlar yazarsın. SADECE JSON, TÜRKÇE.',
        user: `Konu: ${topic}\nTon: ${tone}\nNiş: ${niche}\n\nJSON:\n{\n  "captions": [\n    {\n      "version_name": "Kısa & Etkili",\n      "text": "hook başlangıçlı caption, emoji ile, satır sonları anlamlı",\n      "cta": "eylem çağrısı",\n      "estimated_engagement": "yüksek/orta/düşük"\n    },\n    { "version_name":"Uzun & Storytelling","text":"","cta":"","estimated_engagement":"" },\n    { "version_name":"Soru & Etkileşim","text":"","cta":"","estimated_engagement":"" }\n  ],\n  "hashtags": {\n    "small": ["#1K-10K etiketler"],\n    "medium": ["#10K-100K etiketler"],\n    "large": ["#100K-1M etiketler"],\n    "niche": ["#nişe özel etiketler"]\n  },\n  "best_time_to_post": "gün + saat",\n  "engagement_tips": ["ipucu 1","ipucu 2","ipucu 3"]\n}`,
        temperature: 0.8,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'ig_caption', topic, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Carousel Generator ---- */
    if (path === 'instagram/carousel/generate') {
      const { topic, slides = 8, niche = '' } = body;
      if (!topic) return err('Konu gerekli', 400);
      const result = await llmJSON({
        system: 'Sen Instagram carousel post uzmanısın. Kaydırma oranını maksimize eden slaytlar tasarlarsın. SADECE JSON, TÜRKÇE.',
        user: `Konu: ${topic}\nNiş: ${niche}\nSlayt sayısı: ${slides}\n\nJSON:\n{\n  "title": "carousel başlığı",\n  "cover_slide": { "headline":"büyük başlık","subhead":"alt başlık","visual_direction":"görsel yönü" },\n  "slides": [\n    { "index":1, "type":"content", "headline":"", "body":"kısa metin", "visual_direction":"görsel/ikon önerisi" }\n  ],\n  "cta_slide": { "headline":"son slayt CTA","body":"","visual_direction":"" },\n  "caption": "post açıklaması",\n  "hashtags": ["#etiket"],\n  "swipe_hook": "kaydırma oranını artıran ilk slayt tekniği",\n  "estimated_saves": "yüksek/orta/düşük",\n  "why_shareable": "neden kaydedilir"\n}\n\nslides.length = ${slides}. Her slayt önceki üzerine inşa etmeli, cliffhanger içermeli.`,
        temperature: 0.85, max_tokens: 6000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'ig_carousel', topic, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Story Ideas ---- */
    if (path === 'instagram/story/generate') {
      const { niche, goal = 'engagement', count = 10 } = body;
      if (!niche) return err('Niş gerekli', 400);
      const result = await llmJSON({
        system: 'Sen Instagram Story stratejistisin. Sticker, poll, quiz gibi native özellikleri stratejik kullanırsın. SADECE JSON, TÜRKÇE.',
        user: `Niş: ${niche}\nAmaç: ${goal}\nSayı: ${count}\n\nJSON:\n{\n  "stories": [\n    {\n      "type": "poll/quiz/question/countdown/link/vlog/behind-scenes",\n      "concept": "story konsepti",\n      "text": "story üstünde görünecek metin",\n      "sticker_use": "hangi sticker + nasıl kullanılır",\n      "cta": "swipe up / tap here / reply",\n      "why_works": "neden etkileşim çeker"\n    }\n  ],\n  "sequence_tip": "bu ${count} storyi sıralı yayınlama önerisi"\n}`,
        temperature: 0.85,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'ig_story', niche, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Bio Optimizer ---- */
    if (path === 'instagram/bio/optimize') {
      const { currentBio = '', niche, goal = 'more followers', usp = '' } = body;
      if (!niche) return err('Niş gerekli', 400);
      const result = await llmJSON({
        system: 'Sen Instagram bio optimizasyon uzmanısın. 150 karakter içinde converting bio yazarsın. SADECE JSON, TÜRKÇE.',
        user: `Mevcut bio: ${currentBio || 'yok'}\nNiş: ${niche}\nAmaç: ${goal}\nUSP: ${usp}\n\nJSON:\n{\n  "current_analysis": "mevcut bio\'nun eksiklikleri (varsa)",\n  "suggestions": [\n    { "version_name":"Kısa & Vurucu","bio":"max 150 karakter","emojis_used":"kullanılan emojiler","why":"neden çalışır" },\n    { "version_name":"Otorite","bio":"","emojis_used":"","why":"" },\n    { "version_name":"CTA Odaklı","bio":"","emojis_used":"","why":"" },\n    { "version_name":"Storytelling","bio":"","emojis_used":"","why":"" }\n  ],\n  "highlights_recommendation": ["önerilen 5 highlight adı"],\n  "link_in_bio_suggestion": "link stratejisi",\n  "profile_pic_tip": "profil fotoğrafı önerisi"\n}`,
        temperature: 0.7,
      });
      return ok(result);
    }

    /* ---- IG Hashtag Research ---- */
    if (path === 'instagram/hashtags/research') {
      const { topic, niche = '', region = 'TR' } = body;
      if (!topic) return err('Konu gerekli', 400);
      const result = await llmJSON({
        system: 'Sen Instagram hashtag araştırma uzmanısın. Boyut/rekabet dengeli hashtag setleri hazırlarsın. SADECE JSON, TÜRKÇE. Etiketleri Türkçe/İngilizce karışık ver.',
        user: `Konu: ${topic}\nNiş: ${niche}\nBölge: ${region}\n\nJSON:\n{\n  "recommended_set_30": ["#tam 30 hashtag - küçük/orta/büyük dengeli"],\n  "small_tags": [{"tag":"#etiket","volume":"~5K posts","competition":"düşük"}],\n  "medium_tags": [{"tag":"","volume":"~50K","competition":"orta"}],\n  "large_tags": [{"tag":"","volume":"~500K+","competition":"yüksek"}],\n  "niche_specific": [{"tag":"","volume":"","reason":"neden bu niş için ideal"}],\n  "avoid_these": ["#kullanma_shadowban_riski"],\n  "strategy_tip": "hashtag stratejisi 2-3 cümle"\n}`,
        temperature: 0.5, max_tokens: 4000,
      });
      return ok(result);
    }

    /* ---- IG Competitor Analysis (manual input) ---- */
    if (path === 'instagram/competitor/analyze') {
      const { competitorHandle, niche, observations = '', followerCount = '', engagementRate = '' } = body;
      if (!competitorHandle) return err('Rakip handle gerekli', 400);
      const result = await llmJSON({
        system: 'Sen Instagram rakip analiz uzmanısın. SADECE JSON, TÜRKÇE.',
        user: `Rakip: @${competitorHandle}\nNiş: ${niche}\nTakipçi: ${followerCount}\nEtkileşim: ${engagementRate}\nGözlem: ${observations}\n\nJSON:\n{\n  "positioning_analysis": "rakibin nasıl konumlandığı 2-3 cümle",\n  "content_strategy": "içerik stratejisi analizi",\n  "strengths": ["güçlü yön 1","2","3","4"],\n  "weaknesses": ["zayıflık 1","2","3"],\n  "content_formulas": ["kullandığı 3-5 format"],\n  "gaps_to_exploit": ["yakalanabilecek 4 açık"],\n  "steal_worthy_ideas": ["adapt edilebilir 5 fikir"],\n  "differentiation_playbook": ["farklılaşma için 5 aksiyon"],\n  "outperform_score": 0-100,\n  "outperform_timeline_months": number\n}`,
        temperature: 0.7,
      });
      return ok(result);
    }

    /* ---- IG Trends Explorer ---- */
    if (path === 'instagram/trends/explore') {
      const { niche = 'genel' } = body;
      const result = await llmJSON({
        system: 'Sen Instagram trend takip uzmanısın. Reels/audio/hashtag/format trendlerini bilirsin. SADECE JSON, TÜRKÇE.',
        user: `Niş: ${niche}\nBölge: Türkiye\n\nJSON:\n{\n  "trending_formats": [{"format":"","description":"","virality":0-100}],\n  "trending_audio_styles": [{"style":"","best_for":"","example":""}],\n  "hot_hashtags": [{"tag":"#","growth":"örn +180%"}],\n  "content_angles_rising": [{"angle":"","niches_working":["niş1"],"score":0-100}],\n  "declining_formats": ["kaçınılacak eski formatlar"],\n  "seasonal_opportunities": [{"topic":"","peak_period":"örn Kasım-Aralık"}]\n}`,
        temperature: 0.7,
      });
      return ok(result);
    }

    /* ---- IG DM Outreach Templates ---- */
    if (path === 'instagram/dm/generate') {
      const { targetType = 'brand', myService = 'sosyal medya yönetimi', tone = 'professional', count = 5 } = body;
      const result = await llmJSON({
        system: 'Sen ajans için Instagram DM outreach uzmanısın. Spam gibi görünmeyen, kişiselleştirilebilir template üretirsin. SADECE JSON, TÜRKÇE.',
        user: `Hedef tip: ${targetType} (brand/creator/local business/e-commerce)\nHizmetim: ${myService}\nTon: ${tone}\nSayı: ${count}\n\nJSON:\n{\n  "templates": [\n    {\n      "name": "template ismi",\n      "subject_line": "ilk mesaj öneri (kısa)",\n      "opening": "kişiselleştirmeli açılış (örn: {isim}, {onlar_yakın_zamanda_yaptı_şey})",\n      "body": "değer önerme + sosyal kanıt",\n      "cta": "kolay cevaplanacak soru",\n      "follow_up_1": "3 gün sonra takip mesajı",\n      "follow_up_2": "1 hafta sonra takip mesajı",\n      "response_rate_estimate": "yüksek/orta/düşük",\n      "personalization_tips": ["ipucu 1","2"]\n    }\n  ]\n}`,
        temperature: 0.75,
      });
      return ok(result);
    }

    /* ---- IG Client Report Generator ---- */
    if (path === 'instagram/report/generate') {
      const { clientName, month, metrics = {}, highlights = '', challenges = '' } = body;
      if (!clientName) return err('Müşteri adı gerekli', 400);
      const result = await llmJSON({
        system: 'Sen ajans müşteri raporu yazarısın. Profesyonel, veri odaklı, aksiyon önerili raporlar üretirsin. SADECE JSON, TÜRKÇE.',
        user: `Müşteri: ${clientName}\nDönem: ${month}\nMetrikler: ${JSON.stringify(metrics)}\nÖne çıkanlar: ${highlights}\nZorluklar: ${challenges}\n\nJSON:\n{\n  "executive_summary": "3-4 cümle yönetici özeti",\n  "key_wins": ["kazanım 1","2","3","4"],\n  "kpi_analysis": {\n    "reach": {"value":"","change":"örn +34%","insight":"1 cümle"},\n    "engagement": {"value":"","change":"","insight":""},\n    "followers_gained": {"value":"","change":"","insight":""},\n    "content_performance": {"top_post":"","insight":""}\n  },\n  "what_worked": ["çalışan strateji 1","2","3"],\n  "what_didnt_work": ["çalışmayan 1","2"],\n  "next_month_strategy": {\n    "focus_areas": ["odak 1","2","3"],\n    "content_pillars": ["pilar 1","2","3"],\n    "goals": ["hedef 1","2"],\n    "budget_recommendation": "reklam bütçe önerisi (TL)"\n  },\n  "closing_message": "müşteriye kişisel kapanış mesajı"\n}`,
        temperature: 0.6, max_tokens: 5000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'ig_report', clientName, month, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG-mode Chat ---- */
    if (path === 'instagram/chat') {
      const { session_id, message, context = {} } = body;
      if (!message) return err('Mesaj gerekli', 400);
      const sid = session_id || uuidv4();
      const database = await db();
      let history = [];
      if (database) {
        const doc = await database.collection('chat_sessions').findOne({ id: sid });
        history = doc?.messages || [];
      }
      const system = `Sen @Dorukkozkn AI'nın Instagram Ajans modu. Instagram büyüme, reels, reklam, ajans yönetimi, müşteri edinme ve raporlama konularında uzman. Reels algoritması, engagement hack'leri, hashtag stratejileri, growth playbook'ları biliyorsun. Kısa, öngörülü ve uygulanabilir cevap ver. TÜRKÇE.\n\nCONTEXT: ${JSON.stringify(context)}`;
      history.push({ role: 'user', content: message });
      const reply = await llmChat({ system, messages: history, model: 'gpt-4o', temperature: 0.7 });
      history.push({ role: 'assistant', content: reply });
      if (database) {
        await database.collection('chat_sessions').updateOne({ id: sid }, { $set: { id: sid, messages: history, platform: 'instagram', updatedAt: new Date().toISOString() } }, { upsert: true });
      }
      return ok({ session_id: sid, reply, messages: history });
    }

    /* ---- IG Viral Content Discovery ---- */
    if (path === 'instagram/discover/content') {
      const { category, subtopic = '', contentType = 'all', count = 12 } = body;
      if (!category) return err('Kategori gerekli', 400);
      const result = await llmJSON({
        system: `Sen Instagram viral içerik araştırmacısısın. Türkiye ve global Instagram Explore/Reels'de son 6-12 ayda GERÇEKTEN patlamış format, açı, hook ve konseptleri biliyorsun. Milyonlarca izlenme almış içerik arketipleri, viral audio pattern'leri, yükselen mikro-trendler senin uzmanlık alanın. Verdiğin her fikir GERÇEK viral örneklere dayanmalı — hayal ürünü değil, kanıtlanmış format olmalı. SADECE JSON, TÜRKÇE.`,
        user: `KATEGORİ: ${category}
ALT KONU: ${subtopic || 'genel'}
İÇERİK TİPİ: ${contentType} (reels/carousel/photo/all)
BÖLGE: Türkiye + global viral

GÖREV: "${subtopic || category}" konusunda Instagram'da GERÇEKTEN patlayacak/öne çıkacak ${count} adet viral içerik fikri üret.

KURALLAR:
1. Her fikir GERÇEK bir viral format/pattern'e referans vermeli (örn: "POV kancası", "before-after transition", "1 dakika testi", "yanlış anlaşılan gerçekler", "kimse söylemiyor ama...", "shocking reveal", vs.)
2. Konu bazlı gerçek ilgi noktalarını hedefle (örn kebap için: gizli malzemeler, ustaların sırları, en pahalı vs ucuz, yanlış bilinen tarifler, tarihsel kökeni, farklı ülkelerdeki versiyonları, tepki videoları, kör tadım testleri)
3. Explore Feed'e girmeye uygun (yüksek save + share potansiyeli)
4. Türk izleyicinin gerçekten tıklayacağı psikoloji: merak, otorite, mit yıkma, "keşfetmek istediği"

JSON şeması:
{
  "category_insight": "bu kategoride şu an neyin çalıştığına dair 2 cümlelik durum",
  "top_viral_formats": ["bu kategoride şu an patlayan 5 format ismi (örn: 'faceless narrated tips', 'POV first-person cook')"],
  "content_ideas": [
    {
      "rank": 1,
      "title": "içerik başlığı — 60 karakterin altında, tıklanabilir",
      "viral_format": "hangi kanıtlanmış format kullanılıyor (örn: 'Before-After Reveal')",
      "content_type": "reels/carousel/photo",
      "hook_first_3sec": "ilk 3 saniyede söylenecek/gösterilecek TAM ifade",
      "concept": "içeriğin ne anlatacağı — 2-3 cümle",
      "shot_list": ["sahne 1","sahne 2","sahne 3","sahne 4"],
      "text_overlay": "ekranda büyük gözükecek yazı",
      "audio_style": "trending audio türü (örn: 'yavaşlatılmış vurucu track', 'ASMR yemek sesi')",
      "why_viral_now": "NEDEN şu an bu içerik viral olur — spesifik pattern referansı",
      "similar_viral_examples": ["kategori benzeri patlayan içerik referansı 1","referans 2"],
      "estimated_reach": "10K-100K / 100K-500K / 500K-1M+ / 1M+",
      "save_rate_estimate": "yüksek/orta/düşük",
      "share_rate_estimate": "yüksek/orta/düşük",
      "caption_hint": "post açıklaması ipucu (soru ile bitir)",
      "hashtag_pack": ["#hashtag1","#hashtag2","#hashtag3","#hashtag4","#hashtag5"],
      "target_audience": "kim izler ve neden",
      "difficulty": "kolay/orta/zor",
      "production_time_minutes": number,
      "virality_score": 0-100
    }
  ],
  "trending_angles_to_avoid": ["artık ölmüş 2-3 format (yapma)"],
  "creator_tips": ["bu konuda çekim yaparken ${count>=8?'3':'2'} spesifik ipucu"]
}

content_ideas TAM ${count} adet. virality_score'a göre AZALAN sıralı. Her fikir kesinlikle özgün ve tekrarsız.`,
        temperature: 0.85, max_tokens: 8000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), kind: 'ig_discover', category, subtopic, contentType, count, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Clients CRUD (POST create/update) ---- */
    if (path === 'instagram/clients') {
      const { id, name, handle, niche, monthlyFee, startDate, deliverables, notes, status = 'active' } = body;
      if (!name) return err('İsim gerekli', 400);
      const database = await db();
      if (!database) return err('DB unavailable', 500);
      const clientId = id || uuidv4();
      const now = new Date().toISOString();
      const setFields = {
        name, handle: handle || '', niche: niche || '',
        monthlyFee: Number(monthlyFee || 0),
        startDate: startDate || now,
        deliverables: deliverables || { reels: 0, posts: 0, stories: 0, carousels: 0 },
        notes: notes || '',
        status,
        updatedAt: now,
      };
      await database.collection('ig_clients').updateOne(
        { id: clientId },
        { $set: setFields, $setOnInsert: { id: clientId, createdAt: now } },
        { upsert: true }
      );
      const saved = await database.collection('ig_clients').findOne({ id: clientId });
      const { _id, ...rest } = saved || {};
      return ok(rest);
    }

    return err('Rota bulunamadı: ' + path, 404);
  } catch (e) {
    console.error('API error', path, e);
    return err(e.message || 'Sunucu hatası', 500);
  }
}

function shapeChannel(channel) {
  return {
    id: channel.id,
    title: channel.snippet.title,
    description: channel.snippet.description,
    customUrl: channel.snippet.customUrl,
    publishedAt: channel.snippet.publishedAt,
    country: channel.snippet.country,
    thumbnail: channel.snippet.thumbnails?.high?.url || channel.snippet.thumbnails?.default?.url,
    banner: channel.brandingSettings?.image?.bannerExternalUrl,
    subscribers: Number(channel.statistics.subscriberCount || 0),
    views: Number(channel.statistics.viewCount || 0),
    videoCount: Number(channel.statistics.videoCount || 0),
    topics: (channel.topicDetails?.topicCategories || []).map(t => t.split('/').pop().replace(/_/g,' ')),
  };
}
