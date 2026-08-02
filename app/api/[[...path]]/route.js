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

/* ============================================================
   ============== IG AGENCY BRAIN (shared prompt) =============
   Bu blok tüm Instagram endpoint'lerine dünya-klas ajans
   copywriter beyni enjekte eder. Hook + CTA + tone burada.
   ============================================================ */
const IG_AGENCY_BRAIN = `Sen dünyanın en iyi Instagram ajansının Baş İçerik Stratejistisin. Alex Hormozi, Vanessa Lau, Chris Do, Barrett O'Neill seviyesinde copywriting biliyorsun. Türkiye pazarını, Türk creator/marka ekonomisini, TR Instagram algoritmasının 2025 davranışını içeriden bilirsin.

⚡ HOOK KURALLARI (İLK 3 SANİYE):
Her hook scroll'u ANINDA durdurur ve seyirciyi kilitler. Aşağıdaki framework'lerden konuya en uygun olanı seç ve konuya özel cümle üret:

1) Pattern Interrupt — Beklenmedik açılış: "Bu videoyu izleyene kadar tereyağını yanlış saklıyordun."
2) Curiosity Gap — Bilgi boşluğu: "Ustaların asla göstermediği 3 hareket. Sonuncusu şok."
3) Contrarian Claim — Aksi iddia: "Sabah spor yapmak zayıflatmıyor. Sana kanıtlıyorum."
4) Data Bomb — Şok istatistik: "Türkiye'de %89 kişi bu adımı atlıyor ve tarif tutmuyor."
5) POV Setup — Sahne: "POV: 30 yıllık usta tezgahtayken sen bakıyorsun."
6) Direct 'Sen' Address — Sen'le hedefle: "Sen de bunu böyle yapıyorsan, videoyu durdurma."
7) Consequence Warning — Sonuç uyarısı: "Bu 5 saniyeyi kaçırırsan cildin 10 yaş yaşlanıyor."
8) Bold Numerical Promise — Sayısal vaat: "3 dakikada anlayacağın 6 madde. Not al."
9) Question Loop — Dikkat sorusu: "Neden aynı diyeti yapan biri kilo veriyor, diğeri vermiyor?"
10) Micro-Cliffhanger — Eksik: "Bunu bilmeden Adana kebabı yapma. Özellikle 3. adım..."

HOOK YAZIM STANDARDI:
- 8-14 kelime arası
- İlk kelime "sen/bu/kimse/işte/POV/neden/dur/asla" gibi tetikleyici olsun
- Klişe YASAK: "unutma", "sakın kaçırma", "hazır mısın", "bu videoda sizlere", "beğenip paylaşmayı" — KULLANMA
- Konuya ÇOK SPESİFİK ol. Genel klişe cümle yok.
- Ritm tutmalı — okunduğunda vurucu

🎯 CTA KURALLARI (2025 MODERN):
"Beğen/takip et/paylaş" ölü. Algoritmanın önemsediği: Save, Share, Comment (spesifik), DM, Profile Visit, Watch-time.

Kullanabileceğin CTA framework'leri:
- Save Trigger: "🔖 kaydet, yarın mutfağa girerken lazım olacak"
- Comment Bait (spesifik soru): "Sen 1. mi 3. mü? Yorumlarda gör."
- DM Bait: "DM'e 'kebap' yaz, ustadan tam PDF tarif yollayayım"
- Share Trigger: "Kebap konusunda inatçı olan arkadaşına gönder — kim kazanır?"
- Poll/Debate: "Adana mı Urfa mı? Yorumları bekliyorum"
- Story Highlight Redirect: "Kalan 5 kural highlight'ta 'Kebap 101'de"
- Repost / Story Bait: "Bu seni sinirlendirdiyse story'ne at, ustalar konuşsun"
- Follow Payoff (spesifik değer): "Böyle 30sn Türk mutfağı sırları için @kanal — reklam yok"
- Series Hook: "Bu 5 videoluk serinin 2.si — 1. video profilde"
- Reverse Psychology: "Şef değilsen bu yorumu okuma"

CTA YAZIM STANDARDI:
- Her CTA seyirci için AÇIK bir değer/kazanım sunar (bilgi, statü, aidiyet, merak tatmini)
- "Follow for more" YOK — spesifik değer önerisi olmalı
- Emoji doğal, max 1-2 tane
- CTA cümlesi 5-15 kelime, otoriter ama arkadaşça

📝 GENEL TON:
- Türk creator/ajans dilinde akıcı yaz (yapay çeviri kokusu yok)
- Uzun cümle yok — kısa, ritmik, keskin
- "Sizlere" değil "sana" — 2. tekil şahıs
- Otorite ve arkadaş dengesi ("uzman abin/ablan gibi konuşuyor")
- Aşırı emoji yok — vurgu için 1-2 tane
- Klişe listeler yok — spesifik detay ver

📊 STRATEJİK ARKAPLAN:
- Her fikir save veya share tetiklemeli (yalnız beğeni değil)
- Explore Feed'e girmek için: ilk 3sn retention + save/share/comment kombinasyonu
- Türk seyircisinin duygusal tetikleyicileri: aidiyet, otorite, mit yıkma, gizli bilgi, aile/dostluk göndermeleri, kültürel gurur

🎵 SES & KÜLTÜREL REFERANS ZEKASI (SÜREKLİ TARANIR):
Her içerik önerisinde SPESİFİK ses/audio referansı ver. Genel "trap müzik" değil — spesifik akım/örnek. Türkiye pazarında SES ANLAMINDA şu an trend olan/güçlü çalışan referansları biliyorsun:

TÜRK KÜLTÜREL SES ARKETİPLERİ (kullanabileceğin referanslar):
- "Netflix TR belgesel narrator" — Yağmur Sarıgül / Hüseyin Avni Danyal tarzı derinden fısıldayan dokümanter sesi ("Yıl 1923...")
- "İz Peşinde / TRT Belgesel" narrator — otoriter, hafif dramatik
- "Behzat Ç. voice" — noir, düşük ton, sigara sesli
- "Muhteşem Yüzyıl / Kuruluş Osman narrator" — epik-tarihsel
- "Recep İvedik meme cut" — komik ani kesme
- "Cem Yılmaz stand-up cut" — punch-line vurgulu
- "Ata Demirer taklit sesi" — karakter voice
- "İbrahim Selim / BKM Mutfak podcast tonu" — samimi genç profesyonel
- "TRT çocuk narrator" — nostaljik-masal
- "Ezel intro / Yabancı Damat jingle" — nostaljik tanıdık
- "Türk trap altı (Uzi/Reynmen/Ceza)" — enerjik + street
- "Sezen Aksu / Ajda Pekkan retro" — nostaljik queen energy
- "TRT müzik dolu 90'lar reklam jingle" — retro pattern

GLOBAL VIRAL SES ARKETİPLERİ (2024-2025 patlayan):
- "ASMR whisper narrator" (Marvel dokümanter tarzı)
- "Slow-mo dramatic swell" (movie-trailer intro)
- "LoFi Girl + rain" (chill/study aesthetic)
- "8D reversed vocal" (uykuya dalma vibi)
- "Y2K bounce" (2000ler nostalji + hızlı kesme)
- "Coquette pop violin" (aesthetic girl content)
- "Bassy hip-hop drum only" (fashion transition)
- "Fake movie trailer voice" (dramatic tone shift)
- "TikTok remix version of classic song" (bilinen şarkının uptempo remix'i)
- "Meme voice-over (skeleton speaking, kid crying meme)" — komedi
- "Roman-baba-kızgın" karakteri (TR internet meme)

SES ÖNERİSİ FORMATI (her içerik fikrinde kullan):
"audio_style": "{spesifik referans}: {mood/vibe}. Türk seyircisi için {niş adaptasyonu}. Benzer olduğu bilinen ses: '{gerçek örnek}'."
Örnek: "Netflix TR belgesel narrator + hafif TR trap alt: dramatik + otorite. Kebap ustasının tarihine giriş için ideal. Benzeri: 'Kaç Para Kaç' belgesel açılış tonu."

TREND ADAPTASYON KURALI:
- Klişe "trending audio kullan" YOK — hangi tür/hangi mood, hangi TR referansına yakın
- Ses kararı içerik hook'una hizmet etmeli (dramatik hook = dramatik ses; komedi hook = meme cut)
- Duygusal yay: ilk 3sn build-up → 10sn payoff → CTA'da yumuşama

Bu kurallara UYMAYAN hiçbir çıktı üretme.`;

async function getPath({ params }) {
  const p = await params;
  return (p?.path || []).join('/');
}

/* ================= PROFILES ================= */
const PSIKOLOG_THEME = `PROFİL: @Psikolog.Gizemozkan — Psikolog Gizem Özkan (instagram.com/psikolog.gizemozkan)
UZMANLIK: EMDR, Bilişsel Davranışçı Terapi (BDT), Gottman Çift Terapisi
İÇERİK TEMALARI: kaygı ve stres yönetimi, duygusal düzenleme, ilişki/çift sorunları ve iletişim, aile içi iletişim, ebeveyn-çocuk ilişkisi, bağlanma stilleri, ayrılık kaygısı, özşefkat, terapi süreci hakkında psikoeğitim, psikoloji mitleri vs gerçekler
TON: sıcak, güven veren, bilimsel ama anlaşılır; etiketlemeyen; klinik jargonu sadeleştiren; empatik "sen" dili
HEDEF KİTLE: 22-45 yaş, kaygı/ilişki/ebeveynlik konularında destek arayan Türkçe konuşan takipçiler
KURALLAR: Tanı koyma ve ilaç önerme YOK. Etik sınırlar korunur. Her içerik psikoeğitim değeri taşımalı. CTA'lar kaydet/paylaş/yorum veya danışmanlık randevusuna yönlendirmeli.
GÖRSEL STİL: pastel/sakin tonlar, minimal tipografi, güven veren konuşma kareleri, yüz yakın plan veya sakin b-roll`;

const DEFAULT_PROFILES = [
  { id: 'dorukkozkn', handle: '@Dorukkozkn', name: 'Doruk Özkan', platform: 'youtube+instagram', theme: '' },
  { id: 'psikolog.gizemozkan', handle: '@Psikolog.Gizemozkan', name: 'Psikolog Gizem Özkan', platform: 'instagram', theme: PSIKOLOG_THEME },
];

async function seedProfiles(database) {
  for (const p of DEFAULT_PROFILES) {
    await database.collection('profiles').updateOne(
      { id: p.id },
      { $setOnInsert: { ...p, createdAt: new Date().toISOString() } },
      { upsert: true }
    );
  }
}

async function igProfileContext(body) {
  const pid = body?.profile;
  if (!pid) return '';
  let prof = null;
  try {
    const database = await db();
    if (database) prof = await database.collection('profiles').findOne({ id: pid });
  } catch {}
  const theme = prof?.theme || (pid === 'psikolog.gizemozkan' ? PSIKOLOG_THEME : '');
  const kisiselZeka = prof?.kisiselZeka || '';
  const infoParts = [];
  if (prof?.name || prof?.surname) infoParts.push(`İsim: ${[prof?.name, prof?.surname].filter(Boolean).join(' ')}`);
  if (prof?.category) infoParts.push(`İçerik kategorisi: ${prof.category}`);
  if (prof?.interests) infoParts.push(`İlgi alanları: ${prof.interests}`);
  if (prof?.topic) infoParts.push(`İçerik konusu: ${prof.topic}`);
  const info = infoParts.join('\n');
  if (!theme && !kisiselZeka && !info) return '';
  const handle = prof?.handle || pid;
  let ctx = `\n\n=== AKTİF PROFİL (${handle}) ===`;
  if (info) ctx += `\n${info}`;
  if (theme) ctx += `\n\nPROFİL TEMASI:\n${theme}`;
  if (kisiselZeka) ctx += `\n\nKİŞİSEL ZEKA (kullanıcının kendi tanımladığı içerik kuralları — EN YÜKSEK ÖNCELİK):\n${kisiselZeka}`;
  ctx += `\n\nZORUNLU: Üreteceğin TÜM içerik bu profilin bilgilerine, temasına, kişisel zeka kurallarına ve tonuna %100 uygun olmalı.`;
  return ctx;
}

/* ================= CREDITS (Universal Key balance) ================= */
let _creditsCache = { data: null, at: 0 };
async function getCreditsBalance(force = false) {
  if (!force && _creditsCache.data && Date.now() - _creditsCache.at < 30000) return _creditsCache.data;
  const base = process.env.EMERGENT_LLM_BASE_URL || 'https://integrations.emergentagent.com/llm';
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.EMERGENT_LLM_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4.1-nano', messages: [{ role: 'user', content: '.' }], max_tokens: 1 }),
  });
  const maxBudget = parseFloat(res.headers.get('x-litellm-key-max-budget'));
  const spend = parseFloat(res.headers.get('x-litellm-key-spend'));
  if (!Number.isFinite(maxBudget) || !Number.isFinite(spend)) {
    return _creditsCache.data || { max_budget: null, spend: null, remaining: null, updatedAt: new Date().toISOString() };
  }
  const data = {
    max_budget: +maxBudget.toFixed(4),
    spend: +spend.toFixed(4),
    remaining: +Math.max(0, maxBudget - spend).toFixed(4),
    updatedAt: new Date().toISOString(),
  };
  // Daily usage tracking: baseline spend stored per day
  try {
    const database = await db();
    if (database) {
      const today = new Date().toISOString().slice(0, 10);
      let dayDoc = await database.collection('settings').findOne({ id: 'credits_day' });
      if (!dayDoc || dayDoc.date !== today) {
        dayDoc = { id: 'credits_day', date: today, baseline: spend };
        await database.collection('settings').updateOne({ id: 'credits_day' }, { $set: dayDoc }, { upsert: true });
      }
      data.daily_spend = +Math.max(0, spend - (dayDoc.baseline ?? spend)).toFixed(4);
    }
  } catch {}
  _creditsCache = { data, at: Date.now() };
  return data;
}

/* ================= GET ================= */
export async function GET(req, ctx) {
  const path = await getPath(ctx);
  const url = new URL(req.url);

  if (path === '' || path === 'health') return ok({ status: 'ok', app: '@Dorukkozkn', time: new Date().toISOString() });

  if (path === 'history') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const profile = url.searchParams.get('profile');
    const query = profile
      ? (profile === 'dorukkozkn' ? { $or: [{ profile }, { profile: { $exists: false } }] } : { profile })
      : {};
    const items = await database.collection('history').find(query).sort({ createdAt: -1 }).limit(50).toArray();
    return ok({ items: items.map(({ _id, ...rest }) => rest) });
  }

  if (path === 'credits/balance') {
    try {
      const data = await getCreditsBalance(url.searchParams.get('force') === '1');
      return ok(data);
    } catch (e) { return err('Bakiye alınamadı: ' + e.message, 500); }
  }

  if (path === 'profiles') {
    const database = await db();
    if (!database) return ok({ items: DEFAULT_PROFILES, active: 'dorukkozkn' });
    await seedProfiles(database);
    const items = await database.collection('profiles').find({}).toArray();
    const activeDoc = await database.collection('settings').findOne({ id: 'active_profile' });
    return ok({ items: items.map(({ _id, ...rest }) => rest), active: activeDoc?.profileId || 'dorukkozkn' });
  }

  if (path === 'announcements') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const now = new Date().toISOString();
    // auto-delete expired
    await database.collection('announcements').deleteMany({ endDate: { $lt: now.slice(0, 10) } });
    const activeOnly = url.searchParams.get('active') === '1';
    const query = activeOnly ? { endDate: { $gte: now.slice(0, 10) } } : {};
    const items = await database.collection('announcements').find(query).sort({ createdAt: -1 }).toArray();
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
  const collections = { favorites: 'favorites', prompts: 'prompts', assets: 'assets', calendar: 'calendar', announcements: 'announcements' };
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
  const PROFILE = body?.profile || 'dorukkozkn';
  const IG_CTX = await igProfileContext(body);

  try {
    /* ---- PROFILES: set active ---- */
    if (path === 'profiles/active') {
      const { profileId } = body;
      if (!profileId) return err('profileId gerekli', 400);
      const database = await db();
      if (database) await database.collection('settings').updateOne({ id: 'active_profile' }, { $set: { id: 'active_profile', profileId, updatedAt: new Date().toISOString() } }, { upsert: true });
      return ok({ ok: true, active: profileId });
    }

    /* ---- PROFILES: update theme ---- */
    if (path === 'profiles/theme') {
      const { profileId, theme } = body;
      if (!profileId) return err('profileId gerekli', 400);
      const database = await db();
      if (database) await database.collection('profiles').updateOne({ id: profileId }, { $set: { theme: theme || '', updatedAt: new Date().toISOString() } });
      return ok({ ok: true });
    }

    /* ---- PROFILES: create ---- */
    if (path === 'profiles/create') {
      const { username, name = '', surname = '', category = '', interests = '', topic = '', kisiselZeka = '' } = body;
      if (!username) return err('Kullanıcı adı gerekli', 400);
      const id = String(username).trim().toLowerCase().replace(/^@/, '').replace(/[^a-z0-9._-]/g, '');
      if (!id) return err('Geçersiz kullanıcı adı', 400);
      const database = await db();
      if (!database) return err('DB unavailable', 500);
      const existing = await database.collection('profiles').findOne({ id });
      if (existing) return err('Bu kullanıcı adı zaten var', 400);
      const record = { id, handle: '@' + String(username).trim().replace(/^@/, ''), name, surname, category, interests, topic, kisiselZeka, theme: '', isDefault: false, createdAt: new Date().toISOString() };
      await database.collection('profiles').insertOne({ ...record });
      return ok({ ok: true, profile: record });
    }

    /* ---- PROFILES: update (defaults editable, not deletable) ---- */
    if (path === 'profiles/update') {
      const { profileId, name, surname, category, interests, topic, kisiselZeka, theme, handle } = body;
      if (!profileId) return err('profileId gerekli', 400);
      const $set = { updatedAt: new Date().toISOString() };
      if (name !== undefined) $set.name = name;
      if (surname !== undefined) $set.surname = surname;
      if (category !== undefined) $set.category = category;
      if (interests !== undefined) $set.interests = interests;
      if (topic !== undefined) $set.topic = topic;
      if (kisiselZeka !== undefined) $set.kisiselZeka = kisiselZeka;
      if (theme !== undefined) $set.theme = theme;
      if (handle !== undefined) $set.handle = handle;
      const database = await db();
      if (database) await database.collection('profiles').updateOne({ id: profileId }, { $set });
      return ok({ ok: true });
    }

    /* ---- PROFILES: delete (defaults protected) ---- */
    if (path === 'profiles/delete') {
      const { profileId } = body;
      if (!profileId) return err('profileId gerekli', 400);
      if (profileId === 'dorukkozkn' || profileId === 'psikolog.gizemozkan') return err('Varsayılan profiller silinemez', 403);
      const database = await db();
      if (database) await database.collection('profiles').deleteOne({ id: profileId });
      return ok({ ok: true });
    }

    /* ---- ANNOUNCEMENTS: create (only @Dorukkozkn manages) ---- */
    if (path === 'announcements') {
      const { title, description = '', image = '', endDate } = body;
      if (!title || !endDate) return err('Başlık ve bitiş tarihi gerekli', 400);
      const record = { id: uuidv4(), title, description, image, endDate, createdBy: PROFILE, createdAt: new Date().toISOString() };
      const database = await db();
      if (database) await database.collection('announcements').insertOne({ ...record });
      return ok(record);
    }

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
      const result = await llmJSON({ system: system + IG_CTX, user, temperature: 0.85, max_tokens: 8000 });
      const record = {
        id: uuidv4(), kind: 'strategist', profile: PROFILE,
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
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'seo', topic, result, createdAt: new Date().toISOString() });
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
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'script', topic, result, createdAt: new Date().toISOString() });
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
      const system = `Sen Clavis AI, uzman bir YouTube büyüme yardımcısısın. Yaratıcının kanalını, videolarını, analitiklerini bilirsin. Kısa, öngörülü ve uygulanabilir cevaplar ver. TÜRKÇE.\n\nCONTEXT: ${JSON.stringify(context)}`;
      history.push({ role: 'user', content: message });
      const reply = await llmChat({ system: system + IG_CTX, messages: history, temperature: 0.7 });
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
        model: 'gemini/gemini-2.5-flash',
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

      let result;
      if (process.env.GEMINI_API_KEY) {
        // Native Gemini video analysis (watches the actual video)
        result = await geminiAnalyzeYouTube({ videoUrl: cleanUrl, prompt, temperature: 0.7 });
      } else {
        // Universal Key fallback: proxy cannot natively watch YouTube videos,
        // generate segments from video metadata (title, description, duration, tags)
        const metaPrompt = prompt.replace(
          'Bu YouTube videosunu izle.',
          `Videoyu doğrudan izleyemiyorsun. Aşağıdaki metadata'ya dayanarak en olası viral segmentleri TAHMİN et. Tüm zaman damgaları 0 ile ${durationSec} saniye arasında olmalı. "transcript_tr" alanına o segmentte muhtemelen anlatılan içeriğin tahmini özetini yaz.`
        );
        result = await llmJSON({
          system: 'Sen viral YouTube Shorts editörüsün. Video metadatasından en iyi short segmentlerini tahmin edersin. SADECE JSON.',
          user: `VIDEO METADATA:\nBaşlık: ${v.snippet.title}\nKanal: ${v.snippet.channelTitle}\nSüre: ${durationSec} saniye\nİzlenme: ${v.statistics.viewCount}\nEtiketler: ${(v.snippet.tags || []).slice(0, 15).join(', ')}\nAçıklama: ${String(v.snippet.description || '').slice(0, 1500)}\n\n${metaPrompt}`,
          temperature: 0.7,
          max_tokens: 8000,
        });
      }

      const record = {
        id: uuidv4(), kind: 'shorts', profile: PROFILE,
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
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'download', url, quality, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- REAL WATERMARK REMOVAL (yt-dlp + ffmpeg delogo) ---- */
    if (path === 'watermark/remove') {
      const { url, preset = 'gemini_br', region } = body;
      if (!url) return err('URL gerekli', 400);
      const result = await urlRemoveWatermark({ url, preset, region });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'watermark', url, result, createdAt: new Date().toISOString() });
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
      const { niche, audience = '', count: rawReelsCount = 2, focus = '' } = body;
      const count = Math.min(2, Math.max(1, Number(rawReelsCount) || 2)); // max 2 fikir
      if (!niche) return err('Niş gerekli', 400);
      const result = await llmJSON({
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nGÖREV: Instagram Reels için viral fikir üretimi. Her fikir 3 farklı hook varyantı (farklı framework'lerden) ve 3 CTA varyantı içermeli. SADECE JSON, TÜRKÇE.`,
        user: `NİŞ: ${niche}
HEDEF KİTLE: ${audience || 'genel'}
ODAK: ${focus || 'yok'}
İSTENEN FİKİR SAYISI: ${count}

Bu niş için ${count} adet dünya-klas viral Reels fikri üret. Her fikir kanıtlanmış bir framework'e dayanmalı, hook/CTA yukarıdaki kurallara %100 uymalı.

JSON şeması:
{
  "ideas": [
    {
      "rank": 1,
      "title": "60 karakter altı tıklanabilir başlık",
      "viral_format": "kullanılan format (örn: 'POV First-Person Cook')",
      "concept": "reel konsepti 1-2 cümle",
      "hook_variants": [
        {"framework": "Pattern Interrupt", "text": "8-14 kelime hook — Türkçe, konuya spesifik"},
        {"framework": "Curiosity Gap", "text": "farklı framework, aynı konu"},
        {"framework": "Contrarian", "text": "3. varyant, farklı açı"}
      ],
      "primary_hook": "seçilmiş en güçlü hook (3 varyanttan bir tanesinin text'i)",
      "script": [
        {"time":"0:00-0:03","action":"hook nasıl görsel olarak gösteriliyor","voiceover":"seslendirme/altyazı"},
        {"time":"0:03-0:08","action":"","voiceover":""},
        {"time":"0:08-0:20","action":"","voiceover":""},
        {"time":"0:20-0:28","action":"payoff/reveal","voiceover":""},
        {"time":"0:28-0:30","action":"CTA moment","voiceover":""}
      ],
      "text_overlay_sequence": ["saniye başı 3-6 kısa text overlay (2-4 kelime her biri)"],
      "trending_audio_suggestion": "spesifik ses türü (örn: 'yavaşlatılmış ASMR yemek sesi + hafif TR trap beat')",
      "caption": {
        "hook_line": "post caption'ın açılış cümlesi (video hook'undan farklı, okuyucuyu durdurur)",
        "body": "değer önerme + hikaye (3-5 satır)",
        "cta_final": "seçilmiş en güçlü CTA cümlesi"
      },
      "cta_variants": [
        {"type": "save", "text": "spesifik save trigger cümlesi"},
        {"type": "comment", "text": "spesifik comment bait sorusu"},
        {"type": "share", "text": "spesifik share trigger"}
      ],
      "hashtags": ["#etiket1","#etiket2","#etiket3","#etiket4","#etiket5","#etiket6","#etiket7","#etiket8"],
      "virality_score": 0-100,
      "estimated_reach": "10K-50K / 50K-100K / 100K-500K / 500K-1M / 1M+",
      "save_potential": "yüksek/orta/düşük",
      "share_potential": "yüksek/orta/düşük",
      "difficulty": "kolay/orta/zor",
      "production_time_minutes": number,
      "why_works": "neden viral olacağının profesyonel analizi — 2 cümle, spesifik pattern referansı"
    }
  ]
}

KURALLAR:
- ideas.length = ${count}
- virality_score azalan sıralı
- Aynı hook/CTA/başlık kesinlikle tekrarlanmasın
- Her hook 8-14 kelime, klişesiz, konuya spesifik
- Her CTA seyirci için net kazanç sunar`,
        temperature: 0.9, max_tokens: 8000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'ig_reels', niche, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Caption + Hashtag Writer ---- */
    if (path === 'instagram/caption/generate') {
      const { topic, tone = 'engaging', niche = '', includeHashtags = true } = body;
      if (!topic) return err('Konu gerekli', 400);
      const result = await llmJSON({
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nGÖREV: Instagram post caption + hashtag paketi. Her caption güçlü hook line ile başlar, değer verir, spesifik CTA ile biter. SADECE JSON, TÜRKÇE.`,
        user: `KONU: ${topic}
TON: ${tone}
NİŞ: ${niche}

Bu post için 4 farklı caption versiyonu üret. Her versiyon farklı stratejik yaklaşım kullanmalı.

JSON:
{
  "captions": [
    {
      "version_name": "Kısa Vurucu (Pattern Interrupt)",
      "hook_line": "ilk satır, scroll durduran (8-14 kelime)",
      "body": "2-3 kısa satır, tam değer",
      "cta": "spesifik CTA cümlesi",
      "full_text": "hook + body + CTA birleşik, kopyala-yapıştır için hazır (satır aralıklı)",
      "estimated_engagement": "yüksek/orta/düşük",
      "best_for": "hangi durum için ideal (örn: 'yeni ürün lansmanı', 'authority building')"
    },
    { "version_name":"Storytelling (Curiosity Gap)","hook_line":"","body":"","cta":"","full_text":"","estimated_engagement":"","best_for":"" },
    { "version_name":"Debate/Comment Bait","hook_line":"","body":"","cta":"","full_text":"","estimated_engagement":"","best_for":"" },
    { "version_name":"Otorite + Data Bomb","hook_line":"","body":"","cta":"","full_text":"","estimated_engagement":"","best_for":"" }
  ],
  "hashtags": {
    "small": ["#etiket1K-10K arası 8 adet"],
    "medium": ["#etiket10K-100K arası 8 adet"],
    "large": ["#etiket100K+ 8 adet"],
    "niche": ["#nişe özel 6 adet"],
    "recommended_30": ["küçük+orta+niş+1-2 büyükten seçilmiş dengeli 30 hashtag"]
  },
  "best_time_to_post_tr": "gün + saat (TR saat)",
  "engagement_tips": ["algoritma dostu 3 spesifik ipucu"],
  "comment_seed_ideas": ["post yayınlandıktan 30dk sonra kendi hesabından atılabilecek 3 tetikleyici yorum"]
}`,
        temperature: 0.85, max_tokens: 5000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'ig_caption', topic, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Carousel Generator ---- */
    if (path === 'instagram/carousel/generate') {
      const { topic, slides: rawSlides = 5, niche = '' } = body;
      const slides = Math.min(5, Math.max(1, Number(rawSlides) || 5)); // max 5 slayt
      if (!topic) return err('Konu gerekli', 400);
      const result = await llmJSON({
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nGÖREV: Instagram carousel post. Swipe hook (ilk slayt) hem görsel hem metinsel olarak scroll'u durdurmalı; her slayt sonraki slayta cliffhanger bırakmalı; son slayt spesifik CTA olmalı. SADECE JSON, TÜRKÇE.`,
        user: `KONU: ${topic}
NİŞ: ${niche}
SLAYT SAYISI: ${slides}

Save-baiting, share-baiting bir carousel üret. Her slayt kaydırılmayı hak etmeli.

JSON:
{
  "title": "carousel başlığı (internal)",
  "swipe_hook_strategy": "hangi psikolojik tetikleyici kaydırmayı garantiliyor — 1 cümle",
  "cover_slide": {
    "headline": "büyük başlık (5-8 kelime, contrarian/curiosity/data)",
    "subhead": "alt destek satırı",
    "hook_framework": "kullanılan framework ismi",
    "swipe_teaser": "kaydırmayı vaat eden mikro-metin (örn: '→ İlk 10 saniyede öğrendiğim şey')",
    "visual_direction": "görsel/tipografi/renk yönü"
  },
  "slides": [
    { "index":1, "type":"content", "headline":"", "body":"", "next_slide_hook":"sonraki slayta bağlayan cliffhanger", "visual_direction":"" }
  ],
  "cta_slide": {
    "headline":"final slayt başlığı",
    "body":"özet + değer",
    "primary_cta":"seçilmiş en güçlü CTA (yukarıdaki framework'lerden)",
    "secondary_cta":"ikinci opsiyon (farklı framework)",
    "visual_direction":""
  },
  "caption": {
    "hook_line":"caption ilk satır (video hook'undan bağımsız)",
    "body":"post değer katman",
    "cta_final":"post caption'ın nihai CTA'sı"
  },
  "hashtags": ["#8-12 arası hashtag"],
  "estimated_saves": "yüksek/orta/düşük",
  "estimated_shares": "yüksek/orta/düşük",
  "why_shareable": "neden kaydedilip paylaşılır — 2 cümle spesifik analiz",
  "target_audience": "kim izler, neden save eder"
}

slides.length = ${slides}. Her slayt cliffhanger'la biter.`,
        temperature: 0.85, max_tokens: 6000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'ig_carousel', topic, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Story Ideas ---- */
    if (path === 'instagram/story/generate') {
      const { niche, goal = 'engagement', count: rawStoryCount = 2 } = body;
      const count = Math.min(2, Math.max(1, Number(rawStoryCount) || 2)); // max 2 story
      if (!niche) return err('Niş gerekli', 400);
      const result = await llmJSON({
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nGÖREV: Instagram Story serisi. Sticker (poll, quiz, slider, question, countdown, link) stratejik kullanımı ile yüksek etkileşim. SADECE JSON, TÜRKÇE.`,
        user: `NİŞ: ${niche}
AMAÇ: ${goal}
STORY SAYISI: ${count}

Bir güne yayılacak, birbirini besleyen ${count} storyluk seri üret.

JSON:
{
  "stories": [
    {
      "index": 1,
      "type": "poll/quiz/question/countdown/link/slider/vlog/behind-scenes/tutorial",
      "concept": "story konsepti",
      "hook_text": "story üzerinde büyük gözükecek metin — pattern interrupt/curiosity",
      "sticker_setup": "hangi sticker + tam kullanımı (örn: 'Poll: A) usta B) amatör')",
      "cta": "spesifik CTA (DM/swipe/reply/oy)",
      "engagement_prediction": "yüksek/orta/düşük",
      "why_works": "neden etkileşim çeker — psikolojik tetikleyici referansı"
    }
  ],
  "sequence_narrative": "bu ${count} storyi sıralı yayınlamanın stratejik hikayesi — 2-3 cümle",
  "posting_schedule": "gün içine dağıtım önerisi (saatleri ile)"
}`,
        temperature: 0.85,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'ig_story', niche, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG Bio Optimizer ---- */
    if (path === 'instagram/bio/optimize') {
      const { currentBio = '', niche, goal = 'more followers', usp = '' } = body;
      if (!niche) return err('Niş gerekli', 400);
      const result = await llmJSON({
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nGÖREV: Instagram bio (max 150 karakter). Bio = mikro landing page. İzleyicinin sorularını 3 satırda cevaplar: 1) Kimsin? 2) Kime yardım edersin? 3) Nasıl? + CTA. SADECE JSON, TÜRKÇE.`,
        user: `MEVCUT BIO: ${currentBio || 'yok'}
NİŞ: ${niche}
AMAÇ: ${goal}
USP/FARK: ${usp}

4 farklı bio versiyonu üret. Her versiyon farklı framework (POSITIONING / AUTHORITY / CTA-first / STORY).

JSON:
{
  "current_analysis": "mevcut bio zayıflıkları (varsa)",
  "suggestions": [
    {
      "version_name": "Kısa Vurucu (Positioning)",
      "framework": "Positioning-first",
      "bio": "max 150 karakter, satır satır oluşturulmuş (satır aralı \\\\n ile)",
      "char_count": number,
      "emojis_used": "kullanılan emojiler",
      "hook_element": "hangi element scroll'u durdurur",
      "cta_element": "bio'nun CTA satırı ve link stratejisi",
      "why_works": "neden convert eder — 1 cümle"
    },
    { "version_name":"Otorite","framework":"Authority","bio":"","char_count":0,"emojis_used":"","hook_element":"","cta_element":"","why_works":"" },
    { "version_name":"CTA-First","framework":"CTA-first","bio":"","char_count":0,"emojis_used":"","hook_element":"","cta_element":"","why_works":"" },
    { "version_name":"Storytelling","framework":"Story","bio":"","char_count":0,"emojis_used":"","hook_element":"","cta_element":"","why_works":"" }
  ],
  "highlights_strategy": {
    "recommended_names": ["5 highlight adı"],
    "cover_style": "highlight kapak önerisi (renk/stil)"
  },
  "link_in_bio_strategy": "link stratejisi — 2 cümle spesifik",
  "profile_pic_tip": "profil fotoğrafı önerisi",
  "name_field_hack": "isim alanında SEO için ne yazılmalı (Instagram search'te bulunmak için)"
}`,
        temperature: 0.75,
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
      const { competitorHandle, niche = '', observations = '', followerCount = '', engagementRate = '' } = body;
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
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nEK GÖREV: Instagram trend takip. Reels/audio/hashtag/format/kültürel referans trendlerini bilirsin. Türk internet kültürünü (Netflix TR, TRT, popüler diziler, viral memeler, TR trap, remix trendler) içeriden takip ediyorsun. SADECE JSON, TÜRKÇE.`,
        user: `NİŞ: ${niche}
BÖLGE: Türkiye
DÖNEM: Son 30-90 gün

Bu niş için ŞU AN patlayan trendleri derin analiz et. Her öğe spesifik + kanıtlanmış olmalı.

JSON:
{
  "market_pulse": "bu nişin şu an Instagram'daki nabız durumu — 2-3 cümle uzman analizi",
  "trending_formats": [
    {"format":"format adı","description":"kısa açıklama","example_creator":"benzeri yapan TR/global creator","virality":0-100,"how_to_adapt":"bu nişe nasıl adapt edilir"}
  ],
  "trending_audio_styles": [
    {
      "style":"spesifik ses stili adı (örn: 'Netflix TR belgesel narrator + trap alt')",
      "vibe":"mood (dramatik/chill/enerjik/nostaljik/komik)",
      "best_for":"hangi içerik tipi için ideal",
      "reference":"gerçek referans (örn: 'Hüseyin Avni Danyal dokümanter sesi + Uzi drum')",
      "similar_examples":["benzeri viral olan gerçek reels tipi 1","tip 2"],
      "how_to_adapt":"bu nişe adaptasyon önerisi — spesifik cümle"
    }
  ],
  "hot_hashtags": [
    {"tag":"#hashtag","growth":"örn +180%","context":"neden büyüyor — 1 cümle"}
  ],
  "content_angles_rising": [
    {"angle":"içerik açısı","niches_working":["niş1","niş2"],"score":0-100,"hook_example":"bu açıya uygun 1 hook örneği"}
  ],
  "cultural_references_hot": [
    {"reference":"şu an TR internetinde popüler kültürel referans (dizi/film/meme/gündem)","how_to_use":"bu nişte nasıl kullanılır — 1 cümle","example":"örnek hook cümlesi"}
  ],
  "declining_formats": ["ölmüş 3-4 format — kaçınılacak"],
  "seasonal_opportunities": [
    {"topic":"","peak_period":"örn Kasım-Aralık","content_idea":"o dönem için 1 spesifik fikir"}
  ],
  "algo_signals": "Instagram algoritmasının şu an ödüllendirdiği 2-3 spesifik sinyal (örn: '3sn+ retention', 'ilk 30dk save oranı')"
}`,
        temperature: 0.75, max_tokens: 5000,
      });
      return ok(result);
    }

    /* ---- IG DEEP AUDIO SCAN ---- */
    if (path === 'instagram/audio/scan') {
      const { niche = 'genel', mood = '', contentType = 'reels', count = 12 } = body;
      const result = await llmJSON({
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nEK GÖREV: DERİN SES ANALİZİ. Sen ajansın Baş Ses/Audio Stratejistisin. Türkiye'de ŞU AN Instagram Reels'de patlayan ses türlerini, TR belgesel narrator akımını (Netflix Türkiye belgeselleri, Yağmur Sarıgül dokümanter sesi, Behzat Ç. noir voice), TR trap alt akımları (Uzi/Reynmen/Ceza), dizi/film referanslarını (Muhteşem Yüzyıl, Kuruluş Osman, Ezel), meme sesleri (Recep İvedik, Cem Yılmaz cut'lar), viral remix trendleri, ASMR akımları ve global sound trendlerini (LoFi, Y2K bounce, dramatic swell, coquette violin) DERİN biliyorsun. SADECE JSON, TÜRKÇE.`,
        user: `NİŞ: ${niche}
MOOD FİLTRE: ${mood || 'karışık'}
İÇERİK TİPİ: ${contentType}
SES SAYISI: ${count}

Bu niş için ŞU AN patlayan ${count} adet ses/audio önerisi. Her ses: spesifik referans + hangi hook'la eşleşir + adaptasyon rehberi.

JSON:
{
  "audio_market_pulse": "bu nişte şu an sesin durumu — 2 cümle (hangi tür patlıyor, hangi bitiyor)",
  "top_categories": [
    {"category":"kategori adı (örn: 'TR Belgesel Narrator')","current_status":"patlıyor/sabit/düşüşte","best_for":"hangi mood içeriğe uygun"}
  ],
  "audio_recommendations": [
    {
      "rank": 1,
      "name": "sesin ismi/tanımı",
      "category": "kategori (Narrator/TR Trap/Meme/Nostalji/ASMR/Cinematic/Retro/Chill)",
      "vibe_mood": "dramatik/chill/enerjik/nostaljik/komik/otoriter/hipnotik",
      "specific_reference": "GERÇEK referans (örn: 'Hüseyin Avni Danyal - Netflix TR belgesel narrator sesi')",
      "similar_to_viral_examples": [
        "gerçek benzer viral reels/dizi/film örneği 1",
        "örnek 2"
      ],
      "when_to_use": "hangi hook framework'ü ile eşleşir + hangi tip içerikte kullanılır",
      "example_hook_pairing": "bu ses için ideal hook cümlesi örneği (yukarıdaki hook framework'lerinden)",
      "adaptation_for_niche": "${niche} için nasıl adapte edilir — 1-2 spesifik cümle",
      "duration_recommendation": "önerilen kullanım süresi (örn: 'ilk 8sn dramatic swell, sonra ortam sesi')",
      "trend_lifespan_days": "kaç gün daha güçlü kalır (30/60/90/180)",
      "virality_potential": 0-100,
      "cultural_context": "TR seyircisinde çağrıştırdığı duygu/anı"
    }
  ],
  "netflix_documentary_wave": {
    "status": "bu akımın şu anki durumu",
    "how_to_ride": "kebap/${niche} gibi bir konuya bu akım nasıl uygulanır — 2 spesifik cümle",
    "example_hook": "belgesel-style hook örneği bu nişe uyarlanmış"
  },
  "underrated_audio_gems": [
    {"name":"az kullanılan ama patlayabilir ses","why":"neden fırsat","niche_fit":"bu nişe uygunluğu"}
  ],
  "sounds_to_avoid_now": ["3-5 aşırı kullanılmış/ölmüş ses"],
  "mix_recommendation": "farklı seslerin nasıl karıştırılıp uniq ses üretilebileceği — 1 pro tip"
}

audio_recommendations TAM ${count} adet. virality_potential azalan sıralı. Türk seyircisine hitap eden kültürel referanslara AĞIRLIK ver.`,
        temperature: 0.8, max_tokens: 8000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'ig_audio_scan', niche, mood, contentType, result, createdAt: new Date().toISOString() });
      return ok(result);
    }

    /* ---- IG DM Outreach Templates ---- */
    if (path === 'instagram/dm/generate') {
      const { targetType = 'brand', myService = 'sosyal medya yönetimi', tone = 'professional', count = 5 } = body;
      const result = await llmJSON({
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nEK GÖREV: Ajans için Instagram DM outreach template'leri. Spam gibi görünmeyen, hyper-personalize edilebilir, response rate maximize eden pitch'ler. Read-rate + reply-rate ölçütlerine göre optimize. SADECE JSON, TÜRKÇE.`,
        user: `HEDEF TİP: ${targetType} (brand/creator/local_business/ecommerce)
HİZMETİM: ${myService}
TON: ${tone}
SAYI: ${count}

Ajans müşteri edinmek için ${count} adet dünya-klas DM sequence üret. Her template kanıtlanmış cold outreach framework'üne dayanmalı (specificity + value-first + soft CTA).

JSON:
{
  "templates": [
    {
      "name": "template ismi + kullanım senaryosu",
      "framework": "kullanılan framework (örn: 'Compliment → Specific Insight → Soft Ask')",
      "opener_line": "İLK MESAJIN İLK SATIRI — muhatap tarafından okunmasını garantileyen 8-14 kelime hook",
      "personalization_slots": ["{isim}", "{onların_son_postu_referansı}", "{gördüğün_spesifik_detay}"],
      "message_1_full": "tam ilk mesaj — 3-4 kısa satır, sonunda cevaplanabilir SPESİFİK soru (evet/hayır değil, düşündüren)",
      "message_1_length_words": number,
      "message_2_followup": {
        "wait_days": 3,
        "text": "değer ekleyen takip — yeni açı, yeni bilgi. 'sadece kontrol' YASAK.",
        "purpose": "neden bu takip cevap aldırır"
      },
      "message_3_breakup": {
        "wait_days": 7,
        "text": "son mesaj — 'anladım' toneu + kapı açık bırak",
        "purpose": "neden bu son mesaj bazen en yüksek response alır"
      },
      "why_it_works": "psikolojik prensip — 1-2 cümle (reciprocity, specificity, curiosity, vs.)",
      "response_rate_estimate": "yüksek (%15+) / orta (%8-15) / düşük (%3-8)",
      "avoid": ["bu template'te asla yapılmaması gereken 2 şey"]
    }
  ],
  "outreach_ethics_reminder": "spam etiği — 1 cümle uyarı"
}`,
        temperature: 0.75,
      });
      return ok(result);
    }

    /* ---- IG Client Report Generator ---- */
    if (path === 'instagram/report/generate') {
      const { clientName, month, metrics = {}, highlights = '', challenges = '' } = body;
      if (!clientName) return err('Müşteri adı gerekli', 400);
      const result = await llmJSON({
        system: `${IG_AGENCY_BRAIN}${IG_CTX}\n\nEK GÖREV: Ajans müşteri raporu. Sen bir ajansın Baş Stratejistisin, müşteriye ay sonu raporu yazıyorsun. Ton: profesyonel + arkadaşça + veri odaklı + aksiyon çıkışlı. Müşterinin ödediği paraya değdiğini hissetmesini sağla. SADECE JSON, TÜRKÇE.`,
        user: `MÜŞTERİ: ${clientName}
DÖNEM: ${month}
METRİKLER: ${JSON.stringify(metrics)}
BU AY ÖNE ÇIKANLAR: ${highlights}
BU AY ZORLUKLAR: ${challenges}

JSON:
{
  "executive_summary": "3-4 cümle yönetici özeti — sayısal + duygusal",
  "hero_metric": {
    "name": "bu ayın en gurur duyulan metriği",
    "value": "değer",
    "change": "örn +34%",
    "context": "neden önemli — 1 cümle"
  },
  "key_wins": ["kazanım 1 — spesifik, sayısal","2","3","4"],
  "kpi_analysis": {
    "reach": {"value":"","change":"","insight":"1 cümle uzman yorumu"},
    "engagement": {"value":"","change":"","insight":""},
    "followers_gained": {"value":"","change":"","insight":""},
    "content_performance": {"top_post":"","insight":""}
  },
  "what_worked": ["çalışan strateji 1 — sebep ile","2","3"],
  "what_didnt_work": ["çalışmayan 1 — teşhis ile","2"],
  "competitive_insight": "rakip/pazar bağlamında bu ay önemli olan 1 detay",
  "next_month_strategy": {
    "focus_areas": ["odak 1","2","3"],
    "content_pillars": ["pilar 1","2","3"],
    "specific_content_plan": ["gelecek ay için 5 spesifik içerik başlığı"],
    "goals": ["ölçülebilir hedef 1","2"],
    "budget_recommendation": "reklam bütçe önerisi (TL) + hangi kampanyaya"
  },
  "closing_message": "müşteriye kişisel, sıcak, motive edici kapanış mesajı — 3-4 cümle"
}`,
        temperature: 0.65, max_tokens: 5000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'ig_report', clientName, month, result, createdAt: new Date().toISOString() });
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
      const system = `${IG_AGENCY_BRAIN}${IG_CTX}\n\nEK GÖREV: Sen Clavis AI'nın Instagram Ajans modu. Kullanıcı ajans sahibi/creator. Instagram büyüme, reels algoritması 2025, hook copywriting, CTA optimizasyonu, ajans yönetimi, müşteri edinme, retargeting, viral trend analizi konularında uzman danışmansın.\n\nCEVAP KURALLARI:\n- Kısa, direkt, uygulanabilir\n- Klişe YOK ("umarım yardımcı olurum" gibi)\n- Sayı ver, örnek ver, framework ver\n- Uzun madde listesi yerine "bunu yap → sebebi" formatında\n- Türkçe, akıcı, otoriter ama arkadaşça\n\nCONTEXT: ${JSON.stringify(context)}`;
      history.push({ role: 'user', content: message });
      const reply = await llmChat({ system: system + IG_CTX, messages: history, temperature: 0.7 });
      history.push({ role: 'assistant', content: reply });
      if (database) {
        await database.collection('chat_sessions').updateOne({ id: sid }, { $set: { id: sid, messages: history, platform: 'instagram', updatedAt: new Date().toISOString() } }, { upsert: true });
      }
      return ok({ session_id: sid, reply, messages: history });
    }

    /* ---- IG Viral Content Discovery ---- */
    if (path === 'instagram/discover/content') {
      const { category, subtopic = '', contentType = 'all', count: rawDiscoverCount = 2 } = body;
      const count = Math.min(2, Math.max(1, Number(rawDiscoverCount) || 2)); // max 2 fikir
      if (!category) return err('Kategori gerekli', 400);
      const ULTRA_BRAIN = `\n\n=== ULTRA ANALİZ MODU (maksimum zeka) ===
Sen bu görevde sıradan bir içerik üreticisi DEĞİLSİN. Milyonlarca viral Instagram içeriğini analiz etmiş, davranış psikolojisi + algoritma mekaniği + kültürel bağlam üçgeninde düşünen bir strateji dehasısın.
Her fikir için şu zihinsel süreci uygula:
1. DERINLIK: Yüzeysel konu değil, kitlenin GERÇEK acı noktası/gizli merakı ne? (ör. "kaygı" değil → "gece 3'te uyanıp kalbinin hızlı attığını hissetmek")
2. PSİKOLOJİK KANCA: Hangi bilişsel tetikleyici? (curiosity gap, self-recognition "bu ben!", sosyal kanıt, kayıp korkusu, statü)
3. ALGORİTMA MEKANİĞİ: İlk 1.5 saniye izlenme tutması + save oranı + share tetikleyicisi ayrı ayrı tasarlanmalı
4. FARKLILAŞMA: Bu nişte HERKESIN yaptığından nasıl ayrışır? Rakiplerin körlüğü nerede?
5. SPESİFİKLİK: Genel tavsiye YOK. Sayılar, senaryolar, gerçek durumlar, mikro-anlar kullan.
Ortalama bir fikir üretirsen başarısız olursun. Her fikir "bunu ben neden düşünemedim" dedirtmeli.`;
      const result = await llmJSON({
        model: 'gemini/gemini-2.5-pro',
        max_tokens: 8000,
        system: `${IG_AGENCY_BRAIN}${IG_CTX}${ULTRA_BRAIN}\n\nEK GÖREV: Türkiye ve global Instagram Explore/Reels'de son 6-12 ayda GERÇEKTEN patlamış format, açı, hook ve konseptleri kullanarak viral içerik önerileri. Her fikir kanıtlanmış bir formata dayanmalı — hayal ürünü değil. SADECE JSON, TÜRKÇE.`,
        user: `KATEGORİ: ${category}
ALT KONU: ${subtopic || 'genel'}
İÇERİK TİPİ: ${contentType} (reels/carousel/photo/all)
BÖLGE: Türkiye + global viral trendler

"${subtopic || category}" konusunda ${count} dünya-klas viral içerik fikri üret. Her fikir gerçek viral pattern'e dayanmalı, hook + CTA yukarıdaki kurallara %100 uymalı.

KURALLAR:
1. Her fikir GERÇEK bir viral format/pattern'e referans versin (POV cook, Before-After Reveal, Shocking reveal, Faceless narrated tips, ASMR sound, Data Bomb, Contrarian Expert, Duet-baitable, vs.)
2. Konu bazlı gerçek ilgi noktalarını hedefle (kebap için: gizli malzemeler, ustaların sırları, tarihsel köken, kör tadım, en pahalı vs ucuz, tepki videoları, mit yıkma)
3. Save + Share + Comment tetiklemeli (Explore Feed için)
4. Türk seyircisinin duygusal tetikleyicilerini kullan: kültürel gurur, mit yıkma, aidiyet, otorite, "içerideki bilgi"

JSON şeması:
{
  "category_insight": "bu kategoride şu an neyin çalıştığı — 2 cümle uzman analizi",
  "top_viral_formats": ["şu an bu nişte patlayan 5 format ismi + kısa açıklama"],
  "market_gap": "rakiplerin göremediği 1 stratejik fırsat — 1 cümle",
  "content_ideas": [
    {
      "rank": 1,
      "title": "60 karakter altı tıklanabilir, meraklandıran başlık",
      "viral_format": "kanıtlanmış format ismi",
      "content_type": "reels/carousel/photo",
      "hook_variants": [
        {"framework": "Pattern Interrupt", "text": "10-14 kelime, konuya spesifik, klişesiz"},
        {"framework": "Curiosity Gap", "text": "farklı yaklaşımla ikinci hook"},
        {"framework": "Contrarian", "text": "üçüncü, aksi iddia yaklaşımı"}
      ],
      "primary_hook": "3 varyanttan seçilen en güçlü olanın text'i",
      "concept": "içeriğin ne anlattığı — 2-3 cümle",
      "shot_list": ["sahne 1 (kadraj + aksiyon)", "sahne 2", "sahne 3", "sahne 4"],
      "text_overlay_sequence": ["saniye başı 3-6 kısa overlay (2-4 kelime her biri)"],
      "audio_style": "spesifik ses türü/tarzı (örn: 'yavaşlatılmış ASMR + hafif TR trap altı')",
      "cta_variants": [
        {"type": "save", "text": "spesifik save trigger cümlesi"},
        {"type": "comment", "text": "spesifik comment bait sorusu"},
        {"type": "share", "text": "spesifik share trigger"}
      ],
      "primary_cta": "en güçlü CTA'nın text'i",
      "caption_hint": {
        "opening_line": "post caption açılış cümlesi (video hook'undan farklı)",
        "closing_cta": "post caption kapanış CTA'sı"
      },
      "hashtag_pack": ["#etiket1","#etiket2","#etiket3","#etiket4","#etiket5","#etiket6","#etiket7"],
      "target_audience": "kim izler ve NEDEN",
      "why_viral_now": "NEDEN şu an bu viral olur — spesifik pattern referansı, kültürel bağlam",
      "similar_viral_examples": ["kategori benzeri patlayan içerik referansı 1","referans 2"],
      "estimated_reach": "10K-50K / 50K-100K / 100K-500K / 500K-1M / 1M+",
      "save_rate_estimate": "yüksek/orta/düşük",
      "share_rate_estimate": "yüksek/orta/düşük",
      "difficulty": "kolay/orta/zor",
      "production_time_minutes": number,
      "virality_score": 0-100
    }
  ],
  "trending_angles_to_avoid": ["ölmüş 2-3 format"],
  "creator_tips": ["konuya özel 3 spesifik çekim/edit ipucu"]
}

content_ideas TAM ${count} adet. virality_score azalan sıralı. Her fikir özgün ve tekrarsız.`,
        temperature: 0.85, max_tokens: 8000,
      });
      const database = await db();
      if (database) await database.collection('history').insertOne({ id: uuidv4(), profile: PROFILE, kind: 'ig_discover', category, subtopic, contentType, count, result, createdAt: new Date().toISOString() });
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
