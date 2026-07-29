'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Home, Sparkles, Download, Eraser, Scissors, Lightbulb, TrendingUp, BarChart3,
  Search, Bookmark, FolderOpen, History, Bot, KeyRound, Settings, Bell, Zap,
  ChevronRight, Loader2, ArrowUpRight, Wand2, Youtube, Copy, Check, Filter, Star,
  Calendar, DollarSign, Send, MessageSquare, Cpu, Type, Users, Flame, Eye, Rocket,
  ExternalLink, Plus, Trash2, Play, Link as LinkIcon, StarOff, Clock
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
const NAV = [
  { group: 'Ana', items: [
    { key: 'home', label: 'Ana Sayfa', icon: Home },
    { key: 'chat', label: 'AI Asistan', icon: Bot, badge: 'YENİ' },
  ]},
  { group: 'Üretim', items: [
    { key: 'ideas', label: 'İçerik Stratejisti', icon: Lightbulb, badge: 'PRO' },
    { key: 'shorts', label: 'Shorts Üretici', icon: Scissors, badge: 'GEMINI' },
    { key: 'script', label: 'Senaryo Yazarı', icon: Type },
    { key: 'seo', label: 'SEO Üretici', icon: Search },
    { key: 'automations', label: 'Otomatik Metadata', icon: Cpu },
  ]},
  { group: 'Video', items: [
    { key: 'downloads', label: 'Video İndir', icon: Download, badge: 'CANLI' },
    { key: 'watermark', label: 'Filigran Sil', icon: Eraser, badge: 'AI' },
    { key: 'enhancer', label: 'Video/Görsel Büyütücü', icon: Rocket },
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
function Sidebar({ active, setActive, channel }) {
  return (
    <aside className="w-[260px] shrink-0 h-screen sticky top-0 flex flex-col border-r border-border bg-sidebar z-20">
      <div className="px-4 pt-4 pb-3 flex items-center gap-2.5">
        <div className="relative h-9 w-9 rounded-xl overflow-hidden ring-1 ring-border">
          <img src="/logo.jpg" alt="@Dorukkozkn" className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col leading-tight min-w-0">
          <span className="text-[14.5px] font-semibold tracking-tight truncate">@Dorukkozkn</span>
          <span className="text-[11px] text-muted-foreground truncate">{channel ? channel.title : 'Bağlı değil'}</span>
        </div>
        <div className="ml-auto rounded-md bg-muted px-1.5 py-0.5 text-[10px] mono text-muted-foreground border border-border">⌘K</div>
      </div>

      <ScrollArea className="flex-1 px-2">
        <div className="pb-6 space-y-4">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="px-3 pt-2 pb-1 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground/70 font-semibold">{g.group}</div>
              <div className="space-y-0.5">
                {g.items.map((it) => {
                  const Icon = it.icon;
                  const isActive = active === it.key;
                  return (
                    <button
                      key={it.key}
                      onClick={() => setActive(it.key)}
                      className={`group w-full flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/85 hover:bg-sidebar-accent/60'}`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-foreground' : 'text-muted-foreground'}`} strokeWidth={2} />
                      <span className="truncate">{it.label}</span>
                      {it.badge && (
                        <span className={`ml-auto text-[9.5px] px-1.5 py-0.5 rounded font-semibold ${it.badge === 'PRO' ? 'bg-foreground text-background' : it.badge === 'GEMINI' ? 'bg-sky-100 text-sky-700' : 'bg-emerald-100 text-emerald-700'}`}>{it.badge}</span>
                      )}
                    </button>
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
      <button onClick={onCmdK} className="ml-auto flex items-center gap-2 h-9 px-3 rounded-lg border border-border hover:bg-muted/60 transition text-[13px] text-muted-foreground w-[320px]">
        <Search className="h-4 w-4" />
        <span>Ara veya komut çalıştır…</span>
        <div className="ml-auto flex items-center gap-1">
          <kbd className="h-5 px-1.5 rounded bg-muted text-[10px] mono">⌘</kbd>
          <kbd className="h-5 px-1.5 rounded bg-muted text-[10px] mono">K</kbd>
        </div>
      </button>
      <button className="h-9 w-9 rounded-lg border border-border flex items-center justify-center hover:bg-muted/60 relative">
        <Bell className="h-4 w-4" />
      </button>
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
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
          <Icon className="h-4 w-4 text-foreground/70" />
        </div>
      </div>
      <div className="text-[12.5px] text-muted-foreground">{label}</div>
      <div className="text-[24px] font-semibold tracking-tight mt-0.5">{value}</div>
      {sub && <div className="text-[11.5px] text-muted-foreground mt-1">{sub}</div>}
    </div>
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
    const phases = ['Kanal çözülüyor…', 'Son 30 video analiz ediliyor…', 'GPT-4o desenleri buluyor…', 'Fikirler puanlanıyor…'];
    let p = 0;
    setPhase(phases[0]);
    const timer = setInterval(() => { p = Math.min(p+1, phases.length-1); setPhase(phases[p]); }, 8000);
    try {
      const d = await api('strategist/generate', { channelInput, count: Number(count), focus });
      setResult(d);
      toast.success(`${d.result?.ideas?.length || 0} fikir üretildi`);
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
      <PageHeader title="AI Asistan" subtitle="Kanalını bilen kişisel yardımcın" icon={Bot} />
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

/* ============= ROOT ============= */
function App() {
  const [active, setActive] = useState('home');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [channel, setChannel] = useState(null);
  const [favorites, setFavorites] = useState([]);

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

  const flat = NAV.flatMap(g => g.items);
  const currentLabel = flat.find(x => x.key === active)?.label || 'Ana Sayfa';

  function renderPage() {
    switch (active) {
      case 'home': return <HomePage setActive={setActive} channel={channel} refreshChannel={refreshChannel} />;
      case 'chat': return <ChatPage channel={channel} />;
      case 'ideas': return <StrategistPage connectedChannel={channel} favorites={favorites} refreshFavorites={refreshFavorites} />;
      case 'shorts': return <ShortsPage />;
      case 'script': return <ScriptPage />;
      case 'seo': return <SeoPage />;
      case 'automations': return <AutomationsPage />;
      case 'downloads': return <DownloadsPage />;
      case 'watermark': return <WatermarkPage />;
      case 'enhancer': return <EnhancerPage />;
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
        <Sidebar active={active} setActive={setActive} channel={channel} />
        <main className="flex-1 min-w-0 relative">
          <TopBar onCmdK={() => setCmdOpen(true)} section={currentLabel} />
          <div className="px-8 py-6">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
          <CommandInput placeholder="Araç ara veya git…" />
          <CommandList>
            <CommandEmpty>Sonuç yok</CommandEmpty>
            {NAV.map(g => (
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
