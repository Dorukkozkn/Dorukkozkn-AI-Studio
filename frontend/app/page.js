'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Home, Sparkles, Download, Eraser, Scissors, Lightbulb, TrendingUp, BarChart3,
  Search, Bookmark, FolderOpen, History, Bot, KeyRound, Settings, Bell, Zap,
  ChevronRight, Loader2, ArrowUpRight, Wand2, Youtube, Copy, Check, Filter, Star,
  Calendar, DollarSign, Send, MessageSquare, Cpu, Type, Users, Flame, Eye, Rocket,
  ExternalLink, Plus, Trash2, Play, Link as LinkIcon, StarOff, Clock,
  Instagram, Image as ImageIcon, Hash, GalleryHorizontal, MessageCircle, FileText,
  Briefcase, Target, PenTool, Layers, TrendingDown, Mail
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent } from '@/components/ui/dialog';

/* ============= NAV ============= */
const NAV_YT = [
  { group: 'Ana', items: [
    { key: 'home', label: 'Ana Sayfa', icon: Home },
    { key: 'chat', label: 'Clavis AI', icon: Bot, badge: 'YENİ' },
  ]},
  { group: 'Üretim', items: [
    { key: 'ideas', label: 'İçerik Stratejisti', icon: Lightbulb, badge: 'PRO' },
    { key: 'shorts', label: 'Shorts Üretici', icon: Scissors, badge: 'GEMINI' },
    { key: 'script', label: 'Senaryo Yazarı', icon: Type },
    { key: 'seo', label: 'SEO Üretici', icon: Search },
    { key: 'automations', label: 'Otomatik Metadata', icon: Cpu },
  ]},
  { group: 'Video', items: [
    { key: 'watermark', label: 'Filigran Sil', icon: Eraser, badge: 'AI' },
  ]},
  { group: 'Büyüme', items: [
    { key: 'trends', label: 'Trend Kaşifi', icon: TrendingUp },
    { key: 'analytics', label: 'Kanal Analizi', icon: BarChart3 },
    { key: 'deep', label: 'Derin Analiz', icon: Cpu, badge: 'YENİ' },
    { key: 'competitor', label: 'Rakip Analizi', icon: Users },
    { key: 'revenue', label: 'Gelir Panosu', icon: DollarSign },
    { key: 'calendar', label: 'Fikir Takvimi', icon: Calendar },
  ]},
  { group: 'Kütüphane', items: [
    { key: 'favorites', label: 'Kayıtlı Fikirler', icon: Star },
    { key: 'prompts', label: 'Prompt Kütüphanesi', icon: Bookmark },
    { key: 'assets', label: 'Notlar & Varlıklar', icon: FolderOpen },
    { key: 'history', label: 'Geçmiş', icon: History },
  ]},
  { group: 'Sistem', items: [
    { key: 'apikeys', label: 'API Anahtarları', icon: KeyRound },
    { key: 'settings', label: 'Ayarlar', icon: Settings },
  ]},
];

/* ============= NAV INSTAGRAM ============= */
const NAV_IG = [
  { group: 'Ana', items: [
    { key: 'ig_home', label: 'Ana Sayfa', icon: Home },
    { key: 'ig_chat', label: 'Clavis AI', icon: Bot, badge: 'YENİ' },
  ]},
  { group: 'Üretim', items: [
    { key: 'ig_discover', label: 'İçerik Bulma', icon: Flame, badge: 'VIRAL' },
    { key: 'ig_reels', label: 'Reels Fikir', icon: Scissors, badge: 'PRO' },
    { key: 'ig_caption', label: 'Caption Yazarı', icon: PenTool },
    { key: 'ig_carousel', label: 'Carousel Üretici', icon: GalleryHorizontal },
    { key: 'ig_story', label: 'Story Fikirleri', icon: Layers },
    { key: 'ig_bio', label: 'Bio Optimizer', icon: Wand2 },
  ]},
  { group: 'Büyüme', items: [
    { key: 'ig_audio', label: 'Ses Trendleri', icon: MessageSquare, badge: 'HOT' },
    { key: 'ig_hashtags', label: 'Hashtag Araştırma', icon: Hash },
    { key: 'ig_trends', label: 'Trend Kaşifi', icon: TrendingUp },
    { key: 'ig_competitor', label: 'Rakip Analizi', icon: Target },
  ]},
  { group: 'Ajans', items: [
    { key: 'ig_clients', label: 'Müşteriler', icon: Briefcase, badge: 'CRM' },
    { key: 'ig_report', label: 'Aylık Rapor', icon: FileText },
    { key: 'ig_dm', label: 'DM Şablonları', icon: MessageCircle },
  ]},
  { group: 'Kütüphane', items: [
    { key: 'calendar', label: 'İçerik Takvimi', icon: Calendar },
    { key: 'favorites', label: 'Kayıtlı Fikirler', icon: Star },
    { key: 'prompts', label: 'Prompt Kütüphanesi', icon: Bookmark },
    { key: 'assets', label: 'Notlar & Varlıklar', icon: FolderOpen },
    { key: 'history', label: 'Geçmiş', icon: History },
  ]},
  { group: 'Sistem', items: [
    { key: 'apikeys', label: 'API Anahtarları', icon: KeyRound },
    { key: 'settings', label: 'Ayarlar', icon: Settings },
  ]},
];

/* ============= HELPERS ============= */
async function api(path, body) {
  const r = await fetch(`/api/${path}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || 'İstek başarısız');
  return d;
}
async function apiDelete(path, id) {
  const r = await fetch(`/api/${path}?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (!r.ok) throw new Error('Silinemedi');
  return r.json();
}

/* ============= SIDEBAR ============= */
function PlatformSwitcher({ platform, setPlatform }) {
  return (
    <div className="px-3 pt-3 pb-2">
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-muted/60 border border-border">
        <button
          onClick={() => setPlatform('yt')}
          className={`flex items-center justify-center gap-1.5 h-8 rounded-lg text-[12px] font-semibold transition-all ${platform==='yt' ? 'bg-white text-red-600 shadow-sm ring-1 ring-red-100' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <Youtube className={`h-4 w-4 ${platform==='yt' ? 'text-red-600' : ''}`} strokeWidth={2.5} />
          <span>YouTube</span>
        </button>
        <button
          onClick={() => setPlatform('ig')}
          className={`flex items-center justify-center gap-1.5 h-8 rounded-lg text-[12px] font-semibold transition-all ${platform==='ig' ? 'bg-white shadow-sm ring-1 ring-pink-100' : 'text-muted-foreground hover:text-foreground'}`}
          style={platform==='ig' ? { background: 'linear-gradient(135deg,#fff 0%,#fff 100%)' } : {}}
        >
          <Instagram className={`h-4 w-4 ${platform==='ig' ? 'text-pink-600' : ''}`} strokeWidth={2.5} />
          <span className={platform==='ig' ? 'bg-gradient-to-r from-fuchsia-600 via-pink-600 to-orange-500 bg-clip-text text-transparent' : ''}>Instagram</span>
        </button>
      </div>
    </div>
  );
}

function Sidebar({ active, setActive, channel, platform, setPlatform }) {
  const nav = platform === 'ig' ? NAV_IG : NAV_YT;
  return (
    <aside className="w-[260px] shrink-0 h-screen sticky top-0 flex flex-col border-r border-border bg-sidebar z-20">
      <div className="px-4 pt-4 pb-3 flex items-center gap-2.5">
        <div className="relative h-9 w-9 rounded-xl overflow-hidden ring-1 ring-border">
          <img src="/logo.jpg" alt="@Dorukkozkn" className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col leading-tight min-w-0">
          <span className="text-[14.5px] font-semibold tracking-tight truncate">@Dorukkozkn</span>
          <span className="text-[11px] text-muted-foreground truncate">{platform==='ig' ? 'Ajans Modu' : (channel ? channel.title : 'Bağlı değil')}</span>
        </div>
        <div className="ml-auto rounded-md bg-muted px-1.5 py-0.5 text-[10px] mono text-muted-foreground border border-border">⌘K</div>
      </div>

      <PlatformSwitcher platform={platform} setPlatform={setPlatform} />

      <ScrollArea className="flex-1 px-2">
        <div className="pb-6 space-y-4">
          {nav.map((g) => (
            <div key={g.group}>
              <div className="px-3 pt-2 pb-1 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground/70 font-semibold">{g.group}</div>
              <div className="space-y-0.5">
                {g.items.map((it, itemIdx) => {
                  const Icon = it.icon;
                  const isActive = active === it.key;
                  return (
                    <motion.button
                      key={it.key}
                      onClick={() => setActive(it.key)}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className={`group w-full flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/85 hover:bg-sidebar-accent/60'}`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 transition-colors ${isActive ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} strokeWidth={2} />
                      <span className="truncate">{it.label}</span>
                      {it.badge && (
                        <span className={`ml-auto text-[9.5px] px-1.5 py-0.5 rounded font-semibold ${it.badge === 'PRO' ? 'bg-foreground text-background' : it.badge === 'GEMINI' ? 'bg-sky-100 text-sky-700' : it.badge === 'CRM' ? 'bg-fuchsia-100 text-fuchsia-700' : it.badge === 'HOT' ? 'bg-orange-100 text-orange-700' : it.badge === 'VIRAL' ? 'bg-fuchsia-100 text-fuchsia-700' : 'bg-emerald-100 text-emerald-700'}`}>{it.badge}</span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-border">
        <div className="rounded-lg border border-border p-3 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Krediler</span>
            <span className="text-foreground font-medium">9,842</span>
          </div>
          <Progress value={98} className="h-1" />
        </div>
      </div>
    </aside>
  );
}

/* ============= TOP BAR ============= */
function TopBar({ onCmdK, section }) {
  return (
    <div className="sticky top-0 z-30 h-[56px] flex items-center gap-3 px-6 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="text-[13px] text-muted-foreground flex items-center gap-1.5">
        <span>@Dorukkozkn</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">{section}</span>
      </div>
      <div className="ml-auto" />
      <Avatar className="h-9 w-9 ring-1 ring-border">
        <AvatarImage src="/logo.jpg" />
        <AvatarFallback>DK</AvatarFallback>
      </Avatar>
    </div>
  );
}

/* ============= REUSABLE ============= */
function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <div className="flex items-start gap-4 mb-6">
      {Icon && (
        <div className="h-11 w-11 rounded-xl bg-foreground text-background flex items-center justify-center">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-[13.5px] text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="ml-auto flex items-center gap-2">{actions}</div>
    </div>
  );
}

function EmptyState({ title, subtitle, action, icon: Icon = Sparkles }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-14 text-center">
      <div className="h-14 w-14 mx-auto rounded-xl bg-muted flex items-center justify-center mb-3">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <h3 className="text-[17px] font-semibold tracking-tight">{title}</h3>
      {subtitle && <p className="text-[13px] text-muted-foreground mt-1">{subtitle}</p>}
      {action}
    </div>
  );
}

function CopyBtn({ text, label = 'Kopyala' }) {
  const [c, setC] = useState(false);
  return (
    <Button variant="ghost" size="sm" className="h-7 text-[11.5px]" onClick={() => {
      navigator.clipboard.writeText(String(text || '')); setC(true); setTimeout(() => setC(false), 1400);
      toast.success('Panoya kopyalandı');
    }}>
      {c ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}{label}
    </Button>
  );
}

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      className="rounded-xl border border-border bg-card p-5 hover:shadow-md hover:border-foreground/20 transition-all"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center transition-transform group-hover:scale-105">
          <Icon className="h-4 w-4 text-foreground/70" />
        </div>
      </div>
      <div className="text-[12.5px] text-muted-foreground">{label}</div>
      <div className="text-[24px] font-semibold tracking-tight mt-0.5 tabular-nums">{value}</div>
      {sub && <div className="text-[11.5px] text-muted-foreground mt-1">{sub}</div>}
    </motion.div>
  );
}

/* ============= HOME ============= */
function HomePage({ setActive, channel, refreshChannel }) {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [favs, setFavs] = useState([]);
  useEffect(() => {
    fetch('/api/dashboard/stats').then(r=>r.json()).then(setStats);
    fetch('/api/history').then(r=>r.json()).then(d => setHistory(d.items?.slice(0,6) || []));
    fetch('/api/favorites').then(r=>r.json()).then(d => setFavs(d.items?.slice(0,4) || []));
  }, []);

  return (
    <div>
      <PageHeader
        title={channel ? `Merhaba, ${channel.title}` : 'Hoş geldin'}
        subtitle={channel ? 'İşte kanalının güncel durumu' : 'Kanalını bağlayarak başla'}
        icon={Home}
        actions={<Button onClick={() => setActive('ideas')} className="bg-foreground text-background hover:bg-foreground/90"><Wand2 className="h-4 w-4 mr-2" /> Fikir Üret</Button>}
      />

      {!channel ? (
        <ConnectChannelCard onConnected={refreshChannel} />
      ) : (
        <div className="grid grid-cols-4 gap-3 mb-6">
          <StatCard icon={Users} label="Abone" value={channel.subscribers.toLocaleString('tr-TR')} sub={`${channel.videoCount} video`} />
          <StatCard icon={Eye} label="Toplam Görüntülenme" value={(channel.views/1e6).toFixed(1) + 'M'} />
          <StatCard icon={Sparkles} label="Bugüne kadar üretim" value={stats?.generations ?? 0} sub={`${stats?.favorites ?? 0} favori`} />
          <StatCard icon={Bookmark} label="Kayıtlı promptlar" value={stats?.prompts ?? 0} />
        </div>
      )}

      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-2 border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-[15px]">Son Üretimler</CardTitle>
              <CardDescription className="text-[12.5px]">AI ile ürettiğin son çalışmalar</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setActive('history')} className="text-[12px]">Tümü <ChevronRight className="h-3 w-3 ml-1" /></Button>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <EmptyState title="Henüz üretim yok" subtitle="İçerik Stratejisti'ni açıp bir kanal analiz et" icon={Sparkles} />
            ) : (
              <div className="space-y-1">
                {history.map((h, i) => (
                  <button key={i} onClick={() => setActive(h.kind === 'shorts' ? 'shorts' : h.kind === 'strategist' ? 'ideas' : h.kind === 'seo' ? 'seo' : h.kind === 'script' ? 'script' : 'history')} className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted transition">
                    {h.channelThumbnail && <img src={h.channelThumbnail} className="h-9 w-9 rounded-full shrink-0" alt="" />}
                    {h.video?.thumbnail && <img src={h.video.thumbnail} className="h-9 w-14 rounded object-cover shrink-0" alt="" />}
                    {!h.channelThumbnail && !h.video?.thumbnail && <div className="h-9 w-9 rounded-full bg-muted shrink-0 flex items-center justify-center"><Sparkles className="h-4 w-4 text-muted-foreground" /></div>}
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium truncate">{h.channelTitle || h.video?.title || h.topic || h.kind}</div>
                      <div className="text-[11.5px] text-muted-foreground">{new Date(h.createdAt).toLocaleString('tr-TR')}</div>
                    </div>
                    <Badge variant="secondary" className="text-[10px]">{kindLabel(h.kind)}</Badge>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-[15px]">Kayıtlı Fikirler</CardTitle>
            <CardDescription className="text-[12.5px]">Yıldızladıkların</CardDescription>
          </CardHeader>
          <CardContent>
            {favs.length === 0 ? (
              <EmptyState title="Favori yok" subtitle="Fikir üretirken yıldıza tıkla" icon={Star} />
            ) : (
              <div className="space-y-2">
                {favs.map((f, i) => (
                  <div key={i} className="text-[12.5px] p-2.5 rounded-lg border border-border hover:bg-muted/50">
                    <div className="font-medium line-clamp-2">{f.idea?.title}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{f.channelTitle}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function kindLabel(k) {
  return { strategist: 'Fikir', shorts: 'Shorts', seo: 'SEO', script: 'Senaryo', chat: 'Sohbet' }[k] || k;
}

function ConnectChannelCard({ onConnected }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  async function save() {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const d = await api('settings/channel', { channelInput: input });
      toast.success(`${d.channel.title} bağlandı`);
      onConnected?.();
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  }
  return (
    <div className="rounded-xl border border-border bg-card p-6 mb-6">
      <div className="flex items-start gap-4">
        <div className="h-11 w-11 rounded-xl bg-foreground text-background flex items-center justify-center">
          <Youtube className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h2 className="text-[17px] font-semibold tracking-tight">Kanalını bağla</h2>
          <p className="text-[13px] text-muted-foreground mt-0.5">Gerçek istatistiklerini ve kişisel önerileri görmek için YouTube kanal URL'ni yapıştır</p>
          <div className="flex gap-2 mt-4 max-w-xl">
            <Input placeholder="youtube.com/@kanaladı veya @handle" value={input} onChange={(e)=>setInput(e.target.value)} onKeyDown={(e)=>e.key==='Enter'&&save()} className="h-10" />
            <Button onClick={save} disabled={loading || !input.trim()} className="h-10 bg-foreground text-background hover:bg-foreground/90">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Bağla'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============= CONTENT STRATEGIST ============= */
function StrategistPage({ connectedChannel, favorites, refreshFavorites }) {
  const [channelInput, setChannelInput] = useState('');
  const [count, setCount] = useState('25');
  const [focus, setFocus] = useState('');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('');
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [sortBy, setSortBy] = useState('overall');
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (connectedChannel && !channelInput) setChannelInput('@' + (connectedChannel.customUrl?.replace('@','') || connectedChannel.id));
  }, [connectedChannel]);

  async function previewChannel() {
    if (!channelInput.trim()) return;
    try {
      const d = await api('youtube/channel', { input: channelInput });
      setPreview(d.channel);
    } catch (e) { toast.error(e.message); }
  }

  async function generate() {
    if (!channelInput.trim()) return toast.error('Kanal gir');
    setLoading(true); setResult(null);
    const phases = ['Kanal çözülüyor…', 'Son 30 video analiz ediliyor…', 'AI fikirleri üretiyor…', 'Fikirler puanlanıyor…'];
    let p = 0;
    setPhase(phases[0]);
    const timer = setInterval(() => { p = Math.min(p+1, phases.length-1); setPhase(phases[p]); }, 8000);
    try {
      // Start async job (avoids gateway timeout on long LLM calls)
      const startRes = await fetch('/api/strategist/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelInput, count: Number(count), focus }),
      });
      const startData = await startRes.json();
      if (!startRes.ok) throw new Error(startData.error || 'Başlatılamadı');
      const jobId = startData.jobId;
      if (!jobId) {
        // Sync fallback path
        setResult(startData);
        toast.success(`${startData.result?.ideas?.length || 0} fikir üretildi`);
        return;
      }
      // Poll every 3s, max ~6 minutes
      let final = null;
      for (let i = 0; i < 120; i++) {
        await new Promise(r => setTimeout(r, 3000));
        const sRes = await fetch(`/api/strategist/status/${jobId}`);
        const sData = await sRes.json();
        if (sData?.progress) setPhase(sData.progress);
        if (sData?.status === 'done') { final = sData.result; break; }
        if (sData?.status === 'error') throw new Error(sData.error || 'Hata');
      }
      if (!final) throw new Error('Zaman aşımı');
      setResult(final);
      toast.success(`${final.result?.ideas?.length || 0} fikir üretildi`);
    } catch (e) { toast.error(e.message); }
    finally { clearInterval(timer); setLoading(false); setPhase(''); }
  }

  async function toggleFavorite(idea) {
    const existing = favorites.find(f => f.idea?.title === idea.title);
    if (existing) {
      try { await apiDelete('favorites', existing.id); refreshFavorites(); toast.success('Favorilerden kaldırıldı'); }
      catch(e) { toast.error(e.message); }
    } else {
      try { await api('favorites', { idea, channelTitle: result?.channelTitle }); refreshFavorites(); toast.success('Favorilere eklendi'); }
      catch(e) { toast.error(e.message); }
    }
  }

  const ideas = useMemo(() => {
    let arr = result?.result?.ideas || [];
    if (filter.trim()) arr = arr.filter(i => (i.title || '').toLowerCase().includes(filter.toLowerCase()));
    return [...arr].sort((a, b) => (b.scores?.[sortBy] || 0) - (a.scores?.[sortBy] || 0));
  }, [result, sortBy, filter]);

  const favIds = new Set(favorites.map(f => f.idea?.title));

  return (
    <div>
      <PageHeader title="İçerik Stratejisti" subtitle="Herhangi bir kanalı analiz et, hazır çekilecek sıralı fikirler üret" icon={Lightbulb} />
      <Card className="border-border mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-12 md:col-span-6 relative">
              <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500" />
              <Input placeholder="YouTube kanal URL, @handle veya kanal ID" value={channelInput} onChange={(e)=>setChannelInput(e.target.value)} onBlur={previewChannel} onKeyDown={(e)=>e.key==='Enter'&&previewChannel()} className="pl-9 h-11" />
            </div>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger className="col-span-4 md:col-span-2 h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 fikir</SelectItem>
                <SelectItem value="25">25 fikir</SelectItem>
                <SelectItem value="50">50 fikir</SelectItem>
                <SelectItem value="100">100 fikir</SelectItem>
              </SelectContent>
            </Select>
            <Input placeholder="Odak (opsiyonel)" value={focus} onChange={(e)=>setFocus(e.target.value)} className="col-span-4 md:col-span-2 h-11" />
            <Button onClick={generate} disabled={loading} className="col-span-4 md:col-span-2 h-11 bg-foreground text-background hover:bg-foreground/90">
              {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}{loading ? 'Analiz…' : 'Üret'}
            </Button>
          </div>

          {preview && !loading && (
            <div className="mt-3 flex items-center gap-3 p-2.5 rounded-lg bg-muted/50 border border-border">
              <img src={preview.thumbnail} alt="" className="h-9 w-9 rounded-full" />
              <div className="min-w-0">
                <div className="text-[13px] font-medium truncate">{preview.title}</div>
                <div className="text-[11.5px] text-muted-foreground">{(preview.subscribers/1e6).toFixed(2)}M abone · {preview.videoCount} video</div>
              </div>
            </div>
          )}

          {loading && (
            <div className="mt-3 p-3 rounded-lg bg-muted/40 border border-border">
              <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-[13px]">{phase}</span></div>
              <div className="mt-2 h-1 rounded-full overflow-hidden bg-muted"><div className="h-full bg-foreground shimmer" style={{ width: '65%' }} /></div>
            </div>
          )}
        </CardContent>
      </Card>

      {result && (
        <>
          <div className="grid grid-cols-4 gap-3 mb-5">
            <Card className="col-span-2 border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14px]">Kanal DNA'sı</CardTitle></CardHeader>
              <CardContent className="text-[13px] leading-relaxed">{result.result?.analysis?.channel_dna}</CardContent>
            </Card>
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14px]">Kazanan Desenler</CardTitle></CardHeader>
              <CardContent className="space-y-1">
                {(result.result?.analysis?.winning_patterns || []).map((p,i)=>(
                  <div key={i} className="flex items-start gap-1.5 text-[12px]"><Check className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0" /><span>{p}</span></div>
                ))}
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14px]">Fırsatlar</CardTitle></CardHeader>
              <CardContent className="space-y-1">
                {(result.result?.analysis?.gaps_and_opportunities || []).map((p,i)=>(
                  <div key={i} className="flex items-start gap-1.5 text-[12px]"><Star className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" /><span>{p}</span></div>
                ))}
                <div className="text-[11px] text-muted-foreground mt-2 pt-2 border-t border-border">En iyi yükleme: <span className="text-foreground font-medium">{result.result?.analysis?.best_upload_window}</span></div>
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-[16px] font-semibold">Sıralı Fikirler · <span className="text-muted-foreground font-normal">{ideas.length}</span></h2>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative">
                <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input value={filter} onChange={(e)=>setFilter(e.target.value)} placeholder="Başlık filtrele" className="h-9 pl-8 w-[200px]" />
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-9 w-[160px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="overall">Genel</SelectItem>
                  <SelectItem value="virality">Viralite</SelectItem>
                  <SelectItem value="growth">Büyüme</SelectItem>
                  <SelectItem value="rpm">RPM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {ideas.map((idea, i) => (
              <IdeaCard key={i} idea={idea} isFav={favIds.has(idea.title)} onFav={() => toggleFavorite(idea)} onOpen={() => setSelectedIdea(idea)} />
            ))}
          </div>

          <Dialog open={!!selectedIdea} onOpenChange={(o)=>!o&&setSelectedIdea(null)}>
            <DialogContent className="max-w-3xl border-border">
              {selectedIdea && <IdeaDetail idea={selectedIdea} isFav={favIds.has(selectedIdea.title)} onFav={() => toggleFavorite(selectedIdea)} />}
            </DialogContent>
          </Dialog>
        </>
      )}

      {!result && !loading && (
        <EmptyState
          title="Analiz için bir kanal yapıştır"
          subtitle="URL, @handle veya UC... kanal ID'si"
          action={<div className="flex gap-2 justify-center mt-4">{['@mkbhd','@veritasium','@arasocial'].map(h=><Button key={h} variant="outline" size="sm" onClick={()=>setChannelInput(h)}>{h}</Button>)}</div>}
          icon={Lightbulb}
        />
      )}
    </div>
  );
}

function IdeaCard({ idea, isFav, onFav, onOpen }) {
  const s = idea.scores || {};
  return (
    <motion.div whileHover={{ y: -1 }} className="rounded-xl border border-border bg-card p-4 card-hover">
      <div className="flex items-start justify-between gap-2 mb-2">
        <button onClick={onOpen} className="text-left text-[13.5px] font-semibold leading-snug line-clamp-2 flex-1 hover:underline">{idea.title}</button>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={onFav} className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center transition">
            <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
          </button>
          <div className="h-9 w-9 rounded-lg bg-foreground text-background text-[12.5px] font-bold flex items-center justify-center">{s.overall ?? '—'}</div>
        </div>
      </div>
      <div className="text-[11.5px] text-muted-foreground line-clamp-2 mb-3">{idea.hook}</div>
      <div className="grid grid-cols-5 gap-1.5 mb-3">
        {[['Vir',s.virality,'bg-blue-500'],['Büy',s.growth,'bg-emerald-500'],['RPM',s.rpm,'bg-amber-500'],['LR',100-(s.competition||0),'bg-sky-500'],['Kol',100-(s.difficulty||0),'bg-rose-500']].map(([lbl,val,cl])=>(
          <div key={lbl}>
            <div className="flex items-center justify-between text-[10px] mb-0.5"><span className="text-muted-foreground">{lbl}</span><span className="mono font-medium">{val||0}</span></div>
            <div className="h-1 rounded-full bg-muted overflow-hidden"><div className={`h-full ${cl}`} style={{width:`${val||0}%`}}/></div>
          </div>
        ))}
      </div>
      <button onClick={onOpen} className="w-full flex items-center gap-3 text-[10.5px] text-muted-foreground mono hover:text-foreground transition">
        <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{(idea.estimates?.views_30d || 0).toLocaleString('tr-TR')}</span>
        <span className="flex items-center gap-1"><Users className="h-3 w-3" />+{(idea.estimates?.subscribers_30d || 0).toLocaleString('tr-TR')}</span>
        <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />${(idea.estimates?.revenue_usd_30d || 0).toLocaleString('tr-TR')}</span>
        <ChevronRight className="h-3.5 w-3.5 ml-auto" />
      </button>
    </motion.div>
  );
}

function IdeaDetail({ idea, isFav, onFav }) {
  return (
    <div className="max-h-[75vh] overflow-y-auto pr-1">
      <div className="flex items-start gap-3 mb-4">
        <div className="h-11 w-11 rounded-xl bg-foreground text-background text-[15px] font-bold flex items-center justify-center">{idea.scores?.overall ?? '—'}</div>
        <div className="flex-1">
          <div className="text-[18px] font-semibold tracking-tight leading-tight">{idea.title}</div>
          <div className="text-[12px] text-muted-foreground mt-0.5">{idea.expected_audience} · {idea.best_upload_time}</div>
        </div>
        <Button variant="outline" size="sm" onClick={onFav}>
          <Star className={`h-4 w-4 mr-1 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />{isFav ? 'Kayıtlı' : 'Kaydet'}
        </Button>
      </div>

      <div className="grid grid-cols-5 gap-2 mb-4">
        {['virality','growth','rpm','competition','difficulty'].map((k)=>(
          <div key={k} className="rounded-lg bg-muted/60 border border-border p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{{virality:'Viral',growth:'Büyüme',rpm:'RPM',competition:'Az Rk',difficulty:'Kolay'}[k]}</div>
            <div className="text-[19px] font-semibold mt-0.5">{k==='competition'||k==='difficulty' ? 100-(idea.scores?.[k]||0) : (idea.scores?.[k]||0)}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5"><h4 className="text-[13px] font-semibold">Kanca</h4><CopyBtn text={idea.hook} /></div>
          <div className="text-[12.5px] p-3 rounded-lg bg-muted/50 border border-border">{idea.hook}</div>
          <div className="flex items-center justify-between mb-1.5 mt-4"><h4 className="text-[13px] font-semibold">Kapak Konsepti</h4><CopyBtn text={idea.thumbnail_concept} /></div>
          <div className="text-[12.5px] p-3 rounded-lg bg-muted/50 border border-border">{idea.thumbnail_concept}</div>
          <div className="flex items-center justify-between mb-1.5 mt-4"><h4 className="text-[13px] font-semibold">AI Prompt (video)</h4><CopyBtn text={idea.ai_prompt} /></div>
          <div className="text-[12.5px] p-3 rounded-lg bg-muted/50 border border-border mono">{idea.ai_prompt}</div>
        </div>
        <div>
          <h4 className="text-[13px] font-semibold mb-1.5">Senaryo taslağı</h4>
          <ol className="text-[12.5px] space-y-1 list-decimal list-inside">{(idea.script_outline||[]).map((b,i)=><li key={i}>{b}</li>)}</ol>
          <h4 className="text-[13px] font-semibold mb-1.5 mt-4">Sahneler</h4>
          <ol className="text-[12.5px] space-y-1 list-decimal list-inside">{(idea.scene_list||[]).map((b,i)=><li key={i}>{b}</li>)}</ol>
          <div className="flex items-center justify-between mb-1.5 mt-4"><h4 className="text-[13px] font-semibold">SEO Paketi</h4><CopyBtn text={JSON.stringify(idea.seo||{},null,2)} label="JSON Kopyala" /></div>
          <div className="p-3 rounded-lg bg-muted/50 border border-border text-[12px] space-y-1.5">
            <div><span className="text-muted-foreground">Açıklama:</span> {idea.seo?.description}</div>
            <div className="flex flex-wrap gap-1">{(idea.seo?.tags||[]).map((t,i)=><Badge key={i} variant="secondary" className="text-[10px] h-4">{t}</Badge>)}</div>
            <div className="flex flex-wrap gap-1">{(idea.seo?.hashtags||[]).map((t,i)=><Badge key={i} variant="outline" className="text-[10px] h-4">{t}</Badge>)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============= SHORTS GENERATOR (Gemini) ============= */
function ShortsPage() {
  const [url, setUrl] = useState('');
  const [count, setCount] = useState('5');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('');
  const [result, setResult] = useState(null);

  async function generate() {
    if (!url.trim()) return toast.error('YouTube video URL gerekli');
    setLoading(true); setResult(null);
    const phases = ['Video Gemini\'ye yükleniyor…','Gemini videoyu izliyor…','En viral sahneler tespit ediliyor…','Altyazılar ve başlıklar oluşturuluyor…'];
    let p = 0; setPhase(phases[0]);
    const t = setInterval(() => { p = Math.min(p+1, phases.length-1); setPhase(phases[p]); }, 12000);
    try {
      const d = await api('shorts/generate', { videoUrl: url, count: Number(count) });
      setResult(d);
      toast.success(`${d.result?.shorts?.length || 0} shorts fırsatı bulundu`);
    } catch (e) { toast.error(e.message); }
    finally { clearInterval(t); setLoading(false); setPhase(''); }
  }

  return (
    <div>
      <PageHeader
        title="Shorts Üretici"
        subtitle="Gemini videonu izler, viral sahneleri zaman damgalarıyla çıkarır"
        icon={Scissors}
        actions={<Badge variant="secondary" className="bg-sky-100 text-sky-700"><Sparkles className="h-3 w-3 mr-1" />Gemini</Badge>}
      />
      <Card className="border-border mb-5">
        <CardContent className="p-4 grid grid-cols-12 gap-2">
          <div className="col-span-12 md:col-span-8 relative">
            <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500" />
            <Input value={url} onChange={(e)=>setUrl(e.target.value)} placeholder="youtube.com/watch?v=... veya youtu.be/... veya /shorts/" className="pl-9 h-11" onKeyDown={(e)=>e.key==='Enter'&&generate()} />
          </div>
          <Select value={count} onValueChange={setCount}>
            <SelectTrigger className="col-span-6 md:col-span-2 h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3 shorts</SelectItem>
              <SelectItem value="5">5 shorts</SelectItem>
              <SelectItem value="8">8 shorts</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={generate} disabled={loading} className="col-span-6 md:col-span-2 h-11 bg-foreground text-background hover:bg-foreground/90">
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}{loading ? 'İzliyor…' : 'Üret'}
          </Button>
          {loading && (
            <div className="col-span-12 mt-2 p-3 rounded-lg bg-muted/40 border border-border">
              <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-[13px]">{phase}</span></div>
              <div className="mt-2 h-1 rounded-full overflow-hidden bg-muted"><div className="h-full bg-foreground shimmer" style={{width:'65%'}}/></div>
              <div className="text-[11px] text-muted-foreground mt-2">Gemini videoyu tamamen izliyor, 30-90 saniye sürebilir</div>
            </div>
          )}
        </CardContent>
      </Card>

      {result && (
        <>
          <Card className="border-border mb-4">
            <CardContent className="p-4 flex items-center gap-4">
              <img src={result.video?.thumbnail} className="h-16 w-28 rounded-lg object-cover" alt="" />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-semibold truncate">{result.video?.title}</div>
                <div className="text-[12px] text-muted-foreground">{result.video?.channel} · {Math.floor((result.video?.duration||0)/60)}dk · {(result.video?.views||0).toLocaleString('tr-TR')} görüntülenme</div>
                <div className="text-[12px] mt-1">{result.result?.video_summary}</div>
              </div>
              <a href={`https://youtube.com/watch?v=${result.videoId}`} target="_blank" rel="noreferrer"><Button variant="outline" size="sm"><ExternalLink className="h-3.5 w-3.5 mr-1" />Aç</Button></a>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(result.result?.shorts || []).map((s, i) => (
              <Card key={i} className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="text-[11px] text-muted-foreground mono">{s.time_range} · {s.duration_sec}sn</div>
                      <div className="text-[14px] font-semibold mt-0.5">{s.short_title}</div>
                    </div>
                    <div className="h-9 w-9 rounded-lg bg-foreground text-background text-[12px] font-bold flex items-center justify-center">{s.virality_score}</div>
                  </div>
                  <div className="text-[12.5px] p-2.5 rounded-lg bg-muted/40 mb-2"><span className="text-muted-foreground text-[11px] uppercase">Kanca · </span>{s.hook}</div>
                  <div className="text-[12.5px] p-2.5 rounded-lg bg-muted/40 mb-2"><span className="text-muted-foreground text-[11px] uppercase">Üst metin · </span>{s.text_overlay}</div>
                  <div className="p-2.5 rounded-lg bg-muted/40 mb-2 space-y-0.5">
                    {(s.caption_lines||[]).map((l,j)=><div key={j} className="text-[12.5px]">{l}</div>)}
                  </div>
                  <details className="mt-2">
                    <summary className="text-[11.5px] text-muted-foreground cursor-pointer hover:text-foreground">Transkript göster</summary>
                    <div className="text-[12px] p-2.5 rounded-lg bg-muted/40 mt-1">{s.transcript_tr}</div>
                  </details>
                  <div className="flex flex-wrap gap-1 mt-2">{(s.hashtags||[]).map((h,j)=><Badge key={j} variant="secondary" className="text-[10px]">{h}</Badge>)}</div>
                  <div className="text-[11px] text-muted-foreground mt-2 italic">✨ {s.why_viral}</div>
                  <div className="flex gap-1.5 mt-3">
                    <CopyBtn text={`${s.short_title}\n\n${s.hook}\n\n${(s.caption_lines||[]).join('\n')}\n\n${(s.hashtags||[]).join(' ')}`} label="Tam Kopyala" />
                    <CopyBtn text={JSON.stringify(s, null, 2)} label="JSON" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {!result && !loading && (
        <EmptyState title="Bir YouTube video URL'si yapıştır" subtitle="Gemini videoyu izleyip viral sahneleri buluyor" icon={Scissors} />
      )}
    </div>
  );
}

/* ============= AI CHAT ============= */
function ChatPage({ channel }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sid] = useState(() => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now())));
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function send() {
    if (!input.trim() || sending) return;
    const msg = input.trim(); setInput('');
    setMessages(m => [...m, { role: 'user', content: msg }]); setSending(true);
    try {
      const d = await api('chat', { session_id: sid, message: msg, context: channel ? { channel: channel.title, subs: channel.subscribers, videos: channel.videoCount } : {} });
      setMessages(m => [...m, { role: 'assistant', content: d.reply }]);
    } catch (e) { toast.error(e.message); } finally { setSending(false); }
  }

  const suggestions = ['Kanalım için 20 fikir üret','Bugün hangi konuya video çeksem?','Son videomun neden az izlendiğini anlat','Türkiye\'de viral olacak 5 başlık öner'];
  return (
    <div className="flex flex-col h-[calc(100vh-56px-48px)]">
      <PageHeader title="Clavis AI" subtitle="Kanalını bilen kişisel yardımcın · Claude Sonnet 4.5" icon={Bot} actions={<Badge className="bg-foreground text-background">Claude 4.5</Badge>} />
      <Card className="flex-1 flex flex-col border-border overflow-hidden">
        <ScrollArea className="flex-1 p-6">
          {messages.length === 0 ? (
            <div className="max-w-xl mx-auto text-center py-10">
              <div className="h-14 w-14 rounded-xl bg-foreground text-background mx-auto flex items-center justify-center mb-3"><Bot className="h-6 w-6" /></div>
              <h3 className="text-[19px] font-semibold tracking-tight">Bana istediğini sor</h3>
              <p className="text-[13px] text-muted-foreground mt-1">Kanalını, fikirlerini, hedeflerini bilirim</p>
              <div className="grid grid-cols-2 gap-2 mt-5">
                {suggestions.map(s => (
                  <button key={s} onClick={()=>setInput(s)} className="text-left p-3 rounded-lg border border-border hover:border-foreground/30 hover:bg-muted/40 text-[12.5px]">{s}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-w-3xl mx-auto">
              {messages.map((m,i)=>(
                <motion.div key={i} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} className={`flex gap-3 ${m.role==='user'?'justify-end':''}`}>
                  {m.role==='assistant' && <div className="h-8 w-8 rounded-lg bg-foreground text-background flex items-center justify-center shrink-0"><Bot className="h-4 w-4" /></div>}
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${m.role==='user'?'bg-foreground text-background':'bg-muted'}`}>{m.content}</div>
                </motion.div>
              ))}
              {sending && (
                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-lg bg-foreground text-background flex items-center justify-center"><Bot className="h-4 w-4" /></div>
                  <div className="bg-muted rounded-2xl px-4 py-3 flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce"/>
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{animationDelay:'.15s'}}/>
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{animationDelay:'.3s'}}/>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </ScrollArea>
        <div className="border-t border-border p-3">
          <div className="max-w-3xl mx-auto flex gap-2">
            <Textarea value={input} onChange={(e)=>setInput(e.target.value)} onKeyDown={(e)=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Kanalın, fikirlerin, büyüme hakkında sor…" className="min-h-[44px] max-h-[160px] resize-none" />
            <Button onClick={send} disabled={sending||!input.trim()} className="h-11 bg-foreground text-background hover:bg-foreground/90">
              {sending? <Loader2 className="h-4 w-4 animate-spin"/> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ============= SEO ============= */
function SeoPage() {
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function run() {
    if (!topic.trim()) return;
    setLoading(true);
    try { const d = await api('seo/generate', { topic, keywords }); setResult(d); toast.success('SEO paketi hazır'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="SEO Üretici" subtitle="YouTube için optimize edilmiş başlık, açıklama, etiket ve hashtag" icon={Search} />
      <Card className="border-border mb-5">
        <CardContent className="p-4 grid grid-cols-12 gap-2">
          <Input placeholder="Video konusu (örn: 'AI ajanı nasıl yapılır 2025')" value={topic} onChange={(e)=>setTopic(e.target.value)} className="col-span-12 md:col-span-6 h-11" onKeyDown={(e)=>e.key==='Enter'&&run()} />
          <Input placeholder="Tohum anahtar kelimeler (opsiyonel)" value={keywords} onChange={(e)=>setKeywords(e.target.value)} className="col-span-12 md:col-span-4 h-11" />
          <Button onClick={run} disabled={loading||!topic.trim()} className="col-span-12 md:col-span-2 h-11 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Wand2 className="h-4 w-4 mr-2"/>Üret</>}</Button>
        </CardContent>
      </Card>
      {result && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="col-span-2 border-border">
            <CardHeader className="pb-2"><CardTitle className="text-[14px]">Başlıklar</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-1.5">
              {(result.titles||[]).map((t,i)=>(
                <div key={i} className="text-[12.5px] p-2 rounded-lg border border-border bg-muted/30 flex items-center gap-2">
                  <span className="text-muted-foreground mono text-[11px]">{String(i+1).padStart(2,'0')}</span>
                  <span className="flex-1">{t}</span>
                  <CopyBtn text={t} label="" />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="pb-2"><CardTitle className="text-[14px] flex items-center justify-between">Açıklama<CopyBtn text={result.description}/></CardTitle></CardHeader>
            <CardContent className="text-[12.5px] whitespace-pre-wrap">{result.description}</CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="pb-2"><CardTitle className="text-[14px]">Etiketler & Hashtag'ler</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-1">{(result.tags||[]).map((t,i)=><Badge key={i} variant="secondary" className="text-[11px]">{t}</Badge>)}</div>
              <div className="flex flex-wrap gap-1">{(result.hashtags||[]).map((t,i)=><Badge key={i} variant="outline" className="text-[11px]">{t}</Badge>)}</div>
              <Separator />
              <div><div className="text-[11px] text-muted-foreground mb-1">Sabit yorum</div><div className="text-[12.5px]">{result.pinned_comment}</div></div>
              <div><div className="text-[11px] text-muted-foreground mb-1">Topluluk gönderisi</div><div className="text-[12.5px]">{result.community_post}</div></div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ============= SCRIPT ============= */
function ScriptPage() {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('storytelling');
  const [length, setLength] = useState('short');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function run() {
    if (!topic.trim()) return;
    setLoading(true);
    try { const d = await api('script/generate', { topic, style, length }); setResult(d); toast.success('Senaryo hazır'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Senaryo Yazarı" subtitle="Retention için optimize edilmiş senaryolar" icon={Type} />
      <Card className="border-border mb-5">
        <CardContent className="p-4 grid grid-cols-12 gap-2">
          <Input placeholder="Konu" value={topic} onChange={(e)=>setTopic(e.target.value)} className="col-span-12 md:col-span-6 h-11" />
          <Select value={style} onValueChange={setStyle}>
            <SelectTrigger className="col-span-6 md:col-span-2 h-11"><SelectValue /></SelectTrigger>
            <SelectContent>{[['storytelling','Hikaye'],['educational','Eğitim'],['kids','Çocuk'],['animals','Hayvan'],['comedy','Komedi'],['horror','Korku'],['history','Tarih'],['finance','Finans'],['technology','Teknoloji']].map(([v,l])=><SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={length} onValueChange={setLength}>
            <SelectTrigger className="col-span-6 md:col-span-2 h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="short">Kısa · 60sn</SelectItem>
              <SelectItem value="medium">Orta · 5dk</SelectItem>
              <SelectItem value="long">Uzun · 15dk</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={run} disabled={loading||!topic.trim()} className="col-span-12 md:col-span-2 h-11 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Wand2 className="h-4 w-4 mr-2"/>Yaz</>}</Button>
        </CardContent>
      </Card>
      {result && (
        <Card className="border-border">
          <CardHeader><CardTitle className="text-[17px] flex items-center justify-between">{result.title}<CopyBtn text={result.script} label="Senaryoyu Kopyala"/></CardTitle>
            <CardDescription><span className="text-foreground">Kanca:</span> {result.hook}</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-[13px] leading-relaxed font-sans">{result.script}</pre>
            {result.cta && <div className="mt-4 p-3 rounded-lg bg-muted border border-border text-[12.5px]"><span className="font-semibold">CTA:</span> {result.cta}</div>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ============= TRENDS ============= */
function TrendsPage() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function run() {
    setLoading(true);
    try { const d = await api('trends/explore', { topic: topic || 'YouTube 2025 Türkiye' }); setResult(d); toast.success('Trendler yüklendi'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Trend Kaşifi" subtitle="Türkiye pazarında patlayan konular ve düşük rekabetli fırsatlar" icon={TrendingUp} />
      <Card className="border-border mb-5">
        <CardContent className="p-4 flex gap-2">
          <Input placeholder="Konu alanı (örn: teknoloji, oyun, finans)" value={topic} onChange={(e)=>setTopic(e.target.value)} className="h-11" onKeyDown={(e)=>e.key==='Enter'&&run()} />
          <Button onClick={run} disabled={loading} className="h-11 shrink-0 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Wand2 className="h-4 w-4 mr-2"/>Keşfet</>}</Button>
        </CardContent>
      </Card>
      {result && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-border">
            <CardHeader className="pb-2"><CardTitle className="text-[14px] flex items-center gap-2"><Flame className="h-4 w-4 text-amber-500"/>Patlayan Kelimeler</CardTitle></CardHeader>
            <CardContent className="space-y-1.5">{(result.exploding_keywords||[]).map((k,i)=>(<div key={i} className="flex items-center justify-between p-2 rounded-lg border border-border bg-muted/30 text-[12.5px]"><span className="font-medium">{k.keyword}</span><div className="flex items-center gap-2 text-[11px]"><Badge variant="secondary" className="bg-emerald-100 text-emerald-700 border-0">{k.growth}</Badge><span className="mono text-muted-foreground">{k.volume}</span></div></div>))}</CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="pb-2"><CardTitle className="text-[14px]">Düşük Rekabet</CardTitle></CardHeader>
            <CardContent className="space-y-1.5">{(result.low_competition||[]).map((k,i)=>(<div key={i} className="p-2 rounded-lg border border-border bg-muted/30 text-[12.5px]"><div className="flex items-center justify-between mb-1"><span>{k.keyword}</span><span className="mono text-[11px]">{k.score}/100</span></div><Progress value={k.score} className="h-1"/></div>))}</CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="pb-2"><CardTitle className="text-[14px]">Sezonluk Fırsatlar</CardTitle></CardHeader>
            <CardContent className="space-y-1.5">{(result.seasonal||[]).map((k,i)=>(<div key={i} className="flex items-center justify-between p-2 rounded-lg border border-border bg-muted/30 text-[12.5px]"><span>{k.topic}</span><Badge variant="outline">{k.peak_month}</Badge></div>))}</CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="pb-2"><CardTitle className="text-[14px]">En Hızlı Büyüyen</CardTitle></CardHeader>
            <CardContent className="space-y-1.5">{(result.fastest_growing||[]).map((k,i)=>(<div key={i} className="flex items-center justify-between p-2 rounded-lg border border-border bg-muted/30 text-[12.5px]"><span>{k.topic}</span><Badge variant="secondary">{k.platform}</Badge></div>))}</CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ============= ANALYTICS / COMPETITOR ============= */
function AnalyticsPage({ title = 'Kanal Analizi', subtitle = 'Herhangi bir kanalın derinlemesine analizi ve büyüme önerileri', endpoint = 'analytics/channel' }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function run() {
    if (!input.trim()) return;
    setLoading(true);
    try { const d = await api(endpoint, { channelInput: input }); setResult(d); toast.success('Analiz tamamlandı'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} icon={BarChart3} />
      <Card className="border-border mb-5">
        <CardContent className="p-4 flex gap-2">
          <div className="flex-1 relative"><Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500"/><Input placeholder="Kanal URL / @handle / ID" value={input} onChange={(e)=>setInput(e.target.value)} className="h-11 pl-9" onKeyDown={(e)=>e.key==='Enter'&&run()}/></div>
          <Button onClick={run} disabled={loading||!input.trim()} className="h-11 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Wand2 className="h-4 w-4 mr-2"/>Analiz Et</>}</Button>
        </CardContent>
      </Card>
      {result && (
        <>
          <div className="flex items-center gap-3 mb-4 p-3 rounded-lg border border-border bg-card">
            <img src={result.channel.thumbnail} className="h-12 w-12 rounded-full" alt=""/>
            <div className="flex-1"><div className="text-[15px] font-semibold">{result.channel.title}</div><div className="text-[12px] text-muted-foreground">{result.channel.subscribers.toLocaleString('tr-TR')} abone · {result.channel.videoCount} video</div></div>
          </div>
          <div className="grid grid-cols-4 gap-3 mb-5">
            <StatCard icon={Users} label="Abone" value={result.metrics.subs.toLocaleString('tr-TR')} />
            <StatCard icon={Eye} label="Ortalama Görüntülenme" value={result.metrics.avgViews.toLocaleString('tr-TR')} />
            <StatCard icon={Flame} label="Etkileşim Oranı" value={`${result.metrics.engagementRate}%`} />
            <StatCard icon={Clock} label="Yükleme Sıklığı" value={`${result.metrics.uploadCadence} gün`} />
          </div>
          <Card className="border-border mb-4">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Yapay Zeka Özeti</CardTitle></CardHeader>
            <CardContent className="text-[13px]">{result.insights?.summary}</CardContent>
          </Card>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[13.5px] text-emerald-700">Güçlü Yönler</CardTitle></CardHeader><CardContent className="text-[12.5px] space-y-1">{(result.insights?.strengths||[]).map((s,i)=><div key={i} className="flex gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5"/><span>{s}</span></div>)}</CardContent></Card>
            <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[13.5px] text-rose-700">Zayıf Yönler</CardTitle></CardHeader><CardContent className="text-[12.5px] space-y-1">{(result.insights?.weaknesses||[]).map((s,i)=><div key={i} className="flex gap-1.5"><span className="text-rose-500 mt-0.5">•</span><span>{s}</span></div>)}</CardContent></Card>
            <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[13.5px]">Büyüme Önerileri</CardTitle></CardHeader><CardContent className="text-[12.5px] space-y-1">{(result.insights?.growth_recommendations||[]).map((s,i)=><div key={i} className="flex gap-1.5"><Rocket className="h-3.5 w-3.5 text-foreground shrink-0 mt-0.5"/><span>{s}</span></div>)}</CardContent></Card>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px]">En İyi 5 Video</CardTitle></CardHeader><CardContent className="space-y-1.5">{result.top.map((v,i)=><a key={i} href={`https://youtu.be/${v.id}`} target="_blank" rel="noreferrer" className="flex gap-2 p-1.5 rounded hover:bg-muted"><img src={v.thumbnail} className="h-10 w-16 rounded object-cover shrink-0" alt=""/><div className="min-w-0 flex-1"><div className="text-[12px] font-medium line-clamp-2">{v.title}</div><div className="text-[10.5px] text-muted-foreground mono">{v.views.toLocaleString('tr-TR')} görüntülenme</div></div></a>)}</CardContent></Card>
            <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px]">Zayıf Performans</CardTitle></CardHeader><CardContent className="space-y-1.5">{result.worst.map((v,i)=><a key={i} href={`https://youtu.be/${v.id}`} target="_blank" rel="noreferrer" className="flex gap-2 p-1.5 rounded hover:bg-muted"><img src={v.thumbnail} className="h-10 w-16 rounded object-cover shrink-0" alt=""/><div className="min-w-0 flex-1"><div className="text-[12px] font-medium line-clamp-2">{v.title}</div><div className="text-[10.5px] text-muted-foreground mono">{v.views.toLocaleString('tr-TR')} görüntülenme</div></div></a>)}</CardContent></Card>
          </div>
        </>
      )}
      {!result && !loading && <EmptyState title="Bir kanal gir" subtitle="Rakip veya kendi kanalını derinlemesine incele" icon={BarChart3} />}
    </div>
  );
}

/* ============= REVENUE ============= */
function RevenuePage({ channel }) {
  const [input, setInput] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (channel) setInput('@' + (channel.customUrl?.replace('@','') || channel.id));
  }, [channel]);
  async function run() {
    if (!input.trim()) return;
    setLoading(true);
    try { const d = await api('analytics/channel', { channelInput: input }); setData(d); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Gelir Panosu" subtitle="Gerçek görüntülenmelere göre tahmini AdSense geliri" icon={DollarSign} />
      <Card className="border-border mb-5"><CardContent className="p-4 flex gap-2">
        <Input placeholder="Kanal URL / @handle" value={input} onChange={(e)=>setInput(e.target.value)} className="h-11" />
        <Button onClick={run} disabled={loading} className="h-11 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:'Hesapla'}</Button>
      </CardContent></Card>
      {data && (
        <div className="grid grid-cols-3 gap-3">
          <StatCard icon={DollarSign} label="Tahmini Aylık Gelir" value={`$${data.metrics.monthlyRevenueUsd.toLocaleString('tr-TR')}`} sub={`RPM $${data.metrics.rpm}`} />
          <StatCard icon={Eye} label="Aylık Görüntülenme" value={data.metrics.monthlyViews.toLocaleString('tr-TR')} />
          <StatCard icon={Clock} label="Video Aralığı" value={`${data.metrics.uploadCadence} gün`} />
          <Card className="border-border col-span-3"><CardHeader><CardTitle className="text-[14.5px]">Yıllık Projeksiyon (kaba tahmin)</CardTitle></CardHeader><CardContent><div className="grid grid-cols-4 gap-3">
            {[1,3,6,12].map(m=>(<div key={m} className="p-3 rounded-lg border border-border bg-muted/30"><div className="text-[11px] text-muted-foreground">{m} ay sonra</div><div className="text-[19px] font-semibold mt-0.5">${(data.metrics.monthlyRevenueUsd*m).toLocaleString('tr-TR')}</div></div>))}
          </div></CardContent></Card>
        </div>
      )}
      {!data && !loading && <EmptyState title="Kanal seç" subtitle="Tahmini AdSense gelirini görmek için" icon={DollarSign} />}
    </div>
  );
}

/* ============= AUTOMATIONS (auto metadata) ============= */
function AutomationsPage() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function run() {
    if (!topic.trim()) return;
    setLoading(true);
    try { const d = await api('auto/metadata', { topic }); setResult(d); toast.success('Metadata paketi hazır'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Otomatik Metadata" subtitle="Konu ver — başlık, açıklama, etiket, bölüm, thumbnail prompt hepsi otomatik" icon={Cpu} />
      <Card className="border-border mb-5"><CardContent className="p-4 flex gap-2">
        <Input placeholder="Video konusu" value={topic} onChange={(e)=>setTopic(e.target.value)} className="h-11" onKeyDown={(e)=>e.key==='Enter'&&run()} />
        <Button onClick={run} disabled={loading||!topic.trim()} className="h-11 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:'Otomatik Üret'}</Button>
      </CardContent></Card>
      {result && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px] flex items-center justify-between">Başlık<CopyBtn text={result.title}/></CardTitle></CardHeader><CardContent className="text-[13.5px] font-medium">{result.title}</CardContent></Card>
          <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px]">Yükleme Zamanı</CardTitle></CardHeader><CardContent className="text-[13.5px]">{result.upload_time_suggestion}</CardContent></Card>
          <Card className="col-span-2 border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px] flex items-center justify-between">Açıklama<CopyBtn text={result.description}/></CardTitle></CardHeader><CardContent className="text-[12.5px] whitespace-pre-wrap">{result.description}</CardContent></Card>
          <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px]">Bölümler</CardTitle></CardHeader><CardContent className="space-y-1">{(result.chapters||[]).map((c,i)=><div key={i} className="text-[12.5px] flex gap-2"><span className="mono text-muted-foreground">{c.time}</span><span>{c.title}</span></div>)}</CardContent></Card>
          <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px]">Etiket & Hashtag</CardTitle></CardHeader><CardContent><div className="flex flex-wrap gap-1 mb-2">{(result.tags||[]).map((t,i)=><Badge key={i} variant="secondary" className="text-[11px]">{t}</Badge>)}</div><div className="flex flex-wrap gap-1">{(result.hashtags||[]).map((t,i)=><Badge key={i} variant="outline" className="text-[11px]">{t}</Badge>)}</div></CardContent></Card>
          <Card className="col-span-2 border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px] flex items-center justify-between">Thumbnail Prompt<CopyBtn text={result.thumbnail_prompt}/></CardTitle></CardHeader><CardContent className="text-[12.5px]">{result.thumbnail_prompt}</CardContent></Card>
        </div>
      )}
    </div>
  );
}

/* ============= DOWNLOADS (Cobalt.tools embed for real browser-side download) ============= */
function DownloadsPage() {
  const [url, setUrl] = useState('');
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  async function fetchInfo() {
    if (!url.trim()) return;
    setLoading(true);
    try { const d = await api('download/info', { url }); setMeta(d); toast.success('Video bilgisi getirildi'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  const cobaltUrl = url ? `https://cobalt.tools/#${encodeURIComponent(url)}` : 'https://cobalt.tools/';
  return (
    <div>
      <PageHeader title="Video İndir" subtitle="Tarayıcının içinde direkt indirme — cloud/bot koruması yok" icon={Download} actions={<Badge variant="secondary" className="bg-sky-100 text-sky-700">Cobalt · Client-side</Badge>} />
      <Card className="border-border mb-4"><CardContent className="p-4 flex gap-2">
        <div className="flex-1 relative"><Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500"/><Input value={url} onChange={(e)=>setUrl(e.target.value)} placeholder="YouTube URL yapıştır" className="pl-9 h-11" onKeyDown={(e)=>e.key==='Enter'&&fetchInfo()}/></div>
        <Button onClick={fetchInfo} disabled={loading||!url.trim()} className="h-11 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:'Bilgi Getir'}</Button>
        <a href={cobaltUrl} target="_blank" rel="noreferrer"><Button className="h-11" variant="outline"><ExternalLink className="h-4 w-4 mr-1"/>Yeni Sekmede</Button></a>
      </CardContent></Card>

      {meta && (
        <Card className="border-border mb-4"><CardContent className="p-4 flex gap-4">
          <img src={meta.thumbnail} className="h-28 w-52 rounded-lg object-cover shrink-0" alt=""/>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-semibold line-clamp-2">{meta.title}</div>
            <div className="text-[12px] text-muted-foreground mt-1">{meta.channel} · {Math.floor(meta.duration/60)}dk · {meta.views.toLocaleString('tr-TR')} görüntülenme</div>
            <div className="flex flex-wrap gap-1.5 mt-2">{meta.qualities.map(q=><Badge key={q} variant="outline" className="text-[11px]">{q}</Badge>)}</div>
            <div className="mt-2 flex gap-2">
              <a href={meta.thumbnail_urls?.maxres || meta.thumbnail} download target="_blank" rel="noreferrer"><Button size="sm" variant="outline"><Download className="h-3.5 w-3.5 mr-1"/>Thumbnail</Button></a>
              <CopyBtn text={meta.description} label="Açıklama"/>
            </div>
          </div>
        </CardContent></Card>
      )}

      <Card className="border-border overflow-hidden">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-[14.5px]">Video / Ses İndirici</CardTitle>
            <CardDescription className="text-[12px]">İndirme tarayıcında yapılır — bulut IP kısıtı yok</CardDescription>
          </div>
          <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Çalışıyor</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <iframe src={cobaltUrl} className="w-full border-0" style={{ height: 620 }} title="Video İndirici" />
        </CardContent>
      </Card>
    </div>
  );
}

/* ============= WATERMARK (geminiwatermark.io - reverse alpha blending, client-side) ============= */
function WatermarkPage() {
  const [mode, setMode] = useState('gemini'); // gemini | manual
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [preset, setPreset] = useState('auto');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('');
  const [result, setResult] = useState(null);
  function onFile(e) {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 100 * 1024 * 1024) { toast.error('En fazla 100MB'); return; }
    setFile(f); setPreview(URL.createObjectURL(f)); setResult(null);
  }
  async function process() {
    if (!file) return;
    setLoading(true);
    setPhase(preset === 'auto' ? 'Yapay zeka filigranı arıyor…' : 'FFmpeg ile filigran siliniyor…');
    try {
      const fd = new FormData();
      fd.append('file', file); fd.append('preset', preset);
      const r = await fetch('/api/upload/watermark', { method: 'POST', body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Filigran silinemedi');
      setResult(d);
      if (d.detection?.label) toast.success(`Bulundu: "${d.detection.label}" — silindi`);
      else toast.success('Filigran silindi');
    } catch (e) { toast.error(e.message); } finally { setLoading(false); setPhase(''); }
  }
  const isVideo = file && /video/i.test(file.type);
  return (
    <div>
      <PageHeader title="Filigran Sil" subtitle="Gemini/Veo için matematiksel tersine çevirme, diğerleri için AI + FFmpeg" icon={Eraser} actions={<Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Reverse Alpha Blending</Badge>} />

      <div className="flex gap-1 p-1 rounded-lg bg-muted w-fit mb-4">
        <button onClick={() => setMode('gemini')} className={`px-3 py-1.5 rounded text-[12.5px] font-medium transition ${mode==='gemini'?'bg-background shadow-sm':'text-muted-foreground'}`}>Gemini / Veo (pixel-perfect)</button>
        <button onClick={() => setMode('manual')} className={`px-3 py-1.5 rounded text-[12.5px] font-medium transition ${mode==='manual'?'bg-background shadow-sm':'text-muted-foreground'}`}>Diğer (AI + FFmpeg)</button>
      </div>

      {mode === 'gemini' && (
        <Card className="border-border overflow-hidden">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-[14.5px]">Gemini & Veo Filigran Silici</CardTitle>
              <CardDescription className="text-[12px]">Matematiksel ters çevirme · Tam tarayıcıda · Kalite kaybı yok · Video destekli</CardDescription>
            </div>
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Sceneform · WASM</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <iframe src="https://geminiwatermark.io" className="w-full border-0" style={{ height: 900 }} title="Gemini Filigran Silici" allow="clipboard-read; clipboard-write" />
          </CardContent>
          <div className="p-3 text-[11.5px] text-muted-foreground border-t border-border">Not: Google'ın kullandığı alpha blending formülü matematiksel olarak tersine çevrilir. AI tahmini değil, orijinal pixel değerleri geri getirilir. Dosyalar cihazından çıkmaz.</div>
        </Card>
      )}

      {mode === 'manual' && (
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-border"><CardContent className="p-4">
            {!preview ? (
              <label className="block cursor-pointer border-2 border-dashed border-border rounded-xl p-14 text-center hover:bg-muted/30 transition">
                <input type="file" accept="video/*,image/*" onChange={onFile} className="hidden"/>
                <div className="h-14 w-14 mx-auto rounded-xl bg-muted flex items-center justify-center mb-2"><Plus className="h-6 w-6 text-muted-foreground"/></div>
                <div className="text-[14px] font-medium">Video veya görsel yükle</div>
                <div className="text-[12px] text-muted-foreground mt-0.5">Runway, Pika, Kling, Luma, Hailuo…</div>
              </label>
            ) : (
              <div>
                {isVideo ? <video src={preview} controls className="w-full max-h-80 rounded-lg border border-border" /> : <img src={preview} alt="" className="w-full max-h-80 object-contain rounded-lg border border-border"/>}
                <div className="mt-3 space-y-2">
                  <Select value={preset} onValueChange={setPreset}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">🤖 Otomatik (AI ile bul)</SelectItem>
                      <SelectItem value="bottom_right">Sağ alt köşe</SelectItem>
                      <SelectItem value="bottom_left">Sol alt köşe</SelectItem>
                      <SelectItem value="top_right">Sağ üst köşe</SelectItem>
                      <SelectItem value="top_left">Sol üst köşe</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex gap-2">
                    <Button onClick={process} disabled={loading} className="bg-foreground text-background hover:bg-foreground/90">
                      {loading ? <Loader2 className="h-4 w-4 mr-1 animate-spin"/> : <Wand2 className="h-4 w-4 mr-1"/>}
                      {loading ? 'İşleniyor…' : 'Filigranı Sil'}
                    </Button>
                    <Button variant="outline" onClick={()=>{setFile(null);setPreview(null);setResult(null);}}>Değiştir</Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent></Card>
          <Card className="border-border">
            <CardHeader><CardTitle className="text-[14.5px]">Sonuç</CardTitle></CardHeader>
            <CardContent>
              {!result && !loading && <EmptyState title="Filigransız versiyon burada gözükecek" subtitle="Bu mod Runway/Pika/Kling gibi filigranları için önerilir" icon={Eraser} />}
              {loading && (
                <div className="p-4 rounded-lg border border-border bg-muted/40">
                  <div className="flex items-center gap-2 text-[13px]"><Loader2 className="h-4 w-4 animate-spin"/>{phase}</div>
                  <div className="mt-2 h-1 rounded-full overflow-hidden bg-muted"><div className="h-full bg-foreground shimmer" style={{width:'70%'}}/></div>
                </div>
              )}
              {result && (
                <div className="space-y-3">
                  {result.is_image ? <img src={result.file_url} alt="" className="w-full max-h-72 object-contain rounded-lg border border-border" /> : <video src={result.file_url} controls className="w-full max-h-72 rounded-lg border border-border" />}
                  <div className="text-[11.5px] text-muted-foreground">
                    <div>Boyut: {result.size_mb} MB · {result.width}×{result.height}</div>
                    {result.detection?.label && <div>AI tespit: <span className="text-foreground font-medium">"{result.detection.label}"</span> · %{Math.round((result.detection.confidence||0)*100)} güven</div>}
                  </div>
                  <a href={result.file_url} download><Button className="w-full bg-foreground text-background hover:bg-foreground/90"><Download className="h-4 w-4 mr-2"/>İndir</Button></a>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ============= ENHANCER (Real-ESRGAN via Replicate) ============= */
function EnhancerPage() {
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [scale, setScale] = useState('4');
  const [faceEnhance, setFaceEnhance] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  function onFile(e) { const f = e.target.files?.[0]; if (!f) return; setFile(f); setPreview(URL.createObjectURL(f)); setResult(null); }
  async function enhance() {
    setLoading(true);
    try {
      let body = { scale: Number(scale), face_enhance: faceEnhance };
      if (imageUrl) body.image_url = imageUrl;
      else if (file) {
        const b64 = await new Promise((r) => { const fr = new FileReader(); fr.onload=()=>r(fr.result.split(',')[1]); fr.readAsDataURL(file); });
        body.image_base64 = b64;
      } else { toast.error('URL veya dosya gerekli'); setLoading(false); return; }
      const d = await api('enhancer/upscale', body);
      setResult(d); toast.success('Büyütme tamam');
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }
  const out = result && (Array.isArray(result.output) ? result.output[0] : result.output);
  return (
    <div>
      <PageHeader title="Video/Görsel Büyütücü" subtitle="Real-ESRGAN ile 4× çözünürlük artırma + yüz iyileştirme" icon={Rocket} actions={<Badge variant="secondary" className="bg-purple-100 text-purple-700">Real-ESRGAN</Badge>} />
      <Card className="border-border mb-4"><CardContent className="p-4 space-y-2">
        <Input placeholder="Görsel URL yapıştır (veya aşağıdan dosya yükle)" value={imageUrl} onChange={(e)=>setImageUrl(e.target.value)} className="h-11" />
        <div className="flex items-center gap-2 text-[12px] text-muted-foreground"><span>veya</span><div className="flex-1 h-px bg-border"/></div>
        <label className="block cursor-pointer border border-dashed border-border rounded-lg p-6 text-center hover:bg-muted/30">
          <input type="file" accept="image/*" onChange={onFile} className="hidden"/>
          {preview ? <img src={preview} alt="" className="max-h-40 mx-auto rounded"/> : <div className="text-[13px] text-muted-foreground"><Plus className="h-4 w-4 inline mr-1"/>Görsel seç</div>}
        </label>
        <div className="grid grid-cols-3 gap-2">
          <Select value={scale} onValueChange={setScale}>
            <SelectTrigger className="h-10"><SelectValue/></SelectTrigger>
            <SelectContent><SelectItem value="2">2× büyüt</SelectItem><SelectItem value="4">4× büyüt</SelectItem></SelectContent>
          </Select>
          <label className="h-10 px-3 rounded-md border border-border flex items-center gap-2 text-[13px] cursor-pointer hover:bg-muted/30">
            <input type="checkbox" checked={faceEnhance} onChange={(e)=>setFaceEnhance(e.target.checked)}/> Yüz iyileştir
          </label>
          <Button onClick={enhance} disabled={loading} className="h-10 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Wand2 className="h-4 w-4 mr-2"/>Büyüt</>}</Button>
        </div>
        <div className="text-[11px] text-muted-foreground pt-1">Not: Replicate API token gerekli. Yoksa Ayarlar &gt; API Anahtarları'ndan ekleyin.</div>
      </CardContent></Card>
      {out && (
        <Card className="border-border"><CardContent className="p-4">
          <div className="text-[13px] font-medium mb-2">Sonuç ({result.scale}×)</div>
          <img src={out} alt="" className="w-full max-h-[500px] object-contain rounded-lg border border-border" />
          <div className="mt-2 flex gap-2">
            <a href={out} download target="_blank" rel="noreferrer"><Button size="sm"><Download className="h-3.5 w-3.5 mr-1"/>İndir</Button></a>
            <CopyBtn text={out} label="URL Kopyala"/>
          </div>
        </CardContent></Card>
      )}
      {!out && !loading && <EmptyState title="Görsel yükle veya URL yapıştır" subtitle="2× veya 4× büyüt, yüz iyileştirme opsiyonel" icon={Rocket} />}
    </div>
  );
}

/* ============= DEEP ANALYTICS (YouTube Studio'nun göstermediği) ============= */
function DeepAnalyticsPage({ channel }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('');
  const [data, setData] = useState(null);
  useEffect(() => { if (channel && !input) setInput('@' + (channel.customUrl?.replace('@','') || channel.id)); }, [channel]);
  async function run() {
    if (!input.trim()) return;
    setLoading(true);
    const phases = ['Son 50 video çekiliyor…', 'Başlık desenleri analiz ediliyor…', 'Yükleme zamanlaması hesaplanıyor…', 'AI derin içgörüler üretiyor…'];
    let p = 0; setPhase(phases[0]);
    const t = setInterval(() => { p = Math.min(p+1, phases.length-1); setPhase(phases[p]); }, 6000);
    try { const d = await api('analytics/deep', { channelInput: input }); setData(d); toast.success('Derin analiz tamam'); }
    catch(e) { toast.error(e.message); } finally { clearInterval(t); setLoading(false); setPhase(''); }
  }
  const maxDay = data ? Math.max(...data.uploadByDay.map(d=>d.avg_views), 1) : 1;
  return (
    <div>
      <PageHeader title="Derin Analiz" subtitle="YouTube Studio'nun sana asla göstermediği metrikler ve içgörüler" icon={Cpu} actions={<Badge variant="secondary" className="bg-primary/10 text-primary">YENİ</Badge>} />
      <Card className="border-border mb-4"><CardContent className="p-4 flex gap-2">
        <div className="flex-1 relative"><Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500"/><Input value={input} onChange={(e)=>setInput(e.target.value)} placeholder="Kanal URL / @handle / ID" className="h-11 pl-9" onKeyDown={(e)=>e.key==='Enter'&&run()}/></div>
        <Button onClick={run} disabled={loading||!input.trim()} className="h-11 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Wand2 className="h-4 w-4 mr-2"/>Analiz Et</>}</Button>
      </CardContent></Card>
      {loading && (
        <div className="p-4 rounded-lg border border-border bg-muted/40 mb-4">
          <div className="flex items-center gap-2 text-[13px]"><Loader2 className="h-4 w-4 animate-spin"/>{phase}</div>
          <div className="mt-2 h-1 rounded-full overflow-hidden bg-muted"><div className="h-full bg-foreground shimmer" style={{width:'70%'}}/></div>
        </div>
      )}
      {data && (
        <div className="space-y-4">
          {/* Header stats */}
          <Card className="border-border"><CardContent className="p-4 flex items-center gap-3">
            <img src={data.channel.thumbnail} className="h-12 w-12 rounded-full" alt=""/>
            <div className="flex-1"><div className="text-[15px] font-semibold">{data.channel.title}</div><div className="text-[12px] text-muted-foreground">{data.channel.subscribers.toLocaleString('tr-TR')} abone · {data.metrics.totalVideos} son video analiz edildi</div></div>
          </CardContent></Card>

          {/* Hidden insights hero */}
          <Card className="border-border bg-gradient-to-br from-muted/40 to-transparent">
            <CardHeader className="pb-2"><CardTitle className="text-[15px] flex items-center gap-2"><Flame className="h-4 w-4 text-amber-500"/>YouTube Studio Bunları Göstermiyor</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {(data.insights?.hidden_insights || []).map((s,i)=>(
                <div key={i} className="flex items-start gap-2 text-[13px] p-2.5 rounded-lg bg-background border border-border">
                  <div className="h-5 w-5 rounded bg-foreground text-background text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i+1}</div>
                  <span>{s}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-3">
            <StatCard icon={Eye} label="Ortalama Görüntülenme" value={data.metrics.avgViews.toLocaleString('tr-TR')} sub={`Medyan ${data.metrics.medianViews.toLocaleString('tr-TR')}`}/>
            <StatCard icon={Flame} label="Etkileşim Oranı" value={`${data.metrics.engagement}%`} sub={`${data.metrics.avgLikes} beğeni · ${data.metrics.avgComments} yorum ort`}/>
            <StatCard icon={Clock} label="Yükleme Aralığı" value={`${data.metrics.avgGap} gün`} sub="Video arası ortalama"/>
          </div>

          {/* Winning formula */}
          <Card className="border-border">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Kazanan Başlık Formülü</CardTitle></CardHeader>
            <CardContent>
              <div className="text-[14px] p-3 rounded-lg bg-muted/50 border border-border font-medium">{data.insights?.title_formula_that_works}</div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {Object.entries(data.patterns).map(([k,v]) => (
                  <div key={k} className="p-2 rounded-lg border border-border">
                    <div className="text-[10.5px] uppercase text-muted-foreground">{{question:'Soru',number:'Sayı',listicle:'Liste',howto:'Nasıl',negative:'Negatif',emoji:'Emoji',allCaps:'BÜYÜK',brackets:'Parantez'}[k]||k}</div>
                    <div className="text-[16px] font-semibold mt-0.5">{v}<span className="text-[11px] text-muted-foreground mono">/{data.metrics.totalVideos}</span></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upload day chart */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Yükleme Gününe Göre Performans</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {data.uploadByDay.map((d,i)=>(
                    <div key={i} className="flex items-center gap-2 text-[12px]">
                      <span className="w-8 text-muted-foreground">{d.day}</span>
                      <div className="flex-1 h-5 rounded bg-muted overflow-hidden relative">
                        <div className="h-full bg-foreground" style={{width:`${d.avg_views/maxDay*100}%`}}/>
                      </div>
                      <span className="mono text-[11px] w-24 text-right">{d.avg_views.toLocaleString('tr-TR')}</span>
                      <span className="mono text-[10.5px] text-muted-foreground w-8">×{d.count}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[11.5px] text-muted-foreground mt-3">Önerilen: <span className="text-foreground font-medium">{data.insights?.optimal_upload_day}, {data.insights?.optimal_upload_hour_tr}:00 TR</span></div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Video Uzunluğu vs Görüntülenme</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {data.durationAnalysis.map((d,i)=>{ const max = Math.max(...data.durationAnalysis.map(x=>x.avg_views),1); return (
                    <div key={i} className="flex items-center gap-2 text-[12px]">
                      <span className="w-24 text-muted-foreground">{d.bucket}</span>
                      <div className="flex-1 h-5 rounded bg-muted overflow-hidden"><div className="h-full bg-foreground" style={{width:`${d.avg_views/max*100}%`}}/></div>
                      <span className="mono text-[11px] w-24 text-right">{d.avg_views.toLocaleString('tr-TR')}</span>
                    </div>
                  );})}
                </div>
                <div className="text-[11.5px] text-muted-foreground mt-3">Önerilen süre: <span className="text-foreground font-medium">~{Math.floor((data.insights?.optimal_length_seconds||0)/60)}dk {(data.insights?.optimal_length_seconds||0)%60}sn</span></div>
              </CardContent>
            </Card>
          </div>

          {/* Outliers / Underperformers */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px] text-emerald-700">Patlayan Videolar</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {data.outliers.map((v,i)=>(
                  <a key={i} href={`https://youtu.be/${v.id}`} target="_blank" rel="noreferrer" className="flex gap-2 p-1.5 rounded hover:bg-muted">
                    <img src={v.thumbnail} className="h-10 w-16 rounded object-cover shrink-0" alt=""/>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-medium line-clamp-2">{v.title}</div>
                      <div className="text-[10.5px] text-muted-foreground mono">{v.views.toLocaleString('tr-TR')} · <span className="text-emerald-600 font-semibold">×{v.multiplier} ort</span></div>
                    </div>
                  </a>
                ))}
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px] text-rose-700">Zayıf Performans</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {data.underperformers.map((v,i)=>(
                  <a key={i} href={`https://youtu.be/${v.id}`} target="_blank" rel="noreferrer" className="flex gap-2 p-1.5 rounded hover:bg-muted">
                    <img src={v.thumbnail} className="h-10 w-16 rounded object-cover shrink-0" alt=""/>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-medium line-clamp-2">{v.title}</div>
                      <div className="text-[10.5px] text-muted-foreground mono">{v.views.toLocaleString('tr-TR')}</div>
                    </div>
                  </a>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Content gaps + next video prediction */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Kaçırılan Konular</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {(data.insights?.content_gaps||[]).map((c,i)=><div key={i} className="flex items-start gap-2 text-[12.5px]"><Star className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0"/><span>{c}</span></div>)}
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Bir Sonraki Video Önerisi</CardTitle></CardHeader>
              <CardContent>
                <div className="text-[14px] p-3 rounded-lg bg-primary/5 border border-primary/20 font-medium">{data.insights?.next_video_prediction}</div>
                <CopyBtn text={data.insights?.next_video_prediction} label="Kopyala"/>
              </CardContent>
            </Card>
          </div>

          {/* Risks + playbook */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px] text-rose-700">Risk Sinyalleri</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {(data.insights?.risk_signals||[]).map((c,i)=><div key={i} className="text-[12.5px] p-2 rounded bg-rose-50 border border-rose-100">⚠️ {c}</div>)}
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Öne Geçme Planı</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {(data.insights?.outperform_playbook||[]).map((c,i)=><div key={i} className="flex items-start gap-2 text-[12.5px]"><Rocket className="h-3.5 w-3.5 text-foreground mt-0.5 shrink-0"/><span>{c}</span></div>)}
              </CardContent>
            </Card>
          </div>

          {/* Keywords / Tags */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Başlıklardaki En Sık Kelimeler</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {data.topKeywords.map((k,i)=><Badge key={i} variant="secondary" className="text-[11px]">{k.keyword} <span className="ml-1 opacity-60">×{k.count}</span></Badge>)}
              </CardContent>
            </Card>
            <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14.5px]">En Çok Kullanılan Etiketler</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {data.topTags.length ? data.topTags.map((k,i)=><Badge key={i} variant="outline" className="text-[11px]">{k.tag} <span className="ml-1 opacity-60">×{k.count}</span></Badge>) : <div className="text-[12px] text-muted-foreground">Etiket bulunamadı</div>}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
      {!data && !loading && <EmptyState title="Bir kanal seç" subtitle="Kendi kanalın veya rakip için derin analiz" icon={Cpu} />}
    </div>
  );
}

/* ============= FAVORITES ============= */
function FavoritesPage({ favorites, refreshFavorites }) {
  const [selected, setSelected] = useState(null);
  return (
    <div>
      <PageHeader title="Kayıtlı Fikirler" subtitle="Yıldızladığın tüm fikirler" icon={Star} />
      {favorites.length === 0 ? <EmptyState title="Henüz favori yok" subtitle="Fikir üretirken yıldıza tıkla" icon={Star} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {favorites.map((f,i) => (
            <Card key={i} className="border-border card-hover">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <button onClick={()=>setSelected(f.idea)} className="text-left text-[13.5px] font-semibold leading-snug line-clamp-2 flex-1 hover:underline">{f.idea?.title}</button>
                  <button onClick={async()=>{await apiDelete('favorites', f.id);refreshFavorites();toast.success('Silindi');}} className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center"><Trash2 className="h-3.5 w-3.5 text-muted-foreground"/></button>
                </div>
                <div className="text-[11.5px] text-muted-foreground line-clamp-2 mb-2">{f.idea?.hook}</div>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span>{f.channelTitle}</span>
                  <span>·</span>
                  <span>{new Date(f.createdAt).toLocaleDateString('tr-TR')}</span>
                  <div className="ml-auto h-7 w-7 rounded-lg bg-foreground text-background text-[11px] font-bold flex items-center justify-center">{f.idea?.scores?.overall}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={!!selected} onOpenChange={(o)=>!o&&setSelected(null)}>
        <DialogContent className="max-w-3xl border-border">{selected && <IdeaDetail idea={selected} isFav={true} onFav={()=>{}}/>}</DialogContent>
      </Dialog>
    </div>
  );
}

/* ============= PROMPTS ============= */
function PromptsPage() {
  const [items, setItems] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Genel');
  const [q, setQ] = useState('');
  async function load() { const d = await fetch('/api/prompts').then(r=>r.json()); setItems(d.items||[]); }
  useEffect(() => { load(); }, []);
  async function save() {
    if (!title.trim() || !content.trim()) return toast.error('Başlık ve içerik gerekli');
    try { await api('prompts', { title, body: content, category }); setTitle('');setContent('');setShowAdd(false);load();toast.success('Kaydedildi'); }
    catch(e) { toast.error(e.message); }
  }
  const filtered = items.filter(p => !q || p.title.toLowerCase().includes(q.toLowerCase()) || p.body.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHeader title="Prompt Kütüphanesi" subtitle="En iyi promptlarını kaydet, kategorize et, ara" icon={Bookmark} actions={<Button onClick={()=>setShowAdd(true)} className="bg-foreground text-background hover:bg-foreground/90"><Plus className="h-4 w-4 mr-1"/>Yeni</Button>} />
      <div className="mb-4 relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/><Input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Prompt ara" className="pl-9 h-10 max-w-md"/></div>
      {filtered.length === 0 ? <EmptyState title="Henüz prompt yok" subtitle="'Yeni' ile ilk promptunu ekle" icon={Bookmark} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((p,i) => (
            <Card key={i} className="border-border card-hover">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div><div className="text-[13.5px] font-semibold">{p.title}</div><Badge variant="secondary" className="text-[10px] mt-1">{p.category}</Badge></div>
                  <div className="flex items-center gap-1">
                    <CopyBtn text={p.body} label=""/>
                    <button onClick={async()=>{await apiDelete('prompts',p.id);load();toast.success('Silindi');}} className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center"><Trash2 className="h-3.5 w-3.5 text-muted-foreground"/></button>
                  </div>
                </div>
                <div className="text-[12px] text-muted-foreground line-clamp-3 whitespace-pre-wrap">{p.body}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="border-border">
          <h3 className="text-[16px] font-semibold mb-3">Yeni Prompt</h3>
          <div className="space-y-2">
            <Input placeholder="Başlık" value={title} onChange={(e)=>setTitle(e.target.value)}/>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue/></SelectTrigger>
              <SelectContent>{['Genel','Video','Thumbnail','SEO','Senaryo','Fikir','Chat'].map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
            <Textarea placeholder="Prompt içeriği…" value={content} onChange={(e)=>setContent(e.target.value)} className="min-h-32"/>
            <Button onClick={save} className="w-full bg-foreground text-background hover:bg-foreground/90">Kaydet</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ============= ASSETS (notes) ============= */
function AssetsPage() {
  const [items, setItems] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [kind, setKind] = useState('note');
  async function load() { const d = await fetch('/api/assets').then(r=>r.json()); setItems(d.items||[]); }
  useEffect(() => { load(); }, []);
  async function save() {
    if (!title.trim()) return toast.error('Başlık gerekli');
    try { await api('assets', { title, content, kind }); setTitle('');setContent('');setShowAdd(false);load();toast.success('Kaydedildi'); }
    catch(e) { toast.error(e.message); }
  }
  return (
    <div>
      <PageHeader title="Notlar & Varlıklar" subtitle="Fikirlerin, linkler, dosya bağlantıları — hepsi tek yerde" icon={FolderOpen} actions={<Button onClick={()=>setShowAdd(true)} className="bg-foreground text-background hover:bg-foreground/90"><Plus className="h-4 w-4 mr-1"/>Yeni</Button>} />
      {items.length === 0 ? <EmptyState title="Henüz varlık yok" subtitle="Notlar, link, fikir kaydet" icon={FolderOpen} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {items.map((p,i) => (
            <Card key={i} className="border-border card-hover">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-semibold truncate">{p.title}</div>
                    <Badge variant="secondary" className="text-[10px] mt-1">{p.kind}</Badge>
                  </div>
                  <button onClick={async()=>{await apiDelete('assets',p.id);load();toast.success('Silindi');}} className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center"><Trash2 className="h-3.5 w-3.5 text-muted-foreground"/></button>
                </div>
                {p.content && <div className="text-[12px] text-muted-foreground line-clamp-4 whitespace-pre-wrap">{p.content}</div>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="border-border">
          <h3 className="text-[16px] font-semibold mb-3">Yeni Varlık</h3>
          <div className="space-y-2">
            <Input placeholder="Başlık" value={title} onChange={(e)=>setTitle(e.target.value)}/>
            <Select value={kind} onValueChange={setKind}>
              <SelectTrigger><SelectValue/></SelectTrigger>
              <SelectContent>{['note','link','file','idea'].map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
            <Textarea placeholder="İçerik / URL / not…" value={content} onChange={(e)=>setContent(e.target.value)} className="min-h-32"/>
            <Button onClick={save} className="w-full bg-foreground text-background hover:bg-foreground/90">Kaydet</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ============= CALENDAR ============= */
function CalendarPage() {
  const [items, setItems] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [note, setNote] = useState('');
  async function load() { const d = await fetch('/api/calendar').then(r=>r.json()); setItems(d.items||[]); }
  useEffect(() => { load(); }, []);
  async function save() {
    if (!title.trim() || !date) return toast.error('Başlık ve tarih gerekli');
    try { await api('calendar', { title, date, note }); setTitle('');setNote('');setShowAdd(false);load();toast.success('Eklendi'); }
    catch(e) { toast.error(e.message); }
  }
  // group by month
  const grouped = items.reduce((acc, i) => { const k = i.date.slice(0,7); (acc[k]=acc[k]||[]).push(i); return acc; }, {});
  return (
    <div>
      <PageHeader title="Fikir Takvimi" subtitle="Yükleme planını haftalık / aylık yönet" icon={Calendar} actions={<Button onClick={()=>setShowAdd(true)} className="bg-foreground text-background hover:bg-foreground/90"><Plus className="h-4 w-4 mr-1"/>Yeni</Button>} />
      {items.length === 0 ? <EmptyState title="Henüz plan yok" subtitle="İlk yükleme fikrini ekle" icon={Calendar} /> : (
        <div className="space-y-6">
          {Object.entries(grouped).sort(([a],[b])=>a.localeCompare(b)).map(([month, list]) => (
            <div key={month}>
              <div className="text-[13px] font-semibold mb-2 uppercase tracking-wider text-muted-foreground">{new Date(month+'-01').toLocaleDateString('tr-TR',{month:'long',year:'numeric'})}</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {list.sort((a,b)=>a.date.localeCompare(b.date)).map((it,i)=>(
                  <div key={i} className="p-3 rounded-lg border border-border bg-card">
                    <div className="flex items-start justify-between gap-2">
                      <div><div className="text-[11px] text-muted-foreground mono">{new Date(it.date).toLocaleDateString('tr-TR',{weekday:'short',day:'numeric',month:'short'})}</div><div className="text-[13.5px] font-semibold mt-0.5">{it.title}</div></div>
                      <button onClick={async()=>{await apiDelete('calendar',it.id);load();}} className="h-6 w-6 rounded hover:bg-muted flex items-center justify-center"><Trash2 className="h-3 w-3 text-muted-foreground"/></button>
                    </div>
                    {it.note && <div className="text-[11.5px] text-muted-foreground mt-1">{it.note}</div>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="border-border">
          <h3 className="text-[16px] font-semibold mb-3">Yeni Yükleme</h3>
          <div className="space-y-2">
            <Input placeholder="Video başlığı" value={title} onChange={(e)=>setTitle(e.target.value)}/>
            <Input type="date" value={date} onChange={(e)=>setDate(e.target.value)}/>
            <Textarea placeholder="Not (opsiyonel)" value={note} onChange={(e)=>setNote(e.target.value)}/>
            <Button onClick={save} className="w-full bg-foreground text-background hover:bg-foreground/90">Kaydet</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ============= HISTORY ============= */
function HistoryPage() {
  const [items, setItems] = useState([]);
  useEffect(() => { fetch('/api/history').then(r=>r.json()).then(d=>setItems(d.items||[])); }, []);
  return (
    <div>
      <PageHeader title="Geçmiş" subtitle="Tüm AI üretimlerin" icon={History} />
      {items.length === 0 ? <EmptyState title="Henüz üretim yok" subtitle="İçerik Stratejisti, Shorts veya SEO ile başla" icon={History} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {items.map((h,i) => (
            <Card key={i} className="border-border card-hover">
              <CardContent className="p-4">
                <div className="flex items-center gap-2.5 mb-2">
                  {h.channelThumbnail && <img src={h.channelThumbnail} className="h-8 w-8 rounded-full" alt=""/>}
                  {h.video?.thumbnail && <img src={h.video.thumbnail} className="h-8 w-14 rounded object-cover" alt=""/>}
                  {!h.channelThumbnail && !h.video?.thumbnail && <div className="h-8 w-8 rounded bg-muted flex items-center justify-center"><Sparkles className="h-3.5 w-3.5 text-muted-foreground"/></div>}
                  <div className="flex-1 min-w-0"><div className="text-[13px] font-medium truncate">{h.channelTitle || h.video?.title || h.topic || h.kind}</div><div className="text-[11px] text-muted-foreground">{new Date(h.createdAt).toLocaleString('tr-TR')}</div></div>
                  <Badge variant="secondary" className="text-[10px]">{kindLabel(h.kind)}</Badge>
                </div>
                {h.kind === 'strategist' && <div className="text-[11.5px] text-muted-foreground">{h.count} fikir · Odak: {h.focus||'yok'}</div>}
                {h.kind === 'shorts' && <div className="text-[11.5px] text-muted-foreground">{h.result?.shorts?.length||0} shorts fırsatı</div>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============= API KEYS ============= */
function ApiKeysPage() {
  const services = [
    { name: 'Emergent Universal Key', key: 'sk-emergent-•••••••••', status: 'bağlı' },
    { name: 'YouTube Data API v3', key: 'AIza•••••••••', status: 'bağlı' },
    { name: 'Gemini API (video analiz)', key: 'AQ.•••••••••', status: 'bağlı' },
    { name: 'OpenAI', key: '', status: 'hazır' },
    { name: 'Claude', key: '', status: 'hazır' },
    { name: 'YouTube Analytics API', key: '', status: 'hazır' },
    { name: 'Supabase', key: '', status: 'hazır' },
    { name: 'Replicate', key: '', status: 'hazır' },
    { name: 'Fal.ai', key: '', status: 'hazır' },
    { name: 'Cloudinary', key: '', status: 'hazır' },
    { name: 'AWS S3', key: '', status: 'hazır' },
    { name: 'Cloudflare R2', key: '', status: 'hazır' },
    { name: 'FFmpeg Path', key: '/usr/bin/ffmpeg', status: 'bağlı' },
  ];
  return (
    <div>
      <PageHeader title="API Anahtarları" subtitle="Şifreli depolanır, sadece sunucuda kullanılır" icon={KeyRound} />
      <div className="grid grid-cols-2 gap-3">
        {services.map(s => (
          <Card key={s.name} className="border-border">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${s.status === 'bağlı' ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}><KeyRound className="h-4 w-4"/></div>
              <div className="flex-1 min-w-0"><div className="text-[13.5px] font-medium">{s.name}</div><div className="text-[11.5px] mono text-muted-foreground truncate">{s.key || 'Yapılandırılmadı'}</div></div>
              <Badge variant={s.status === 'bağlı' ? 'default' : 'secondary'} className={s.status === 'bağlı' ? 'bg-emerald-100 text-emerald-700 border-0' : ''}>{s.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ============= SETTINGS ============= */
function SettingsPage({ channel, refreshChannel }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  async function save() {
    if (!input.trim()) return;
    setLoading(true);
    try { await api('settings/channel', { channelInput: input }); refreshChannel(); toast.success('Kanal güncellendi'); setInput(''); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Ayarlar" subtitle="Kanal, tercihler, hesap" icon={Settings} />
      <Card className="border-border mb-4">
        <CardHeader><CardTitle className="text-[15px]">Bağlı Kanal</CardTitle><CardDescription>Kişisel öneriler ve gerçek istatistikler için</CardDescription></CardHeader>
        <CardContent>
          {channel && (
            <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30 mb-3">
              <img src={channel.thumbnail} className="h-11 w-11 rounded-full" alt=""/>
              <div className="flex-1"><div className="text-[14px] font-semibold">{channel.title}</div><div className="text-[12px] text-muted-foreground">{channel.subscribers.toLocaleString('tr-TR')} abone · {channel.videoCount} video</div></div>
              <a href={`https://youtube.com/channel/${channel.id}`} target="_blank" rel="noreferrer"><Button variant="outline" size="sm"><ExternalLink className="h-3.5 w-3.5"/></Button></a>
            </div>
          )}
          <div className="flex gap-2 max-w-lg">
            <Input placeholder="youtube.com/@... veya @handle" value={input} onChange={(e)=>setInput(e.target.value)} onKeyDown={(e)=>e.key==='Enter'&&save()} className="h-10"/>
            <Button onClick={save} disabled={loading || !input.trim()} className="h-10 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:'Bağla'}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ============================================================
   ==================== INSTAGRAM PAGES ========================
   ============================================================ */

function IgHomePage({ setActive }) {
  const [stats, setStats] = useState({ clients: 0, activeClients: 0, monthlyRevenue: 0, generations: 0 });
  const [clients, setClients] = useState([]);
  useEffect(() => {
    fetch('/api/instagram/dashboard/stats').then(r=>r.json()).then(setStats).catch(()=>{});
    fetch('/api/instagram/clients').then(r=>r.json()).then(d => setClients((d.items||[]).slice(0,5))).catch(()=>{});
  }, []);
  const quickTools = [
    { key: 'ig_reels', label: 'Reels Fikir', icon: Scissors, color: 'from-fuchsia-500 to-pink-600' },
    { key: 'ig_caption', label: 'Caption Yaz', icon: PenTool, color: 'from-pink-500 to-orange-500' },
    { key: 'ig_carousel', label: 'Carousel', icon: GalleryHorizontal, color: 'from-purple-500 to-fuchsia-600' },
    { key: 'ig_hashtags', label: 'Hashtag', icon: Hash, color: 'from-blue-500 to-indigo-600' },
    { key: 'ig_clients', label: 'Müşteriler', icon: Briefcase, color: 'from-emerald-500 to-teal-600' },
    { key: 'ig_report', label: 'Aylık Rapor', icon: FileText, color: 'from-amber-500 to-orange-600' },
  ];
  return (
    <div>
      <div className="mb-6 rounded-2xl overflow-hidden border border-border relative" style={{background:'linear-gradient(135deg,#833ab4 0%,#fd1d1d 50%,#fcb045 100%)'}}>
        <div className="px-8 py-7 text-white">
          <div className="flex items-center gap-2.5 mb-1.5">
            <Instagram className="h-6 w-6" />
            <span className="text-[13px] font-semibold tracking-wide uppercase opacity-90">Instagram Ajans Modu</span>
          </div>
          <h1 className="text-[32px] font-bold tracking-tight">Ajansını AI ile Yönet</h1>
          <p className="text-[14px] opacity-95 mt-1 max-w-xl">Müşteri portföyünü büyüt, viral içerik üret, otomatik rapor yaz. Hepsi tek yerde.</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        <StatCard icon={Briefcase} label="Toplam Müşteri" value={stats.clients} sub={`${stats.activeClients} aktif`} />
        <StatCard icon={DollarSign} label="Aylık MRR" value={`₺${(stats.monthlyRevenue||0).toLocaleString('tr-TR')}`} sub="tekrarlayan gelir" />
        <StatCard icon={Sparkles} label="AI Üretim" value={stats.generations} sub="toplam" />
        <StatCard icon={TrendingUp} label="Bu Ay" value={new Date().toLocaleDateString('tr-TR',{month:'long'})} sub={new Date().getFullYear()} />
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[16px] font-semibold">Hızlı Araçlar</div>
            <div className="text-[12px] text-muted-foreground">Sık kullandığın Instagram tool'ları</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {quickTools.map((t, ti) => {
            const I = t.icon;
            return (
              <motion.button
                key={t.key}
                onClick={()=>setActive(t.key)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: ti * 0.04, ease: 'easeOut' }}
                whileHover={{ y: -3, transition: { duration: 0.15 } }}
                whileTap={{ scale: 0.98 }}
                className="group relative rounded-xl border border-border bg-card p-5 text-left hover:shadow-lg hover:border-foreground/20 transition-all overflow-hidden"
              >
                <div className={`inline-flex h-10 w-10 rounded-lg bg-gradient-to-br ${t.color} items-center justify-center text-white mb-3 group-hover:scale-105 transition-transform`}>
                  <I className="h-5 w-5" />
                </div>
                <div className="text-[14px] font-semibold">{t.label}</div>
                <div className="text-[11.5px] text-muted-foreground mt-0.5 group-hover:translate-x-0.5 transition-transform">Aç →</div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card className="border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-[15px]">Son Müşteriler</CardTitle>
                <CardDescription>CRM'deki en yeni kayıtlar</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={()=>setActive('ig_clients')}>Tümü <ChevronRight className="h-3.5 w-3.5 ml-1"/></Button>
            </div>
          </CardHeader>
          <CardContent>
            {clients.length === 0 ? (
              <EmptyState title="Henüz müşteri yok" subtitle="Müşteriler sayfasından ekleyebilirsin" icon={Briefcase} />
            ) : (
              <div className="space-y-2">
                {clients.map(c => (
                  <div key={c.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border">
                    <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-fuchsia-500 to-orange-500 text-white flex items-center justify-center font-semibold text-[13px]">{(c.name||'?')[0]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold truncate">{c.name}</div>
                      <div className="text-[11px] text-muted-foreground">@{c.handle || '—'} · {c.niche || 'niş belirtilmemiş'}</div>
                    </div>
                    <div className="text-[13px] font-semibold">₺{Number(c.monthlyFee||0).toLocaleString('tr-TR')}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-[15px]">İpuçları</CardTitle>
            <CardDescription>Ajans workflow'unu hızlandır</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-[13px]">
            <div className="flex gap-3 p-2.5 rounded-lg bg-muted/40"><Sparkles className="h-4 w-4 text-fuchsia-600 shrink-0 mt-0.5"/><div><div className="font-semibold">Toplu üretim</div><div className="text-muted-foreground text-[12px]">Reels Fikir'de 20+ konsept al, en iyilerini favorilere ekle</div></div></div>
            <div className="flex gap-3 p-2.5 rounded-lg bg-muted/40"><Target className="h-4 w-4 text-pink-600 shrink-0 mt-0.5"/><div><div className="font-semibold">Rakip radarı</div><div className="text-muted-foreground text-[12px]">Her müşteri için haftada 1 rakip analizi yap</div></div></div>
            <div className="flex gap-3 p-2.5 rounded-lg bg-muted/40"><FileText className="h-4 w-4 text-orange-600 shrink-0 mt-0.5"/><div><div className="font-semibold">Otomatik rapor</div><div className="text-muted-foreground text-[12px]">Ay sonu tek tıkla müşteriye özel rapor</div></div></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function IgDiscoverPage() {
  const CATEGORIES = [
    { key: 'food', label: 'Yemek', emoji: '🍔', color: 'from-orange-500 to-red-500' },
    { key: 'fashion', label: 'Moda', emoji: '👗', color: 'from-pink-500 to-fuchsia-600' },
    { key: 'fitness', label: 'Fitness', emoji: '💪', color: 'from-emerald-500 to-teal-600' },
    { key: 'tech', label: 'Teknoloji', emoji: '💻', color: 'from-blue-500 to-indigo-600' },
    { key: 'travel', label: 'Seyahat', emoji: '✈️', color: 'from-sky-500 to-cyan-600' },
    { key: 'beauty', label: 'Güzellik', emoji: '💄', color: 'from-rose-500 to-pink-600' },
    { key: 'business', label: 'İş & Girişim', emoji: '💼', color: 'from-slate-600 to-slate-800' },
    { key: 'education', label: 'Eğitim', emoji: '📚', color: 'from-amber-500 to-orange-600' },
    { key: 'entertainment', label: 'Eğlence', emoji: '🎬', color: 'from-purple-500 to-fuchsia-600' },
    { key: 'home', label: 'Ev & Dekor', emoji: '🏠', color: 'from-teal-500 to-emerald-600' },
    { key: 'auto', label: 'Otomobil', emoji: '🚗', color: 'from-red-500 to-orange-600' },
    { key: 'health', label: 'Sağlık', emoji: '🏥', color: 'from-green-500 to-emerald-600' },
    { key: 'finance', label: 'Finans', emoji: '💰', color: 'from-yellow-500 to-amber-600' },
    { key: 'art', label: 'Sanat', emoji: '🎨', color: 'from-violet-500 to-purple-600' },
    { key: 'parenting', label: 'Ebeveynlik', emoji: '👶', color: 'from-pink-400 to-rose-500' },
    { key: 'pets', label: 'Evcil Hayvan', emoji: '🐕', color: 'from-amber-400 to-orange-500' },
    { key: 'sports', label: 'Spor', emoji: '⚽', color: 'from-blue-600 to-indigo-700' },
    { key: 'gaming', label: 'Oyun', emoji: '🎮', color: 'from-fuchsia-600 to-purple-700' },
    { key: 'music', label: 'Müzik', emoji: '🎵', color: 'from-indigo-500 to-purple-600' },
    { key: 'other', label: 'Diğer / Özel', emoji: '✨', color: 'from-gray-500 to-slate-600' },
  ];
  const [category, setCategory] = useState(null);
  const [subtopic, setSubtopic] = useState('');
  const [contentType, setContentType] = useState('all');
  const [count, setCount] = useState(12);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [saveTarget, setSaveTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  async function discover() {
    if (!category) return toast.error('Kategori seç');
    setLoading(true);
    setResult(null);
    try {
      const catLabel = CATEGORIES.find(c => c.key === category)?.label || category;
      const d = await api('instagram/discover/content', {
        category: catLabel,
        subtopic: subtopic.trim(),
        contentType,
        count: Number(count),
      });
      setResult(d);
      toast.success(`${d.content_ideas?.length || 0} viral fikir bulundu`);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }

  async function saveToFavorites(idea) {
    setSaving(idea.rank);
    try {
      await api('favorites', {
        title: idea.title,
        kind: 'ig_discover',
        payload: idea,
        createdAt: new Date().toISOString(),
      });
      toast.success('Favorilere kaydedildi');
    } catch (e) { toast.error(e.message); } finally { setSaving(null); }
  }

  const activeCategory = CATEGORIES.find(c => c.key === category);

  return (
    <div>
      <PageHeader
        title="Viral İçerik Bulma"
        subtitle="Kategori seç, konuyu yaz → internette gerçekten öne çıkacak Instagram içerik fikirleri"
        icon={Flame}
        actions={<Badge className="bg-gradient-to-r from-fuchsia-600 to-orange-500 text-white hover:opacity-90">Instagram · Viral Research</Badge>}
      />

      {/* Category Grid */}
      <div className="mb-5">
        <div className="text-[12.5px] font-semibold text-muted-foreground uppercase tracking-wide mb-2.5">1. Kategori seç</div>
        <div className="grid grid-cols-5 gap-2.5">
          {CATEGORIES.map(c => (
            <button
              key={c.key}
              onClick={() => setCategory(c.key)}
              className={`group relative rounded-xl border-2 p-3 text-left transition-all overflow-hidden ${category === c.key ? 'border-fuchsia-500 shadow-md scale-[1.02]' : 'border-border hover:border-foreground/30'}`}
            >
              <div className={`inline-flex h-9 w-9 rounded-lg bg-gradient-to-br ${c.color} items-center justify-center text-[18px] mb-1.5`}>
                {c.emoji}
              </div>
              <div className="text-[13px] font-semibold">{c.label}</div>
              {category === c.key && (
                <div className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-fuchsia-500 text-white flex items-center justify-center">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Subtopic + Filters */}
      {category && (
        <Card className="border-border mb-5">
          <CardContent className="p-4 space-y-3">
            <div className="text-[12.5px] font-semibold text-muted-foreground uppercase tracking-wide">2. Konuyu belirt</div>
            <div className="flex items-center gap-2">
              <div className={`inline-flex h-11 w-11 rounded-lg bg-gradient-to-br ${activeCategory?.color} items-center justify-center text-[20px] shrink-0`}>{activeCategory?.emoji}</div>
              <Input
                placeholder={`örn: ${category === 'food' ? 'kebap, künefe, döner' : category === 'fitness' ? 'karın kası, protein tarifi' : category === 'fashion' ? 'sokak stili, denim' : 'spesifik konu (opsiyonel, boş bırakırsan genel kategori)'}`}
                value={subtopic}
                onChange={(e) => setSubtopic(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && discover()}
                className="h-11 flex-1"
              />
              <Select value={contentType} onValueChange={setContentType}>
                <SelectTrigger className="h-11 w-[130px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="reels">Reels</SelectItem>
                  <SelectItem value="carousel">Carousel</SelectItem>
                  <SelectItem value="photo">Fotoğraf</SelectItem>
                </SelectContent>
              </Select>
              <Select value={String(count)} onValueChange={(v) => setCount(Number(v))}>
                <SelectTrigger className="h-11 w-[100px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="6">6 fikir</SelectItem>
                  <SelectItem value="12">12 fikir</SelectItem>
                  <SelectItem value="20">20 fikir</SelectItem>
                  <SelectItem value="30">30 fikir</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={discover}
                disabled={loading}
                className="h-11 px-6 bg-gradient-to-r from-fuchsia-600 via-pink-600 to-orange-500 text-white hover:opacity-90 font-semibold"
              >
                {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Araştırılıyor...</> : <><Flame className="h-4 w-4 mr-2" />Viral Fikir Bul</>}
              </Button>
            </div>
            <div className="text-[11px] text-muted-foreground">💡 Konu ne kadar spesifik olursa fikirler o kadar hedefli olur. Örn: "kebap" yerine "Adana kebabı yapımı" daha iyi sonuç verir.</div>
          </CardContent>
        </Card>
      )}

      {/* Loading state */}
      {loading && (
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-border animate-pulse">
              <CardHeader><div className="h-4 bg-muted rounded w-3/4"></div><div className="h-3 bg-muted rounded w-1/2 mt-2"></div></CardHeader>
              <CardContent className="space-y-2">
                <div className="h-3 bg-muted rounded"></div>
                <div className="h-3 bg-muted rounded w-5/6"></div>
                <div className="h-3 bg-muted rounded w-4/6"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-5">
          {/* Category insight */}
          {result.category_insight && (
            <Card className="border-fuchsia-200 bg-gradient-to-r from-fuchsia-50/60 via-pink-50/40 to-orange-50/40">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-white flex items-center justify-center shrink-0"><Sparkles className="h-4 w-4 text-fuchsia-600" /></div>
                  <div className="flex-1">
                    <div className="text-[11px] uppercase font-semibold text-fuchsia-700 mb-1">Sektör İç Görüsü</div>
                    <div className="text-[13.5px]">{result.category_insight}</div>
                    {result.top_viral_formats?.length > 0 && (
                      <div className="mt-3">
                        <div className="text-[11px] uppercase font-semibold text-muted-foreground mb-1.5">Şu An Patlayan Formatlar</div>
                        <div className="flex flex-wrap gap-1.5">
                          {result.top_viral_formats.map((f, i) => (
                            <Badge key={i} className="bg-white text-fuchsia-700 border border-fuchsia-200 hover:bg-white text-[11px]">🔥 {f}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ideas grid */}
          <div className="grid grid-cols-2 gap-4">
            {(result.content_ideas || []).map((idea, i) => (
              <Card key={i} className="border-border relative overflow-hidden hover:shadow-lg transition-shadow">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-fuchsia-500 to-orange-500" />
                <CardHeader className="pb-3 pl-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                        <Badge variant="outline" className="text-[10px]">#{idea.rank || i + 1}</Badge>
                        <Badge className="bg-fuchsia-600 hover:bg-fuchsia-600 text-white text-[10px]">🔥 {idea.virality_score}</Badge>
                        <Badge className="bg-slate-800 hover:bg-slate-800 text-white text-[10px]">{idea.content_type}</Badge>
                        <Badge variant="outline" className="text-[10px]">{idea.difficulty}</Badge>
                      </div>
                      <CardTitle className="text-[15px] leading-tight">{idea.title}</CardTitle>
                      <div className="text-[11.5px] text-fuchsia-700 font-semibold mt-1">📼 {idea.viral_format}</div>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => saveToFavorites(idea)} disabled={saving === idea.rank}>
                        {saving === idea.rank ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Star className="h-3.5 w-3.5" />}
                      </Button>
                      <CopyBtn text={`${idea.title}\n\n${idea.hook_first_3sec}\n\n${idea.concept}\n\nCaption: ${idea.caption_hint}\n\n${(idea.hashtag_pack || []).join(' ')}`} label="" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pl-5 space-y-2.5 text-[12.5px]">
                  {/* HOOK VARIANTS */}
                  <div className="p-3 rounded-lg bg-gradient-to-br from-fuchsia-50 via-pink-50 to-orange-50 border border-fuchsia-100">
                    <div className="text-[10px] uppercase font-bold text-fuchsia-700 mb-1.5">🎯 Hook Varyantları (İlk 3sn)</div>
                    {(idea.hook_variants || [{framework:'', text: idea.hook_first_3sec || idea.primary_hook || ''}]).map((h, hi) => (
                      <div key={hi} className={`p-2 rounded mb-1 last:mb-0 ${idea.primary_hook === h.text ? 'bg-white ring-1 ring-fuchsia-300' : 'bg-white/60'}`}>
                        {h.framework && <div className="text-[9.5px] uppercase font-semibold text-fuchsia-600 mb-0.5">{h.framework}{idea.primary_hook === h.text ? ' · seçildi' : ''}</div>}
                        <div className="font-semibold text-[12.5px]">"{h.text}"</div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-0.5">Konsept</div>
                    <div>{idea.concept}</div>
                  </div>
                  {idea.shot_list?.length > 0 && (
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-0.5">Çekim Listesi</div>
                      <ol className="space-y-0.5 pl-4 list-decimal">
                        {idea.shot_list.map((s, idx) => <li key={idx} className="text-[12px]">{s}</li>)}
                      </ol>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                    {idea.text_overlay_sequence?.length ? (
                      <div className="p-2 rounded bg-muted/40 col-span-2"><b>Ekran yazıları:</b> {idea.text_overlay_sequence.map((t,i)=><Badge key={i} variant="outline" className="text-[10px] ml-1 mb-1">{t}</Badge>)}</div>
                    ) : (
                      <div className="p-2 rounded bg-muted/40"><b>Ekran yazısı:</b> {idea.text_overlay}</div>
                    )}
                    <div className="p-2 rounded bg-muted/40 col-span-2"><b>Ses:</b> {idea.audio_style}</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                    <div className="text-[10px] uppercase font-bold text-amber-700 mb-0.5">💡 Neden Şimdi Viral Olur</div>
                    <div className="text-[12px]">{idea.why_viral_now}</div>
                    {idea.similar_viral_examples?.length > 0 && (
                      <div className="text-[11px] text-muted-foreground mt-1"><b>Referans:</b> {idea.similar_viral_examples.join(' · ')}</div>
                    )}
                  </div>
                  {/* CTA VARIANTS */}
                  {idea.cta_variants?.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                      <div className="text-[10px] uppercase font-bold text-emerald-700 mb-1">🚀 CTA Varyantları</div>
                      {idea.cta_variants.map((c, ci) => (
                        <div key={ci} className={`p-2 rounded mb-1 last:mb-0 ${idea.primary_cta === c.text ? 'bg-white ring-1 ring-emerald-300' : 'bg-white/60'}`}>
                          <div className="text-[9.5px] uppercase font-semibold text-emerald-700 mb-0.5">{c.type}{idea.primary_cta === c.text ? ' · seçildi' : ''}</div>
                          <div className="text-[12px]">{c.text}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-4 gap-1.5 text-center text-[10.5px]">
                    <div className="p-1.5 rounded bg-emerald-50 border border-emerald-100"><div className="font-bold text-emerald-700">{idea.estimated_reach}</div><div className="text-muted-foreground text-[9.5px]">Erişim</div></div>
                    <div className="p-1.5 rounded bg-blue-50 border border-blue-100"><div className="font-bold text-blue-700">{idea.save_rate_estimate}</div><div className="text-muted-foreground text-[9.5px]">Kaydetme</div></div>
                    <div className="p-1.5 rounded bg-purple-50 border border-purple-100"><div className="font-bold text-purple-700">{idea.share_rate_estimate}</div><div className="text-muted-foreground text-[9.5px]">Paylaşım</div></div>
                    <div className="p-1.5 rounded bg-orange-50 border border-orange-100"><div className="font-bold text-orange-700">{idea.production_time_minutes}dk</div><div className="text-muted-foreground text-[9.5px]">Yapım</div></div>
                  </div>
                  <div className="text-[11.5px] text-muted-foreground border-t border-border pt-2"><b>Kitle:</b> {idea.target_audience}</div>
                  {(idea.caption_hint?.opening_line || idea.caption_hint) && (
                    <div className="p-2 rounded bg-muted/30 text-[12px]">
                      <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-0.5">Caption Önerisi</div>
                      {typeof idea.caption_hint === 'string' ? (
                        <div className="italic">"{idea.caption_hint}"</div>
                      ) : (
                        <>
                          <div><b>Açılış:</b> {idea.caption_hint.opening_line}</div>
                          <div className="mt-1"><b>Kapanış CTA:</b> {idea.caption_hint.closing_cta}</div>
                        </>
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(idea.hashtag_pack || []).map((h, idx) => <Badge key={idx} variant="secondary" className="text-[10px]">{h}</Badge>)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Avoid + Tips */}
          <div className="grid grid-cols-2 gap-4">
            {result.trending_angles_to_avoid?.length > 0 && (
              <Card className="border-red-200 bg-red-50/40">
                <CardHeader className="pb-2"><CardTitle className="text-[14px]">⛔ Artık İşlemiyor</CardTitle><CardDescription className="text-[11.5px]">Bu formatlardan kaçın</CardDescription></CardHeader>
                <CardContent className="text-[12.5px] space-y-1">
                  {result.trending_angles_to_avoid.map((a, i) => <div key={i}>· {a}</div>)}
                </CardContent>
              </Card>
            )}
            {result.creator_tips?.length > 0 && (
              <Card className="border-emerald-200 bg-emerald-50/40">
                <CardHeader className="pb-2"><CardTitle className="text-[14px]">🎬 Çekim İpuçları</CardTitle></CardHeader>
                <CardContent className="text-[12.5px] space-y-1">
                  {result.creator_tips.map((t, i) => <div key={i}>· {t}</div>)}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Initial empty state */}
      {!category && !loading && (
        <EmptyState
          title="Yukarıdan bir kategori seç"
          subtitle="Kategori seçtikten sonra konu girip viral içerik önerilerini alacaksın"
          icon={Flame}
        />
      )}
    </div>
  );
}

function IgReelsPage() {
  const [niche, setNiche] = useState('');
  const [audience, setAudience] = useState('');
  const [count, setCount] = useState(10);
  const [focus, setFocus] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function generate() {
    if (!niche) return toast.error('Niş gir');
    setLoading(true);
    try { const d = await api('instagram/reels/generate', { niche, audience, count: Number(count), focus }); setResult(d); toast.success(`${d.ideas?.length||0} fikir üretildi`); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Reels Fikir Üretici" subtitle="Viral potansiyelli reel konseptleri, hook, senaryo ve hashtag paketi" icon={Scissors} actions={<Badge className="bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-100">Instagram · AI</Badge>} />
      <Card className="border-border mb-5"><CardContent className="p-4 grid grid-cols-4 gap-3">
        <Input placeholder="Niş (örn: kafe, moda, fitness)" value={niche} onChange={(e)=>setNiche(e.target.value)} className="h-10 col-span-1"/>
        <Input placeholder="Hedef kitle (opsiyonel)" value={audience} onChange={(e)=>setAudience(e.target.value)} className="h-10 col-span-1"/>
        <Input placeholder="Odak (opsiyonel)" value={focus} onChange={(e)=>setFocus(e.target.value)} className="h-10 col-span-1"/>
        <div className="flex gap-2">
          <Input type="number" value={count} onChange={(e)=>setCount(e.target.value)} className="h-10 w-20" min={3} max={30}/>
          <Button onClick={generate} disabled={loading} className="h-10 flex-1 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white hover:opacity-90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Sparkles className="h-4 w-4 mr-1"/>Üret</>}</Button>
        </div>
      </CardContent></Card>
      {result?.ideas && (
        <div className="grid grid-cols-2 gap-4">
          {result.ideas.map((idea, i) => (
            <Card key={i} className="border-border overflow-hidden">
              <div className="h-1.5 w-full bg-gradient-to-r from-fuchsia-500 via-pink-500 to-orange-500" />
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="outline" className="text-[10px]">#{idea.rank || i+1}</Badge>
                      <Badge className="bg-fuchsia-600 hover:bg-fuchsia-600 text-white text-[10px]">🔥 {idea.virality_score}/100</Badge>
                      <Badge className="bg-slate-800 hover:bg-slate-800 text-white text-[10px]">{idea.viral_format || 'Reels'}</Badge>
                      <Badge variant="outline" className="text-[10px]">{idea.difficulty}</Badge>
                    </div>
                    <CardTitle className="text-[14.5px] leading-tight">{idea.title || idea.concept}</CardTitle>
                  </div>
                  <CopyBtn text={JSON.stringify(idea, null, 2)} label=""/>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 text-[12.5px]">
                {/* Hook Variants */}
                {idea.hook_variants?.length > 0 ? (
                  <div className="p-3 rounded-lg bg-gradient-to-br from-fuchsia-50 via-pink-50 to-orange-50 border border-fuchsia-100">
                    <div className="text-[10px] uppercase font-bold text-fuchsia-700 mb-1.5">🎯 Hook Varyantları (İlk 3sn)</div>
                    {idea.hook_variants.map((h, hi) => (
                      <div key={hi} className={`p-2 rounded mb-1 last:mb-0 ${idea.primary_hook === h.text ? 'bg-white ring-1 ring-fuchsia-300' : 'bg-white/60'}`}>
                        <div className="text-[9.5px] uppercase font-semibold text-fuchsia-600 mb-0.5">{h.framework}{idea.primary_hook === h.text ? ' · seçildi' : ''}</div>
                        <div className="font-semibold text-[12.5px]">"{h.text}"</div>
                      </div>
                    ))}
                  </div>
                ) : idea.hook ? (
                  <div className="p-2.5 rounded-lg bg-fuchsia-50 border border-fuchsia-100">
                    <div className="text-[10px] uppercase font-bold text-fuchsia-700 mb-0.5">Hook</div>
                    <div className="font-semibold">"{idea.hook}"</div>
                  </div>
                ) : null}
                {/* Concept */}
                <div>
                  <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-0.5">Konsept</div>
                  <div>{idea.concept}</div>
                </div>
                {/* Script */}
                {idea.script?.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-1">Senaryo Zaman Çizelgesi</div>
                    <div className="space-y-1">
                      {idea.script.map((s, idx) => (
                        <div key={idx} className="p-1.5 rounded bg-muted/40 text-[11.5px]">
                          <b className="text-fuchsia-700">{s.time}</b> — {s.action}
                          {s.voiceover && <div className="italic text-muted-foreground text-[11px] mt-0.5">🎤 {s.voiceover}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* Text overlays + Audio */}
                {idea.text_overlay_sequence?.length > 0 && (
                  <div className="p-2 rounded bg-muted/40">
                    <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-1">Ekran Yazıları</div>
                    <div className="flex flex-wrap gap-1">
                      {idea.text_overlay_sequence.map((t, ti) => <Badge key={ti} variant="outline" className="text-[10px]">{t}</Badge>)}
                    </div>
                  </div>
                )}
                {idea.trending_audio_suggestion && (
                  <div className="p-2 rounded-lg bg-slate-900 text-white">
                    <div className="text-[10px] uppercase font-bold text-orange-300 mb-0.5">🎵 Ses Önerisi</div>
                    <div className="text-[12.5px]">{idea.trending_audio_suggestion}</div>
                  </div>
                )}
                {/* CTA Variants */}
                {idea.cta_variants?.length > 0 && (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                    <div className="text-[10px] uppercase font-bold text-emerald-700 mb-1.5">🚀 CTA Varyantları</div>
                    {idea.cta_variants.map((c, ci) => (
                      <div key={ci} className="p-2 rounded mb-1 last:mb-0 bg-white/70">
                        <div className="text-[9.5px] uppercase font-semibold text-emerald-700 mb-0.5">{c.type}</div>
                        <div className="text-[12px]">{c.text}</div>
                      </div>
                    ))}
                  </div>
                )}
                {/* Caption */}
                {idea.caption && (
                  <div className="p-2.5 rounded-lg bg-muted/30">
                    <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-0.5">Post Caption</div>
                    {typeof idea.caption === 'string' ? (
                      <div className="text-[12.5px] whitespace-pre-wrap">{idea.caption}</div>
                    ) : (
                      <>
                        <div className="text-[12.5px] font-semibold">{idea.caption.hook_line}</div>
                        <div className="text-[12px] mt-1 whitespace-pre-wrap">{idea.caption.body}</div>
                        <div className="text-[12px] mt-1.5 italic text-fuchsia-700">→ {idea.caption.cta_final}</div>
                      </>
                    )}
                  </div>
                )}
                {/* Hashtags */}
                {idea.hashtags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {idea.hashtags.map((h,idx)=><Badge key={idx} variant="secondary" className="text-[10px]">{h}</Badge>)}
                  </div>
                )}
                {/* Metrics */}
                <div className="grid grid-cols-4 gap-1.5 text-center text-[10.5px] border-t border-border pt-2">
                  <div className="p-1.5 rounded bg-emerald-50 border border-emerald-100"><div className="font-bold text-emerald-700">{idea.estimated_reach}</div><div className="text-muted-foreground text-[9.5px]">Erişim</div></div>
                  <div className="p-1.5 rounded bg-blue-50 border border-blue-100"><div className="font-bold text-blue-700">{idea.save_potential || '—'}</div><div className="text-muted-foreground text-[9.5px]">Kaydetme</div></div>
                  <div className="p-1.5 rounded bg-purple-50 border border-purple-100"><div className="font-bold text-purple-700">{idea.share_potential || '—'}</div><div className="text-muted-foreground text-[9.5px]">Paylaşım</div></div>
                  <div className="p-1.5 rounded bg-orange-50 border border-orange-100"><div className="font-bold text-orange-700">{idea.production_time_minutes || '—'}dk</div><div className="text-muted-foreground text-[9.5px]">Yapım</div></div>
                </div>
                {idea.why_works && (
                  <div className="text-[11.5px] text-muted-foreground border-t border-border pt-2"><b>💡 Neden çalışır:</b> {idea.why_works}</div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function IgCaptionPage() {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('engaging');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function generate() {
    if (!topic) return toast.error('Konu gir');
    setLoading(true);
    try { const d = await api('instagram/caption/generate', { topic, tone, niche }); setResult(d); toast.success('Caption üretildi'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Caption Yazarı" subtitle="Algoritma dostu, etkileşim tetikleyen post açıklamaları + hashtag paketi" icon={PenTool} actions={<Badge className="bg-pink-100 text-pink-700 hover:bg-pink-100">Instagram · AI</Badge>} />
      <Card className="border-border mb-5"><CardContent className="p-4 grid grid-cols-4 gap-3">
        <Input placeholder="Konu / post içeriği" value={topic} onChange={(e)=>setTopic(e.target.value)} className="h-10 col-span-2"/>
        <Select value={tone} onValueChange={setTone}><SelectTrigger className="h-10"><SelectValue/></SelectTrigger><SelectContent>
          <SelectItem value="engaging">Etkileşimli</SelectItem><SelectItem value="professional">Profesyonel</SelectItem><SelectItem value="casual">Samimi</SelectItem><SelectItem value="funny">Eğlenceli</SelectItem><SelectItem value="inspiring">İlham verici</SelectItem>
        </SelectContent></Select>
        <div className="flex gap-2"><Input placeholder="Niş" value={niche} onChange={(e)=>setNiche(e.target.value)} className="h-10 flex-1"/><Button onClick={generate} disabled={loading} className="h-10 bg-gradient-to-r from-pink-600 to-orange-500 text-white hover:opacity-90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<Sparkles className="h-4 w-4"/>}</Button></div>
      </CardContent></Card>
      {result && (
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 space-y-3">
            {(result.captions||[]).map((c, i) => (
              <Card key={i} className="border-border">
                <CardHeader className="pb-2"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><CardTitle className="text-[14px]">{c.version_name}</CardTitle><Badge variant="outline" className="text-[10px]">{c.estimated_engagement}</Badge></div><CopyBtn text={c.text}/></div></CardHeader>
                <CardContent className="text-[13px] whitespace-pre-wrap">{c.text}<div className="mt-2 pt-2 border-t border-border text-[12px] text-muted-foreground"><b>CTA:</b> {c.cta}</div></CardContent>
              </Card>
            ))}
          </div>
          <div className="space-y-3">
            <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px]">Hashtag Paketi</CardTitle></CardHeader><CardContent className="space-y-3 text-[12px]">
              {['small','medium','large','niche'].map(k => result.hashtags?.[k]?.length ? (
                <div key={k}><div className="text-[10px] uppercase text-muted-foreground font-semibold mb-1">{k==='small'?'Küçük (1K-10K)':k==='medium'?'Orta (10K-100K)':k==='large'?'Büyük (100K+)':'Niş özel'}</div>
                <div className="flex flex-wrap gap-1">{result.hashtags[k].map((h,i)=><Badge key={i} variant="secondary" className="text-[10px]">{h}</Badge>)}</div></div>
              ) : null)}
              <CopyBtn text={Object.values(result.hashtags||{}).flat().join(' ')} label="Tümünü kopyala"/>
            </CardContent></Card>
            <Card className="border-border"><CardContent className="p-4 text-[12.5px]"><div className="font-semibold mb-1">🕐 En iyi zaman</div><div className="text-muted-foreground">{result.best_time_to_post}</div>
              <div className="font-semibold mt-3 mb-1">💡 İpuçları</div><ul className="space-y-1 text-muted-foreground">{(result.engagement_tips||[]).map((t,i)=><li key={i}>· {t}</li>)}</ul>
            </CardContent></Card>
          </div>
        </div>
      )}
    </div>
  );
}

function IgCarouselPage() {
  const [topic, setTopic] = useState('');
  const [slides, setSlides] = useState(8);
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function generate() {
    if (!topic) return toast.error('Konu gir');
    setLoading(true);
    try { const d = await api('instagram/carousel/generate', { topic, slides: Number(slides), niche }); setResult(d); toast.success('Carousel üretildi'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Carousel Üretici" subtitle="Kaydırma oranı yüksek çok slaytlı post fikirleri" icon={GalleryHorizontal} actions={<Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">Instagram · AI</Badge>} />
      <Card className="border-border mb-5"><CardContent className="p-4 grid grid-cols-4 gap-3">
        <Input placeholder="Konu" value={topic} onChange={(e)=>setTopic(e.target.value)} className="h-10 col-span-2"/>
        <Input placeholder="Niş (opsiyonel)" value={niche} onChange={(e)=>setNiche(e.target.value)} className="h-10"/>
        <div className="flex gap-2"><Input type="number" min={3} max={10} value={slides} onChange={(e)=>setSlides(e.target.value)} className="h-10 w-20"/><Button onClick={generate} disabled={loading} className="h-10 flex-1 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white hover:opacity-90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<Sparkles className="h-4 w-4"/>}</Button></div>
      </CardContent></Card>
      {result && (
        <div className="space-y-4">
          <Card className="border-border"><CardHeader><CardTitle className="text-[16px]">{result.title}</CardTitle><CardDescription><b>Swipe hook:</b> {result.swipe_hook} · <b>Kaydedilme:</b> {result.estimated_saves}</CardDescription></CardHeader></Card>
          <div className="grid grid-cols-4 gap-3">
            <Card className="border-fuchsia-200 bg-fuchsia-50/40"><CardContent className="p-4"><div className="text-[10px] uppercase font-semibold text-fuchsia-700 mb-2">Kapak</div><div className="text-[14px] font-bold leading-snug">{result.cover_slide?.headline}</div><div className="text-[12px] text-muted-foreground mt-1">{result.cover_slide?.subhead}</div><div className="text-[10.5px] text-fuchsia-700 mt-2 italic">🎨 {result.cover_slide?.visual_direction}</div></CardContent></Card>
            {(result.slides||[]).map(s => (
              <Card key={s.index} className="border-border"><CardContent className="p-4"><div className="text-[10px] uppercase font-semibold text-muted-foreground mb-2">Slayt {s.index}</div><div className="text-[13.5px] font-semibold leading-snug">{s.headline}</div><div className="text-[12px] mt-1">{s.body}</div><div className="text-[10.5px] text-muted-foreground mt-2 italic">🎨 {s.visual_direction}</div></CardContent></Card>
            ))}
            <Card className="border-orange-200 bg-orange-50/40"><CardContent className="p-4"><div className="text-[10px] uppercase font-semibold text-orange-700 mb-2">CTA Final</div><div className="text-[14px] font-bold leading-snug">{result.cta_slide?.headline}</div><div className="text-[12px] mt-1">{result.cta_slide?.body}</div></CardContent></Card>
          </div>
          <Card className="border-border"><CardContent className="p-4"><div className="text-[10px] uppercase font-semibold text-muted-foreground mb-1">Caption</div><div className="text-[13px] whitespace-pre-wrap">{result.caption}</div><div className="flex flex-wrap gap-1 mt-3">{(result.hashtags||[]).map((h,i)=><Badge key={i} variant="secondary" className="text-[10px]">{h}</Badge>)}</div><div className="text-[11.5px] text-muted-foreground mt-3 border-t border-border pt-2">💡 {result.why_shareable}</div></CardContent></Card>
        </div>
      )}
    </div>
  );
}

function IgStoryPage() {
  const [niche, setNiche] = useState('');
  const [goal, setGoal] = useState('engagement');
  const [count, setCount] = useState(8);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function generate() {
    if (!niche) return toast.error('Niş gir');
    setLoading(true);
    try { const d = await api('instagram/story/generate', { niche, goal, count: Number(count) }); setResult(d); toast.success('Story fikirleri üretildi'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Story Fikirleri" subtitle="Sticker/poll/quiz kullanan yüksek etkileşimli story serisi" icon={Layers} actions={<Badge className="bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-100">Instagram · AI</Badge>} />
      <Card className="border-border mb-5"><CardContent className="p-4 grid grid-cols-4 gap-3">
        <Input placeholder="Niş" value={niche} onChange={(e)=>setNiche(e.target.value)} className="h-10 col-span-2"/>
        <Select value={goal} onValueChange={setGoal}><SelectTrigger className="h-10"><SelectValue/></SelectTrigger><SelectContent>
          <SelectItem value="engagement">Etkileşim</SelectItem><SelectItem value="sales">Satış</SelectItem><SelectItem value="dm">DM getir</SelectItem><SelectItem value="link_click">Link tıklama</SelectItem><SelectItem value="community">Topluluk</SelectItem>
        </SelectContent></Select>
        <div className="flex gap-2"><Input type="number" min={3} max={20} value={count} onChange={(e)=>setCount(e.target.value)} className="h-10 w-20"/><Button onClick={generate} disabled={loading} className="h-10 flex-1 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white hover:opacity-90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<Sparkles className="h-4 w-4"/>}</Button></div>
      </CardContent></Card>
      {result?.stories && (
        <div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {result.stories.map((s, i) => (
              <Card key={i} className="border-border overflow-hidden">
                <div className="aspect-[9/16] bg-gradient-to-br from-fuchsia-500 via-pink-500 to-orange-500 flex flex-col justify-between p-4 text-white relative">
                  <div><Badge className="bg-white/20 text-white border-white/30 hover:bg-white/20 text-[10px] backdrop-blur">{s.type}</Badge></div>
                  <div className="text-center"><div className="text-[15px] font-bold leading-tight drop-shadow">{s.text}</div></div>
                  <div className="text-[10.5px] opacity-90 bg-black/20 rounded p-1.5 backdrop-blur"><b>Sticker:</b> {s.sticker_use}</div>
                </div>
                <CardContent className="p-3 text-[12px] space-y-1">
                  <div><b>Konsept:</b> {s.concept}</div>
                  <div className="text-muted-foreground"><b>CTA:</b> {s.cta}</div>
                  <div className="text-[11px] text-muted-foreground italic border-t border-border pt-1 mt-1">💡 {s.why_works}</div>
                </CardContent>
              </Card>
            ))}
          </div>
          {result.sequence_tip && <Card className="border-border"><CardContent className="p-4 text-[13px]"><b>Sıralama önerisi:</b> {result.sequence_tip}</CardContent></Card>}
        </div>
      )}
    </div>
  );
}

function IgBioPage() {
  const [currentBio, setCurrentBio] = useState('');
  const [niche, setNiche] = useState('');
  const [goal, setGoal] = useState('daha fazla takipçi');
  const [usp, setUsp] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function generate() {
    if (!niche) return toast.error('Niş gir');
    setLoading(true);
    try { const d = await api('instagram/bio/optimize', { currentBio, niche, goal, usp }); setResult(d); toast.success('Bio önerileri üretildi'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Bio Optimizer" subtitle="150 karakter içinde convert eden bio önerileri" icon={Wand2} actions={<Badge className="bg-pink-100 text-pink-700 hover:bg-pink-100">Instagram · AI</Badge>} />
      <Card className="border-border mb-5"><CardContent className="p-4 grid grid-cols-2 gap-3">
        <Textarea placeholder="Mevcut bio (varsa)" value={currentBio} onChange={(e)=>setCurrentBio(e.target.value)} className="min-h-[80px]" maxLength={150}/>
        <div className="space-y-2">
          <Input placeholder="Niş (örn: iş koçu)" value={niche} onChange={(e)=>setNiche(e.target.value)} className="h-10"/>
          <Input placeholder="Amaç (örn: satış, followers)" value={goal} onChange={(e)=>setGoal(e.target.value)} className="h-10"/>
          <div className="flex gap-2"><Input placeholder="USP / farklılık" value={usp} onChange={(e)=>setUsp(e.target.value)} className="h-10 flex-1"/><Button onClick={generate} disabled={loading} className="h-10 bg-gradient-to-r from-pink-600 to-orange-500 text-white hover:opacity-90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<Sparkles className="h-4 w-4"/>}</Button></div>
        </div>
      </CardContent></Card>
      {result && (
        <div className="space-y-3">
          {result.current_analysis && <Card className="border-amber-200 bg-amber-50/40"><CardContent className="p-3 text-[12.5px]"><b>Mevcut bio analizi:</b> {result.current_analysis}</CardContent></Card>}
          <div className="grid grid-cols-2 gap-3">
            {(result.suggestions||[]).map((s,i) => (
              <Card key={i} className="border-border">
                <CardHeader className="pb-2"><div className="flex items-center justify-between"><CardTitle className="text-[14px]">{s.version_name}</CardTitle><CopyBtn text={s.bio}/></div></CardHeader>
                <CardContent className="text-[13.5px]">
                  <div className="p-3 rounded-lg bg-muted/50 font-mono whitespace-pre-wrap">{s.bio}</div>
                  <div className="text-[11px] text-muted-foreground mt-2"><b>{s.bio?.length||0}/150</b> · {s.emojis_used}</div>
                  <div className="text-[12px] mt-2 pt-2 border-t border-border">💡 {s.why}</div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="border-border"><CardContent className="p-4 text-[12.5px] grid grid-cols-3 gap-4">
            <div><div className="font-semibold mb-1">Highlight önerisi</div><div className="flex flex-wrap gap-1">{(result.highlights_recommendation||[]).map((h,i)=><Badge key={i} variant="secondary" className="text-[10px]">{h}</Badge>)}</div></div>
            <div><div className="font-semibold mb-1">Link stratejisi</div><div className="text-muted-foreground">{result.link_in_bio_suggestion}</div></div>
            <div><div className="font-semibold mb-1">Profil fotoğrafı</div><div className="text-muted-foreground">{result.profile_pic_tip}</div></div>
          </CardContent></Card>
        </div>
      )}
    </div>
  );
}

function IgHashtagsPage() {
  const [topic, setTopic] = useState('');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function generate() {
    if (!topic) return toast.error('Konu gir');
    setLoading(true);
    try { const d = await api('instagram/hashtags/research', { topic, niche }); setResult(d); toast.success('Hashtag seti hazır'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Hashtag Araştırma" subtitle="Boyut/rekabet dengeli 30'luk hashtag paketleri" icon={Hash} actions={<Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Instagram · AI</Badge>} />
      <Card className="border-border mb-5"><CardContent className="p-4 flex gap-3">
        <Input placeholder="Konu / anahtar kelime" value={topic} onChange={(e)=>setTopic(e.target.value)} className="h-10 flex-1"/>
        <Input placeholder="Niş" value={niche} onChange={(e)=>setNiche(e.target.value)} className="h-10 flex-1"/>
        <Button onClick={generate} disabled={loading} className="h-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Search className="h-4 w-4 mr-1"/>Araştır</>}</Button>
      </CardContent></Card>
      {result && (
        <div className="space-y-4">
          <Card className="border-border"><CardHeader className="pb-2"><div className="flex items-center justify-between"><CardTitle className="text-[15px]">Önerilen 30'luk Set</CardTitle><CopyBtn text={(result.recommended_set_30||[]).join(' ')} label="Tümünü kopyala"/></div></CardHeader><CardContent><div className="flex flex-wrap gap-1.5">{(result.recommended_set_30||[]).map((h,i)=><Badge key={i} className="bg-foreground text-background hover:bg-foreground/90 text-[11px]">{h}</Badge>)}</div></CardContent></Card>
          <div className="grid grid-cols-2 gap-3">
            {[
              { title: 'Küçük (Düşük rekabet)', data: result.small_tags, color: 'emerald' },
              { title: 'Orta (Denge)', data: result.medium_tags, color: 'blue' },
              { title: 'Büyük (Yüksek volüm)', data: result.large_tags, color: 'purple' },
              { title: 'Niş özel', data: result.niche_specific, color: 'pink' },
            ].map(g => (
              <Card key={g.title} className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[13.5px]">{g.title}</CardTitle></CardHeader><CardContent className="space-y-1.5">
                {(g.data||[]).map((h,i)=><div key={i} className="flex items-center justify-between text-[12px] py-1 border-b border-border last:border-0"><span className="font-semibold">{h.tag}</span><span className="text-muted-foreground">{h.volume} · {h.competition || h.reason || ''}</span></div>)}
              </CardContent></Card>
            ))}
          </div>
          {result.avoid_these?.length ? <Card className="border-red-200 bg-red-50/40"><CardContent className="p-3 text-[12.5px]"><b>⚠️ Kullanma:</b> {result.avoid_these.join(', ')}</CardContent></Card> : null}
          {result.strategy_tip && <Card className="border-border"><CardContent className="p-4 text-[13px]"><b>Strateji:</b> {result.strategy_tip}</CardContent></Card>}
        </div>
      )}
    </div>
  );
}

function IgAudioPage() {
  const [niche, setNiche] = useState('');
  const [mood, setMood] = useState('');
  const [contentType, setContentType] = useState('reels');
  const [count, setCount] = useState(12);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function scan() {
    if (!niche) return toast.error('Niş gir');
    setLoading(true);
    setResult(null);
    try {
      const d = await api('instagram/audio/scan', { niche, mood, contentType, count: Number(count) });
      setResult(d);
      toast.success(`${d.audio_recommendations?.length || 0} ses önerisi hazır`);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }

  const CATEGORY_COLORS = {
    'Narrator': 'from-slate-700 to-slate-900',
    'TR Trap': 'from-fuchsia-600 to-purple-700',
    'Meme': 'from-yellow-500 to-orange-500',
    'Nostalji': 'from-amber-500 to-red-600',
    'ASMR': 'from-teal-500 to-cyan-600',
    'Cinematic': 'from-indigo-700 to-slate-900',
    'Retro': 'from-pink-500 to-rose-600',
    'Chill': 'from-sky-500 to-indigo-500',
  };
  const catColor = (c) => CATEGORY_COLORS[c] || 'from-fuchsia-500 to-pink-600';

  return (
    <div>
      <PageHeader
        title="Ses Trendleri (Deep Scan)"
        subtitle="Netflix belgesel narrator, TR trap, meme cut, nostalji akımı — spesifik referanslı ses önerileri"
        icon={MessageSquare}
        actions={<Badge className="bg-gradient-to-r from-fuchsia-600 via-pink-600 to-orange-500 text-white hover:opacity-90">Audio Intelligence</Badge>}
      />

      <Card className="border-border mb-5">
        <CardContent className="p-4 grid grid-cols-5 gap-3">
          <Input placeholder="Niş (örn: kebap, moda, fitness)" value={niche} onChange={(e) => setNiche(e.target.value)} className="h-11 col-span-2" onKeyDown={(e) => e.key === 'Enter' && scan()} />
          <Select value={mood || 'all'} onValueChange={(v) => setMood(v === 'all' ? '' : v)}>
            <SelectTrigger className="h-11"><SelectValue placeholder="Mood (opsiyonel)" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Karışık</SelectItem>
              <SelectItem value="dramatik">Dramatik</SelectItem>
              <SelectItem value="chill">Chill</SelectItem>
              <SelectItem value="enerjik">Enerjik</SelectItem>
              <SelectItem value="nostaljik">Nostaljik</SelectItem>
              <SelectItem value="komik">Komik</SelectItem>
              <SelectItem value="otoriter">Otoriter</SelectItem>
            </SelectContent>
          </Select>
          <Select value={String(count)} onValueChange={(v) => setCount(Number(v))}>
            <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="6">6 ses</SelectItem>
              <SelectItem value="12">12 ses</SelectItem>
              <SelectItem value="20">20 ses</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={scan} disabled={loading} className="h-11 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white hover:opacity-90 font-semibold">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Taranıyor...</> : <><Flame className="h-4 w-4 mr-2" />Ses Tara</>}
          </Button>
        </CardContent>
      </Card>

      {loading && (
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-border animate-pulse">
              <CardContent className="p-4 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded"></div>
                <div className="h-3 bg-muted rounded w-5/6"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {result && !loading && (
        <div className="space-y-5">
          {/* Market pulse */}
          {result.audio_market_pulse && (
            <Card className="border-fuchsia-200 bg-gradient-to-r from-fuchsia-50/60 via-pink-50/40 to-orange-50/40">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-white flex items-center justify-center shrink-0"><TrendingUp className="h-4 w-4 text-fuchsia-600" /></div>
                  <div className="flex-1">
                    <div className="text-[11px] uppercase font-semibold text-fuchsia-700 mb-1">Ses Pazar Nabzı</div>
                    <div className="text-[13.5px]">{result.audio_market_pulse}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Categories */}
          {result.top_categories?.length > 0 && (
            <Card className="border-border">
              <CardHeader className="pb-2"><CardTitle className="text-[14px]">Kategori Nabzı</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-4 gap-2">
                {result.top_categories.map((c, i) => (
                  <div key={i} className={`p-3 rounded-lg border ${c.current_status === 'patlıyor' ? 'border-emerald-300 bg-emerald-50/40' : c.current_status === 'düşüşte' ? 'border-red-200 bg-red-50/30' : 'border-border bg-muted/20'}`}>
                    <div className="text-[13px] font-semibold">{c.category}</div>
                    <div className={`text-[11px] font-semibold mt-0.5 ${c.current_status === 'patlıyor' ? 'text-emerald-700' : c.current_status === 'düşüşte' ? 'text-red-600' : 'text-muted-foreground'}`}>{c.current_status === 'patlıyor' ? '🔥 patlıyor' : c.current_status === 'düşüşte' ? '⬇️ düşüşte' : '➖ sabit'}</div>
                    <div className="text-[11px] text-muted-foreground mt-1.5">{c.best_for}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Netflix documentary wave (featured) */}
          {result.netflix_documentary_wave && (
            <Card className="border-slate-800 bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 opacity-10 text-[120px] leading-none">🎬</div>
              <CardContent className="p-5 relative">
                <div className="text-[10.5px] uppercase font-bold text-red-400 tracking-wide mb-1.5">🎥 Netflix Belgesel Akımı</div>
                <div className="text-[16px] font-bold mb-2">Bu Ay TR'de Patlayan Ses Dalgası</div>
                <div className="text-[13px] opacity-90 mb-3">{result.netflix_documentary_wave.status}</div>
                <div className="p-3 rounded-lg bg-white/10 mb-2">
                  <div className="text-[10px] uppercase font-semibold text-red-300 mb-1">Nasıl Bu Nişe Uyarlanır</div>
                  <div className="text-[13px]">{result.netflix_documentary_wave.how_to_ride}</div>
                </div>
                {result.netflix_documentary_wave.example_hook && (
                  <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30">
                    <div className="text-[10px] uppercase font-semibold text-red-300 mb-1">Örnek Hook (Bu Ses ile)</div>
                    <div className="text-[14px] font-semibold italic">"{result.netflix_documentary_wave.example_hook}"</div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Audio recommendations grid */}
          <div>
            <div className="text-[16px] font-semibold mb-3">🎵 Ses Önerileri ({result.audio_recommendations?.length || 0})</div>
            <div className="grid grid-cols-2 gap-4">
              {(result.audio_recommendations || []).map((a, i) => (
                <Card key={i} className="border-border relative overflow-hidden hover:shadow-lg transition-shadow">
                  <div className={`h-1.5 w-full bg-gradient-to-r ${catColor(a.category)}`} />
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          <Badge variant="outline" className="text-[10px]">#{a.rank || i + 1}</Badge>
                          <Badge className={`bg-gradient-to-r ${catColor(a.category)} text-white hover:opacity-90 text-[10px]`}>{a.category}</Badge>
                          <Badge className="bg-fuchsia-600 hover:bg-fuchsia-600 text-white text-[10px]">🔥 {a.virality_potential}</Badge>
                          <Badge variant="outline" className="text-[10px]">{a.vibe_mood}</Badge>
                        </div>
                        <CardTitle className="text-[14.5px] leading-tight">{a.name}</CardTitle>
                      </div>
                      <CopyBtn text={`${a.name}\n\nReferans: ${a.specific_reference}\nMood: ${a.vibe_mood}\n\nÖrnek Hook: ${a.example_hook_pairing}\n\nAdaptasyon: ${a.adaptation_for_niche}`} label="" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2.5 text-[12.5px]">
                    <div className="p-2.5 rounded-lg bg-slate-900 text-white">
                      <div className="text-[10px] uppercase font-bold text-orange-300 mb-1">🎯 Spesifik Referans</div>
                      <div className="text-[13px] font-semibold">{a.specific_reference}</div>
                    </div>
                    {a.similar_to_viral_examples?.length > 0 && (
                      <div className="p-2 rounded-lg bg-muted/40">
                        <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-1">Benzeri Viral Örnekler</div>
                        <div className="space-y-0.5">
                          {a.similar_to_viral_examples.map((e, ei) => <div key={ei} className="text-[12px]">· {e}</div>)}
                        </div>
                      </div>
                    )}
                    <div className="p-2.5 rounded-lg bg-fuchsia-50 border border-fuchsia-200">
                      <div className="text-[10px] uppercase font-bold text-fuchsia-700 mb-0.5">🎣 Hook Eşleşmesi</div>
                      <div className="text-[13px] font-semibold italic">"{a.example_hook_pairing}"</div>
                    </div>
                    <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                      <div className="text-[10px] uppercase font-bold text-emerald-700 mb-0.5">🧬 Bu Niş İçin Adaptasyon</div>
                      <div className="text-[12px]">{a.adaptation_for_niche}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                      <div className="p-2 rounded bg-muted/30"><b>Ne zaman kullan:</b> {a.when_to_use}</div>
                      <div className="p-2 rounded bg-muted/30"><b>Süre:</b> {a.duration_recommendation}</div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground border-t border-border pt-2">
                      <span>📅 {a.trend_lifespan_days} gün ömür</span>
                      <span>💭 {a.cultural_context}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Underrated gems */}
          {result.underrated_audio_gems?.length > 0 && (
            <Card className="border-amber-300 bg-amber-50/40">
              <CardHeader className="pb-2">
                <CardTitle className="text-[14px]">💎 Az Kullanılan Fırsatlar</CardTitle>
                <CardDescription className="text-[11.5px]">Rakipler henüz görmedi</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-2">
                {result.underrated_audio_gems.map((g, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-white border border-amber-200">
                    <div className="text-[13px] font-semibold">{g.name}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{g.why}</div>
                    <div className="text-[11.5px] mt-1.5 text-amber-700"><b>Uygunluk:</b> {g.niche_fit}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Avoid + Mix tip */}
          <div className="grid grid-cols-2 gap-3">
            {result.sounds_to_avoid_now?.length > 0 && (
              <Card className="border-red-200 bg-red-50/40">
                <CardHeader className="pb-2"><CardTitle className="text-[14px]">⛔ Kaçınılacak Sesler</CardTitle></CardHeader>
                <CardContent className="text-[12.5px] space-y-1">
                  {result.sounds_to_avoid_now.map((s, i) => <div key={i}>· {s}</div>)}
                </CardContent>
              </Card>
            )}
            {result.mix_recommendation && (
              <Card className="border-fuchsia-300 bg-fuchsia-50/40">
                <CardHeader className="pb-2"><CardTitle className="text-[14px]">🎛️ Pro Miks Önerisi</CardTitle></CardHeader>
                <CardContent className="text-[12.5px]">{result.mix_recommendation}</CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {!result && !loading && (
        <EmptyState
          title="Niş gir → viral ses referanslarını al"
          subtitle="Netflix belgesel narrator, TR trap, meme cut, nostalji, ASMR — hepsi spesifik referanslarla"
          icon={MessageSquare}
        />
      )}
    </div>
  );
}

function IgTrendsPage() {
  const [niche, setNiche] = useState('genel');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function explore() {
    setLoading(true);
    try { const d = await api('instagram/trends/explore', { niche }); setResult(d); toast.success('Trendler yüklendi'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Instagram Trend Kaşifi" subtitle="Yükselen formatlar, spesifik ses referansları, hashtag ve kültürel akımlar" icon={TrendingUp} />
      <Card className="border-border mb-5"><CardContent className="p-4 flex gap-3">
        <Input placeholder="Niş (örn: moda, teknoloji, yemek)" value={niche} onChange={(e)=>setNiche(e.target.value)} className="h-10 max-w-md" onKeyDown={(e)=>e.key==='Enter'&&explore()}/>
        <Button onClick={explore} disabled={loading} className="h-10 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Flame className="h-4 w-4 mr-1"/>Trendleri Getir</>}</Button>
      </CardContent></Card>
      {result && (
        <div className="space-y-4">
          {result.market_pulse && (
            <Card className="border-fuchsia-200 bg-gradient-to-r from-fuchsia-50/60 to-orange-50/40">
              <CardContent className="p-4 text-[13.5px]"><b className="text-fuchsia-700">Pazar Nabzı: </b>{result.market_pulse}</CardContent>
            </Card>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Card className="border-border"><CardHeader><CardTitle className="text-[14px]">🔥 Yükselen Formatlar</CardTitle></CardHeader><CardContent className="space-y-2">
              {(result.trending_formats||[]).map((f,i)=>(
                <div key={i} className="p-2.5 rounded-lg border border-border text-[12.5px]">
                  <div className="flex items-center justify-between mb-0.5"><b>{f.format}</b><Badge className="bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-100 text-[10px]">V{f.virality}</Badge></div>
                  <div className="text-muted-foreground text-[11.5px]">{f.description}</div>
                  {f.example_creator && <div className="text-[11px] mt-1"><b>Örnek:</b> {f.example_creator}</div>}
                  {f.how_to_adapt && <div className="text-[11px] mt-0.5 text-emerald-700"><b>Adapt:</b> {f.how_to_adapt}</div>}
                </div>
              ))}
            </CardContent></Card>
            <Card className="border-border"><CardHeader><CardTitle className="text-[14px]">🎵 Ses Trendleri</CardTitle></CardHeader><CardContent className="space-y-2">
              {(result.trending_audio_styles||[]).map((a,i)=>(
                <div key={i} className="p-2.5 rounded-lg border border-border text-[12.5px]">
                  <div className="flex items-center gap-1.5 mb-0.5"><b className="text-[13px]">{a.style}</b><Badge variant="outline" className="text-[10px]">{a.vibe}</Badge></div>
                  {a.reference && <div className="text-[11px] mt-1"><b>Referans:</b> {a.reference}</div>}
                  <div className="text-[11px] text-muted-foreground mt-0.5"><b>İçin:</b> {a.best_for}</div>
                  {a.how_to_adapt && <div className="text-[11px] mt-0.5 text-emerald-700"><b>Adapt:</b> {a.how_to_adapt}</div>}
                </div>
              ))}
            </CardContent></Card>
            <Card className="border-border"><CardHeader><CardTitle className="text-[14px]"># Yükselen Etiketler</CardTitle></CardHeader><CardContent className="space-y-1.5">
              {(result.hot_hashtags||[]).map((h,i)=>(
                <div key={i} className="flex items-center justify-between p-1.5 rounded border border-border text-[12px]">
                  <span className="font-semibold">{h.tag}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600 font-semibold text-[11px]">{h.growth}</span>
                  </div>
                </div>
              ))}
            </CardContent></Card>
            <Card className="border-border"><CardHeader><CardTitle className="text-[14px]">📈 İçerik Açıları</CardTitle></CardHeader><CardContent className="space-y-2">
              {(result.content_angles_rising||[]).map((c,i)=><div key={i} className="p-2.5 rounded-lg border border-border text-[12.5px]">
                <div className="flex items-center justify-between"><b>{c.angle}</b><Badge variant="outline" className="text-[10px]">{c.score}/100</Badge></div>
                <div className="text-[11px] text-muted-foreground">Nişler: {(c.niches_working||[]).join(', ')}</div>
                {c.hook_example && <div className="text-[11.5px] mt-1 italic text-fuchsia-700">💬 "{c.hook_example}"</div>}
              </div>)}
            </CardContent></Card>
            {result.cultural_references_hot?.length > 0 && (
              <Card className="border-border col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
                <CardHeader><CardTitle className="text-[14px] text-white">🎭 Sıcak Kültürel Referanslar</CardTitle><CardDescription className="text-white/70 text-[11.5px]">Bu ay TR internetinin konuştuğu şeyler</CardDescription></CardHeader>
                <CardContent className="grid grid-cols-2 gap-2">
                  {result.cultural_references_hot.map((r,i)=>(
                    <div key={i} className="p-3 rounded-lg bg-white/10 text-[12.5px]">
                      <div className="font-semibold mb-0.5">{r.reference}</div>
                      <div className="text-white/80 text-[11.5px]">Nasıl: {r.how_to_use}</div>
                      {r.example && <div className="mt-1.5 italic text-orange-200 text-[11.5px]">"{r.example}"</div>}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
            {result.algo_signals && (
              <Card className="border-emerald-200 bg-emerald-50/30 col-span-2"><CardContent className="p-3 text-[12.5px]"><b>🤖 Algoritma Sinyalleri: </b>{result.algo_signals}</CardContent></Card>
            )}
            {result.declining_formats?.length ? <Card className="border-red-200 bg-red-50/40 col-span-2"><CardContent className="p-3 text-[12.5px]"><b>⬇️ Düşüşteki formatlar:</b> {result.declining_formats.join(', ')}</CardContent></Card> : null}
            {result.seasonal_opportunities?.length ? <Card className="border-border col-span-2"><CardHeader><CardTitle className="text-[14px]">📅 Sezonluk Fırsatlar</CardTitle></CardHeader><CardContent className="grid grid-cols-3 gap-2 text-[12.5px]">{result.seasonal_opportunities.map((s,i)=><div key={i} className="p-2 rounded border border-border"><b>{s.topic}</b><div className="text-[11px] text-muted-foreground">{s.peak_period}</div>{s.content_idea && <div className="text-[11px] mt-1 italic">💡 {s.content_idea}</div>}</div>)}</CardContent></Card> : null}
          </div>
        </div>
      )}
    </div>
  );
}

function IgCompetitorPage() {
  const [form, setForm] = useState({ competitorHandle: '', niche: '', followerCount: '', engagementRate: '', observations: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function analyze() {
    if (!form.competitorHandle) return toast.error('Rakip handle gir');
    setLoading(true);
    try { const d = await api('instagram/competitor/analyze', form); setResult(d); toast.success('Analiz tamam'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div>
      <PageHeader title="Instagram Rakip Analizi" subtitle="Rakibi anlat, AI derin analiz + geride bırakma stratejisi versin" icon={Target} />
      <Card className="border-border mb-5"><CardContent className="p-4 grid grid-cols-4 gap-3">
        <Input placeholder="@rakiphandle" value={form.competitorHandle} onChange={(e)=>set('competitorHandle',e.target.value)} className="h-10"/>
        <Input placeholder="Niş" value={form.niche} onChange={(e)=>set('niche',e.target.value)} className="h-10"/>
        <Input placeholder="Takipçi (örn: 45K)" value={form.followerCount} onChange={(e)=>set('followerCount',e.target.value)} className="h-10"/>
        <Input placeholder="Etkileşim (örn: 4.2%)" value={form.engagementRate} onChange={(e)=>set('engagementRate',e.target.value)} className="h-10"/>
        <Textarea placeholder="Gözlemlerin: ne tür içerik yayınlıyor, ton, sıkça kullandığı format vs." value={form.observations} onChange={(e)=>set('observations',e.target.value)} className="col-span-3 min-h-[60px]"/>
        <Button onClick={analyze} disabled={loading} className="h-full bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Target className="h-4 w-4 mr-1"/>Analiz Et</>}</Button>
      </CardContent></Card>
      {result && (
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-border col-span-2"><CardContent className="p-5"><div className="text-[10px] uppercase font-semibold text-muted-foreground mb-2">Konumlanma & Strateji</div><div className="text-[14px] mb-2">{result.positioning_analysis}</div><div className="text-[13px] text-muted-foreground">{result.content_strategy}</div></CardContent></Card>
          <Card className="border-emerald-200 bg-emerald-50/30"><CardHeader className="pb-2"><CardTitle className="text-[14px]">✅ Güçlü yönleri</CardTitle></CardHeader><CardContent className="text-[12.5px] space-y-1">{(result.strengths||[]).map((s,i)=><div key={i}>· {s}</div>)}</CardContent></Card>
          <Card className="border-red-200 bg-red-50/30"><CardHeader className="pb-2"><CardTitle className="text-[14px]">❌ Zayıf yönleri</CardTitle></CardHeader><CardContent className="text-[12.5px] space-y-1">{(result.weaknesses||[]).map((s,i)=><div key={i}>· {s}</div>)}</CardContent></Card>
          <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px]">🎯 Yakalanabilir Açıklar</CardTitle></CardHeader><CardContent className="text-[12.5px] space-y-1">{(result.gaps_to_exploit||[]).map((s,i)=><div key={i}>· {s}</div>)}</CardContent></Card>
          <Card className="border-border"><CardHeader className="pb-2"><CardTitle className="text-[14px]">💡 Adapt edilebilir</CardTitle></CardHeader><CardContent className="text-[12.5px] space-y-1">{(result.steal_worthy_ideas||[]).map((s,i)=><div key={i}>· {s}</div>)}</CardContent></Card>
          <Card className="border-fuchsia-200 bg-fuchsia-50/30 col-span-2"><CardHeader className="pb-2"><CardTitle className="text-[15px]">🏆 Geride Bırakma Playbook'u <Badge className="ml-2 bg-fuchsia-600 hover:bg-fuchsia-600">{result.outperform_score}/100</Badge> <span className="ml-2 text-[11px] text-muted-foreground">~{result.outperform_timeline_months} ay</span></CardTitle></CardHeader><CardContent className="text-[13px] space-y-1.5">{(result.differentiation_playbook||[]).map((s,i)=><div key={i} className="flex gap-2"><span className="text-fuchsia-600 font-bold">{i+1}.</span> {s}</div>)}</CardContent></Card>
        </div>
      )}
    </div>
  );
}

function IgClientsPage() {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ id: null, name: '', handle: '', niche: '', monthlyFee: '', status: 'active', notes: '', deliverables: { reels: 4, posts: 8, stories: 20, carousels: 2 } });
  const [dialogOpen, setDialogOpen] = useState(false);
  async function refresh() { const d = await fetch('/api/instagram/clients').then(r=>r.json()); setClients(d.items||[]); }
  useEffect(() => { refresh(); }, []);
  async function save() {
    if (!form.name) return toast.error('İsim gir');
    try { await api('instagram/clients', form); toast.success('Kaydedildi'); setDialogOpen(false); setForm({ id: null, name: '', handle: '', niche: '', monthlyFee: '', status: 'active', notes: '', deliverables: { reels: 4, posts: 8, stories: 20, carousels: 2 } }); refresh(); }
    catch(e) { toast.error(e.message); }
  }
  async function del(id) { if (!confirm('Silinsin mi?')) return; await apiDelete('instagram/clients', id); refresh(); toast.success('Silindi'); }
  function edit(c) { setForm({ ...c, monthlyFee: String(c.monthlyFee||''), deliverables: c.deliverables || { reels: 0, posts: 0, stories: 0, carousels: 0 } }); setDialogOpen(true); }
  const totalMRR = clients.filter(c=>c.status==='active').reduce((s,c)=>s+Number(c.monthlyFee||0),0);
  return (
    <div>
      <PageHeader title="Müşteriler (CRM)" subtitle="Ajans müşterilerini yönet, deliverable ve gelir takibi" icon={Briefcase} actions={
        <Button onClick={()=>{ setForm({ id: null, name:'', handle:'', niche:'', monthlyFee:'', status:'active', notes:'', deliverables:{reels:4,posts:8,stories:20,carousels:2}}); setDialogOpen(true); }} className="bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white hover:opacity-90"><Plus className="h-4 w-4 mr-1"/>Yeni Müşteri</Button>
      }/>
      <div className="grid grid-cols-4 gap-3 mb-5">
        <StatCard icon={Briefcase} label="Toplam" value={clients.length} />
        <StatCard icon={Zap} label="Aktif" value={clients.filter(c=>c.status==='active').length} />
        <StatCard icon={DollarSign} label="MRR" value={`₺${totalMRR.toLocaleString('tr-TR')}`} sub="aylık tekrarlayan" />
        <StatCard icon={TrendingUp} label="Yıllık" value={`₺${(totalMRR*12).toLocaleString('tr-TR')}`} sub="proje edilen" />
      </div>
      {clients.length === 0 ? (
        <EmptyState title="Müşteri yok" subtitle="İlk müşterini eklemek için yukarıdaki butona bas" icon={Briefcase}/>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {clients.map(c => (
            <Card key={c.id} className="border-border">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-fuchsia-500 to-orange-500 text-white flex items-center justify-center font-bold text-[16px]">{(c.name||'?')[0]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2"><CardTitle className="text-[15px] truncate">{c.name}</CardTitle><Badge className={c.status==='active'?'bg-emerald-100 text-emerald-700 hover:bg-emerald-100':'bg-muted text-muted-foreground'}>{c.status}</Badge></div>
                    <div className="text-[12px] text-muted-foreground">@{c.handle || '—'} · {c.niche || 'niş yok'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[16px] font-bold">₺{Number(c.monthlyFee||0).toLocaleString('tr-TR')}</div>
                    <div className="text-[10.5px] text-muted-foreground">/ay</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                  <div className="p-2 rounded-lg bg-muted/40 text-center"><div className="font-bold text-[14px]">{c.deliverables?.reels || 0}</div><div className="text-muted-foreground">Reels</div></div>
                  <div className="p-2 rounded-lg bg-muted/40 text-center"><div className="font-bold text-[14px]">{c.deliverables?.posts || 0}</div><div className="text-muted-foreground">Post</div></div>
                  <div className="p-2 rounded-lg bg-muted/40 text-center"><div className="font-bold text-[14px]">{c.deliverables?.stories || 0}</div><div className="text-muted-foreground">Story</div></div>
                  <div className="p-2 rounded-lg bg-muted/40 text-center"><div className="font-bold text-[14px]">{c.deliverables?.carousels || 0}</div><div className="text-muted-foreground">Carousel</div></div>
                </div>
                {c.notes && <div className="text-[12px] text-muted-foreground mt-3 p-2 rounded bg-muted/30">📝 {c.notes}</div>}
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" className="flex-1" onClick={()=>edit(c)}>Düzenle</Button>
                  <Button size="sm" variant="outline" className="text-red-600" onClick={()=>del(c.id)}><Trash2 className="h-3.5 w-3.5"/></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <div className="space-y-3">
            <h2 className="text-[18px] font-semibold">{form.id ? 'Müşteri Düzenle' : 'Yeni Müşteri'}</h2>
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="İsim (Marka adı)" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})}/>
              <Input placeholder="@handle" value={form.handle} onChange={(e)=>setForm({...form,handle:e.target.value})}/>
              <Input placeholder="Niş" value={form.niche} onChange={(e)=>setForm({...form,niche:e.target.value})}/>
              <Input type="number" placeholder="Aylık ücret (₺)" value={form.monthlyFee} onChange={(e)=>setForm({...form,monthlyFee:e.target.value})}/>
              <Select value={form.status} onValueChange={(v)=>setForm({...form,status:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="active">Aktif</SelectItem><SelectItem value="paused">Duraklatıldı</SelectItem><SelectItem value="ended">Sonlandı</SelectItem></SelectContent></Select>
              <div className="text-[11px] text-muted-foreground self-center">Aylık deliverable ↓</div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['reels','posts','stories','carousels'].map(k=><div key={k}><label className="text-[10px] uppercase text-muted-foreground font-semibold">{k}</label><Input type="number" value={form.deliverables?.[k]||0} onChange={(e)=>setForm({...form,deliverables:{...form.deliverables,[k]:Number(e.target.value)}})}/></div>)}
            </div>
            <Textarea placeholder="Notlar" value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})} className="min-h-[70px]"/>
            <div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={()=>setDialogOpen(false)}>İptal</Button><Button className="flex-1 bg-foreground text-background hover:bg-foreground/90" onClick={save}>Kaydet</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function IgReportPage() {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ clientId: '', clientName: '', month: new Date().toLocaleDateString('tr-TR',{month:'long',year:'numeric'}), metrics: { reach:'', engagement:'', followers_gained:'', reels_views:'' }, highlights: '', challenges: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  useEffect(() => { fetch('/api/instagram/clients').then(r=>r.json()).then(d=>setClients(d.items||[])).catch(()=>{}); }, []);
  async function generate() {
    if (!form.clientName) return toast.error('Müşteri seç veya isim gir');
    setLoading(true);
    try { const d = await api('instagram/report/generate', { clientName: form.clientName, month: form.month, metrics: form.metrics, highlights: form.highlights, challenges: form.challenges }); setResult(d); toast.success('Rapor hazır'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Aylık Müşteri Raporu" subtitle="Metrikleri gir, AI yönetici özeti + strateji önerisiyle profesyonel rapor yazsın" icon={FileText} />
      <Card className="border-border mb-5"><CardContent className="p-4 space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <Select value={form.clientId} onValueChange={(v)=>{ const c = clients.find(x=>x.id===v); setForm(f=>({...f, clientId:v, clientName: c?.name || ''})); }}>
            <SelectTrigger><SelectValue placeholder="Müşteri seç (CRM'den)"/></SelectTrigger>
            <SelectContent>{clients.map(c=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder="veya elle müşteri adı yaz" value={form.clientName} onChange={(e)=>setForm({...form,clientName:e.target.value})}/>
          <Input placeholder="Dönem (örn: Kasım 2025)" value={form.month} onChange={(e)=>setForm({...form,month:e.target.value})}/>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <Input placeholder="Reach (örn: 245K)" value={form.metrics.reach} onChange={(e)=>setForm({...form,metrics:{...form.metrics,reach:e.target.value}})}/>
          <Input placeholder="Engagement (örn: 5.4%)" value={form.metrics.engagement} onChange={(e)=>setForm({...form,metrics:{...form.metrics,engagement:e.target.value}})}/>
          <Input placeholder="Yeni takipçi (+X)" value={form.metrics.followers_gained} onChange={(e)=>setForm({...form,metrics:{...form.metrics,followers_gained:e.target.value}})}/>
          <Input placeholder="Reels izlenme" value={form.metrics.reels_views} onChange={(e)=>setForm({...form,metrics:{...form.metrics,reels_views:e.target.value}})}/>
        </div>
        <Textarea placeholder="Öne çıkanlar (bu ay ne iyi gitti)" value={form.highlights} onChange={(e)=>setForm({...form,highlights:e.target.value})} className="min-h-[60px]"/>
        <Textarea placeholder="Zorluklar (bu ay ne zor oldu)" value={form.challenges} onChange={(e)=>setForm({...form,challenges:e.target.value})} className="min-h-[60px]"/>
        <Button onClick={generate} disabled={loading} className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:opacity-90 h-10">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><FileText className="h-4 w-4 mr-1"/>Rapor Üret</>}</Button>
      </CardContent></Card>
      {result && (
        <Card className="border-border">
          <CardHeader><div className="flex items-center justify-between"><div><CardTitle className="text-[18px]">{form.clientName} — {form.month}</CardTitle><CardDescription>AI destekli performans raporu</CardDescription></div><CopyBtn text={JSON.stringify(result,null,2)} label="JSON kopyala"/></div></CardHeader>
          <CardContent className="space-y-4 text-[13px]">
            <div className="p-4 rounded-lg bg-muted/40 italic">{result.executive_summary}</div>
            {result.key_wins?.length ? <div><div className="font-semibold mb-2">🏆 Öne Çıkan Başarılar</div><div className="grid grid-cols-2 gap-2">{result.key_wins.map((w,i)=><div key={i} className="p-2 rounded border border-emerald-200 bg-emerald-50/30 text-[12.5px]">✓ {w}</div>)}</div></div> : null}
            <div className="grid grid-cols-2 gap-3">{Object.entries(result.kpi_analysis||{}).map(([k,v])=><div key={k} className="p-3 rounded-lg border border-border"><div className="text-[10px] uppercase text-muted-foreground font-semibold">{k}</div><div className="text-[16px] font-bold">{v.value || v.top_post || '—'} {v.change && <span className="text-[12px] text-emerald-600 font-normal">{v.change}</span>}</div><div className="text-[11.5px] text-muted-foreground">{v.insight}</div></div>)}</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/30"><div className="font-semibold mb-1.5">Ne Çalıştı</div>{(result.what_worked||[]).map((w,i)=><div key={i} className="text-[12.5px]">✓ {w}</div>)}</div>
              <div className="p-3 rounded-lg border border-red-200 bg-red-50/30"><div className="font-semibold mb-1.5">Ne Çalışmadı</div>{(result.what_didnt_work||[]).map((w,i)=><div key={i} className="text-[12.5px]">✗ {w}</div>)}</div>
            </div>
            <div className="p-4 rounded-lg border border-fuchsia-200 bg-fuchsia-50/20">
              <div className="font-semibold mb-2">🎯 Gelecek Ay Stratejisi</div>
              <div className="grid grid-cols-2 gap-3 text-[12.5px]">
                <div><b>Odak:</b><ul className="mt-1 space-y-0.5">{(result.next_month_strategy?.focus_areas||[]).map((f,i)=><li key={i}>· {f}</li>)}</ul></div>
                <div><b>Pilarlar:</b><ul className="mt-1 space-y-0.5">{(result.next_month_strategy?.content_pillars||[]).map((f,i)=><li key={i}>· {f}</li>)}</ul></div>
                <div><b>Hedefler:</b><ul className="mt-1 space-y-0.5">{(result.next_month_strategy?.goals||[]).map((f,i)=><li key={i}>· {f}</li>)}</ul></div>
                <div><b>Bütçe:</b> {result.next_month_strategy?.budget_recommendation}</div>
              </div>
            </div>
            <div className="p-4 rounded-lg bg-foreground text-background text-[13px]">{result.closing_message}</div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function IgDmPage() {
  const [form, setForm] = useState({ targetType: 'brand', myService: 'Instagram ajans hizmetleri', tone: 'professional', count: 5 });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function generate() {
    setLoading(true);
    try { const d = await api('instagram/dm/generate', form); setResult(d); toast.success('Şablonlar hazır'); }
    catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="DM Outreach Şablonları" subtitle="Ajans için müşteri bulma / pitching mesaj şablonları" icon={MessageCircle} />
      <Card className="border-border mb-5"><CardContent className="p-4 grid grid-cols-4 gap-3">
        <Select value={form.targetType} onValueChange={(v)=>setForm({...form,targetType:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>
          <SelectItem value="brand">Marka</SelectItem><SelectItem value="creator">Creator</SelectItem><SelectItem value="local_business">Yerel işletme</SelectItem><SelectItem value="ecommerce">E-ticaret</SelectItem>
        </SelectContent></Select>
        <Input placeholder="Hizmetim (kısaca)" value={form.myService} onChange={(e)=>setForm({...form,myService:e.target.value})} className="col-span-2"/>
        <Select value={form.tone} onValueChange={(v)=>setForm({...form,tone:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>
          <SelectItem value="professional">Profesyonel</SelectItem><SelectItem value="casual">Samimi</SelectItem><SelectItem value="direct">Direkt</SelectItem>
        </SelectContent></Select>
        <Button onClick={generate} disabled={loading} className="col-span-4 h-10 bg-foreground text-background hover:bg-foreground/90">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:<><Mail className="h-4 w-4 mr-1"/>Üret</>}</Button>
      </CardContent></Card>
      {result?.templates && (
        <div className="grid grid-cols-2 gap-4">
          {result.templates.map((t,i) => (
            <Card key={i} className="border-border">
              <CardHeader className="pb-2"><div className="flex items-center justify-between"><CardTitle className="text-[14px]">{t.name}</CardTitle><Badge className={t.response_rate_estimate==='yüksek'?'bg-emerald-100 text-emerald-700 hover:bg-emerald-100':'bg-muted'}>{t.response_rate_estimate} cevap</Badge></div></CardHeader>
              <CardContent className="space-y-2.5 text-[12.5px]">
                <div className="p-2 rounded bg-muted/40"><div className="text-[10px] uppercase text-muted-foreground font-semibold">İlk mesaj</div><div className="mt-1"><b>{t.subject_line}</b></div><div className="mt-1">{t.opening}</div><div className="mt-1">{t.body}</div><div className="mt-1 italic">{t.cta}</div><div className="mt-2"><CopyBtn text={`${t.subject_line}\n\n${t.opening}\n\n${t.body}\n\n${t.cta}`} label="Kopyala"/></div></div>
                <div className="p-2 rounded border border-border text-[12px]"><b>Takip 1 (3 gün):</b> {t.follow_up_1}</div>
                <div className="p-2 rounded border border-border text-[12px]"><b>Takip 2 (1 hafta):</b> {t.follow_up_2}</div>
                <div className="text-[11.5px] text-muted-foreground"><b>Kişiselleştirme:</b> {(t.personalization_tips||[]).join(' · ')}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function IgChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  async function send() {
    if (!input.trim()) return;
    const msg = input.trim(); setInput('');
    setMessages(m => [...m, { role: 'user', content: msg }]);
    setLoading(true);
    try {
      const d = await api('instagram/chat', { session_id: sessionId, message: msg });
      setSessionId(d.session_id);
      setMessages(d.messages);
    } catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight); }, [messages]);
  return (
    <div>
      <PageHeader title="Clavis AI · Instagram Modu" subtitle="Reels algoritması, ajans yönetimi, growth hack — Claude Sonnet 4.5" icon={Bot} actions={<Badge className="bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white hover:opacity-90">Instagram · Claude 4.5</Badge>}/>
      <Card className="border-border">
        <CardContent className="p-0">
          <div ref={scrollRef} className="h-[500px] overflow-y-auto p-5 space-y-3">
            {messages.length === 0 && <EmptyState title="Konuşmaya başla" subtitle="Örn: 'kafe için 7 reels fikri', 'ajansımı büyütmek için outreach stratejisi'" icon={Bot}/>}
            {messages.map((m,i) => (
              <div key={i} className={`flex ${m.role==='user'?'justify-end':'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-[13.5px] whitespace-pre-wrap ${m.role==='user'?'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white':'bg-muted'}`}>{m.content}</div>
              </div>
            ))}
            {loading && <div className="flex justify-start"><div className="bg-muted rounded-2xl px-4 py-2.5"><Loader2 className="h-4 w-4 animate-spin"/></div></div>}
          </div>
          <div className="border-t border-border p-3 flex gap-2">
            <Input placeholder="Sorunu yaz…" value={input} onChange={(e)=>setInput(e.target.value)} onKeyDown={(e)=>e.key==='Enter'&&send()} disabled={loading}/>
            <Button onClick={send} disabled={loading||!input.trim()} className="bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white hover:opacity-90"><Send className="h-4 w-4"/></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ============= ROOT ============= */
function App() {
  const [platform, setPlatformState] = useState('yt');
  const [active, setActive] = useState('home');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [channel, setChannel] = useState(null);
  const [favorites, setFavorites] = useState([]);

  // load persisted platform on mount
  useEffect(() => {
    try {
      const p = localStorage.getItem('dk_platform');
      if (p === 'ig' || p === 'yt') {
        setPlatformState(p);
        setActive(p === 'ig' ? 'ig_home' : 'home');
      }
    } catch {}
  }, []);

  function setPlatform(p) {
    setPlatformState(p);
    try { localStorage.setItem('dk_platform', p); } catch {}
    setActive(p === 'ig' ? 'ig_home' : 'home');
  }

  async function refreshChannel() {
    try { const r = await fetch('/api/settings/channel'); const d = await r.json(); setChannel(d.channel); } catch {}
  }
  async function refreshFavorites() {
    try { const r = await fetch('/api/favorites'); const d = await r.json(); setFavorites(d.items || []); } catch {}
  }
  useEffect(() => { refreshChannel(); refreshFavorites(); }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmdOpen(o => !o); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const activeNav = platform === 'ig' ? NAV_IG : NAV_YT;
  const flat = activeNav.flatMap(g => g.items);
  const currentLabel = flat.find(x => x.key === active)?.label || (platform==='ig'?'Instagram':'YouTube');

  function renderPage() {
    // Instagram pages
    if (platform === 'ig') {
      switch (active) {
        case 'ig_home': return <IgHomePage setActive={setActive} />;
        case 'ig_chat': return <IgChatPage />;
        case 'ig_discover': return <IgDiscoverPage />;
        case 'ig_reels': return <IgReelsPage />;
        case 'ig_caption': return <IgCaptionPage />;
        case 'ig_carousel': return <IgCarouselPage />;
        case 'ig_story': return <IgStoryPage />;
        case 'ig_bio': return <IgBioPage />;
        case 'ig_hashtags': return <IgHashtagsPage />;
        case 'ig_trends': return <IgTrendsPage />;
        case 'ig_audio': return <IgAudioPage />;
        case 'ig_competitor': return <IgCompetitorPage />;
        case 'ig_clients': return <IgClientsPage />;
        case 'ig_report': return <IgReportPage />;
        case 'ig_dm': return <IgDmPage />;
        // shared with YT
        case 'calendar': return <CalendarPage />;
        case 'favorites': return <FavoritesPage favorites={favorites} refreshFavorites={refreshFavorites} />;
        case 'prompts': return <PromptsPage />;
        case 'assets': return <AssetsPage />;
        case 'history': return <HistoryPage />;
        case 'apikeys': return <ApiKeysPage />;
        case 'settings': return <SettingsPage channel={channel} refreshChannel={refreshChannel} />;
        default: return <IgHomePage setActive={setActive} />;
      }
    }
    // YouTube pages
    switch (active) {
      case 'home': return <HomePage setActive={setActive} channel={channel} refreshChannel={refreshChannel} />;
      case 'chat': return <ChatPage channel={channel} />;
      case 'ideas': return <StrategistPage connectedChannel={channel} favorites={favorites} refreshFavorites={refreshFavorites} />;
      case 'shorts': return <ShortsPage />;
      case 'script': return <ScriptPage />;
      case 'seo': return <SeoPage />;
      case 'automations': return <AutomationsPage />;
      case 'watermark': return <WatermarkPage />;
      case 'trends': return <TrendsPage />;
      case 'analytics': return <AnalyticsPage title="Kanal Analizi" subtitle="Herhangi bir kanalı gerçek YouTube verisiyle analiz et" endpoint="analytics/channel" />;
      case 'deep': return <DeepAnalyticsPage channel={channel} />;
      case 'competitor': return <AnalyticsPage title="Rakip Analizi" subtitle="Rakip kanalları incele, geride bırakma stratejisi al" endpoint="competitor/analyze" />;
      case 'revenue': return <RevenuePage channel={channel} />;
      case 'calendar': return <CalendarPage />;
      case 'favorites': return <FavoritesPage favorites={favorites} refreshFavorites={refreshFavorites} />;
      case 'prompts': return <PromptsPage />;
      case 'assets': return <AssetsPage />;
      case 'history': return <HistoryPage />;
      case 'apikeys': return <ApiKeysPage />;
      case 'settings': return <SettingsPage channel={channel} refreshChannel={refreshChannel} />;
      default: return <HomePage setActive={setActive} channel={channel} refreshChannel={refreshChannel} />;
    }
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative min-h-screen flex bg-background">
        <Sidebar active={active} setActive={setActive} channel={channel} platform={platform} setPlatform={setPlatform} />
        <main className="flex-1 min-w-0 relative">
          <TopBar onCmdK={() => setCmdOpen(true)} section={currentLabel} />
          <div className="px-8 py-6">
            <AnimatePresence mode="wait">
              <motion.div key={platform+'-'+active} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
          <CommandInput placeholder="Araç ara veya git…" />
          <CommandList>
            <CommandEmpty>Sonuç yok</CommandEmpty>
            {activeNav.map(g => (
              <CommandGroup key={g.group} heading={g.group}>
                {g.items.map(it => {
                  const Icon = it.icon;
                  return (
                    <CommandItem key={it.key} onSelect={() => { setActive(it.key); setCmdOpen(false); }}>
                      <Icon className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{it.label}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </CommandDialog>
      </div>
    </TooltipProvider>
  );
}

export default App;
