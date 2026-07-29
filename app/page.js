'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  LayoutDashboard, Sparkles, Download, Eraser, Video, Scissors, Image as ImageIcon,
  Lightbulb, TrendingUp, BarChart3, Search, Bookmark, FolderOpen, History, Bot,
  KeyRound, Settings, Bell, Command, Zap, ChevronRight, Loader2, ArrowUpRight,
  Wand2, PlayCircle, Youtube, Copy, Check, Filter, Star, Calendar, DollarSign, Send,
  MessageSquare, Cpu, Waves, Type, Users, Flame, Eye, Rocket, ExternalLink, ListChecks, Radio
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
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from '@/components/ui/command';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent } from '@/components/ui/dialog';

/* ---------------- Nav Config ---------------- */
const NAV = [
  { group: 'Main', items: [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'studio', label: 'AI Studio', icon: Sparkles },
    { key: 'chat', label: 'AI Assistant', icon: Bot, badge: 'NEW' },
  ]},
  { group: 'Create', items: [
    { key: 'ideas', label: 'AI Content Strategist', icon: Lightbulb, badge: 'PRO' },
    { key: 'shorts', label: 'Shorts Generator', icon: Scissors },
    { key: 'thumbnail', label: 'Thumbnail Studio', icon: ImageIcon },
    { key: 'script', label: 'AI Script Writer', icon: Type },
    { key: 'seo', label: 'SEO Generator', icon: Search },
  ]},
  { group: 'Video', items: [
    { key: 'downloads', label: 'Downloads', icon: Download },
    { key: 'watermark', label: 'Remove Watermark', icon: Eraser },
    { key: 'enhancer', label: 'Video Enhancer', icon: Waves },
    { key: 'editor', label: 'Video Editor', icon: Video },
    { key: 'captions', label: 'Caption Generator', icon: MessageSquare },
  ]},
  { group: 'Grow', items: [
    { key: 'trends', label: 'Trend Explorer', icon: TrendingUp },
    { key: 'analytics', label: 'Channel Analytics', icon: BarChart3 },
    { key: 'competitor', label: 'Competitor Intel', icon: Users },
    { key: 'revenue', label: 'Revenue', icon: DollarSign },
    { key: 'calendar', label: 'Idea Calendar', icon: Calendar },
  ]},
  { group: 'Library', items: [
    { key: 'prompts', label: 'Prompt Library', icon: Bookmark },
    { key: 'assets', label: 'Assets', icon: FolderOpen },
    { key: 'history', label: 'History', icon: History },
    { key: 'automations', label: 'Automations', icon: Cpu },
  ]},
  { group: 'System', items: [
    { key: 'apikeys', label: 'API Keys', icon: KeyRound },
    { key: 'settings', label: 'Settings', icon: Settings },
  ]},
];

/* ---------------- Sidebar ---------------- */
function Sidebar({ active, setActive }) {
  return (
    <aside className="w-[260px] shrink-0 h-screen sticky top-0 flex flex-col border-r border-border/60 bg-sidebar/40 backdrop-blur-xl z-20">
      <div className="px-5 pt-5 pb-4 flex items-center gap-2.5">
        <div className="relative h-9 w-9 rounded-xl grad-primary flex items-center justify-center shadow-lg shadow-primary/30">
          <Sparkles className="h-4 w-4 text-white" strokeWidth={2.5} />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[15px] font-semibold tracking-tight">CreatorOS</span>
          <span className="text-[11px] text-muted-foreground">v1.0 · Pro</span>
        </div>
        <div className="ml-auto rounded-md bg-muted/60 px-1.5 py-0.5 text-[10px] mono text-muted-foreground border border-border/60">⌘K</div>
      </div>

      <ScrollArea className="flex-1 px-2.5">
        <div className="pb-6 space-y-5">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="px-3 pt-2 pb-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground/70 font-semibold">{g.group}</div>
              <div className="space-y-0.5">
                {g.items.map((it) => {
                  const Icon = it.icon;
                  const isActive = active === it.key;
                  return (
                    <button
                      key={it.key}
                      onClick={() => setActive(it.key)}
                      className={`group w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition-all
                        ${isActive
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
                          : 'text-sidebar-foreground/85 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'}`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} strokeWidth={2} />
                      <span className="truncate">{it.label}</span>
                      {it.badge && (
                        <span className={`ml-auto text-[9.5px] px-1.5 py-0.5 rounded font-semibold ${it.badge === 'PRO' ? 'bg-primary/15 text-primary' : 'bg-emerald-500/15 text-emerald-400'}`}>{it.badge}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-border/60">
        <div className="glass rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Credits</span><span className="text-foreground font-medium">9,842 / 10K</span>
          </div>
          <Progress value={98} className="h-1.5" />
          <Button size="sm" className="w-full h-8 text-[12px] grad-primary text-white border-0 hover:opacity-90">
            <Zap className="h-3.5 w-3.5 mr-1.5" /> Upgrade Plan
          </Button>
        </div>
      </div>
    </aside>
  );
}

/* ---------------- Top Bar ---------------- */
function TopBar({ onCmdK, section }) {
  return (
    <div className="sticky top-0 z-30 h-[58px] flex items-center gap-3 px-6 border-b border-border/60 bg-background/60 backdrop-blur-xl">
      <div className="text-[13px] text-muted-foreground flex items-center gap-1.5">
        <span>CreatorOS</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">{section}</span>
      </div>
      <button onClick={onCmdK} className="ml-auto flex items-center gap-2 h-9 px-3 rounded-lg glass hover:bg-muted/60 transition text-[13px] text-muted-foreground w-[320px]">
        <Search className="h-4 w-4" />
        <span>Search anything…</span>
        <div className="ml-auto flex items-center gap-1">
          <kbd className="h-5 px-1.5 rounded bg-muted text-[10px] mono">⌘</kbd>
          <kbd className="h-5 px-1.5 rounded bg-muted text-[10px] mono">K</kbd>
        </div>
      </button>
      <Tooltip>
        <TooltipTrigger asChild>
          <button className="h-9 w-9 rounded-lg glass flex items-center justify-center hover:bg-muted/60 relative">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
          </button>
        </TooltipTrigger>
        <TooltipContent>Notifications</TooltipContent>
      </Tooltip>
      <div className="h-9 flex items-center gap-2 px-3 rounded-lg glass">
        <Zap className="h-3.5 w-3.5 text-amber-400" />
        <span className="text-[12.5px] font-medium">9,842</span>
        <span className="text-[11px] text-muted-foreground">credits</span>
      </div>
      <Avatar className="h-9 w-9 ring-1 ring-border">
        <AvatarImage src="https://api.dicebear.com/8.x/notionists/svg?seed=Creator" />
        <AvatarFallback>CR</AvatarFallback>
      </Avatar>
    </div>
  );
}

/* ---------------- Reusable ---------------- */
function StatCard({ icon: Icon, label, value, delta, spark }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-2xl glass card-elev p-5 noise">
      <div className="flex items-center justify-between mb-4 relative">
        <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          <Icon className="h-4 w-4" />
        </div>
        {delta && <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-0.5"><ArrowUpRight className="h-3 w-3" />{delta}</span>}
      </div>
      <div className="text-[13px] text-muted-foreground">{label}</div>
      <div className="text-[26px] font-semibold tracking-tight mt-0.5">{value}</div>
      {spark}
    </motion.div>
  );
}

function Sparkline({ values = [], color = 'hsl(var(--primary))' }) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const w = 140, h = 36;
  const pts = values.map((v, i) => {
    const x = (i / Math.max(values.length - 1, 1)) * w;
    const y = h - ((v - min) / Math.max(max - min, 1)) * h;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-8 mt-3">
      <defs>
        <linearGradient id={`sg-${color}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={pts} />
      <polygon fill={`url(#sg-${color})`} points={`0,${h} ${pts} ${w},${h}`} />
    </svg>
  );
}

function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <div className="flex items-start gap-4 mb-6">
      {Icon && (
        <div className="h-11 w-11 rounded-2xl grad-primary flex items-center justify-center shadow-lg shadow-primary/25">
          <Icon className="h-5 w-5 text-white" />
        </div>
      )}
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-[13.5px] text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="ml-auto flex items-center gap-2">{actions}</div>
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function DashboardPage({ setActive }) {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    fetch('/api/dashboard/stats').then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  return (
    <div>
      <PageHeader
        title="Good evening, Creator"
        subtitle="Here's what's happening across your creator OS"
        icon={LayoutDashboard}
        actions={
          <Button onClick={() => setActive('ideas')} className="grad-primary text-white border-0 hover:opacity-90">
            <Wand2 className="h-4 w-4 mr-2" /> Generate Ideas
          </Button>
        }
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard icon={Sparkles} label="AI Generations Today" value={stats?.today?.generations ?? '—'} delta="+24%" spark={<Sparkline values={[3,4,6,5,8,7,10,12,11,14]} />} />
        <StatCard icon={Download} label="Downloads Today" value={stats?.today?.downloads ?? 0} delta="+8%" spark={<Sparkline values={[1,2,1,3,4,2,5,4,6,7]} color="hsl(199 89% 60%)" />} />
        <StatCard icon={Zap} label="Credits Left" value={(stats?.today?.credits ?? 9842).toLocaleString()} spark={<Sparkline values={[10,9.8,9.6,9.5,9.3,9.1,9,8.9,8.7,8.4]} color="hsl(38 92% 60%)" />} />
        <StatCard icon={FolderOpen} label="Storage Used" value={`${stats?.usage?.storage ?? 12.4} GB`} spark={<Sparkline values={[8,9,10,10,11,11,12,12,12,12.4]} color="hsl(142 71% 55%)" />} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card className="col-span-2 glass card-elev border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-[15px] font-semibold">Recent Projects</CardTitle>
                <CardDescription className="text-[12.5px]">Latest work across your channel</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-[12px] h-7">View all <ChevronRight className="h-3 w-3 ml-1" /></Button>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-3">
            {[
              { title: '10 Hidden AI Features', tag: 'Script', hue: 265 },
              { title: 'Thumbnail A/B Test', tag: 'Thumbnail', hue: 199 },
              { title: 'Ideas · Tech Niche', tag: 'Strategy', hue: 142 },
              { title: 'Short · Coding Hacks', tag: 'Short', hue: 38 },
              { title: 'SEO · GPT-5 tutorial', tag: 'SEO', hue: 340 },
              { title: 'Watermark clean batch', tag: 'Video', hue: 220 },
            ].map((p, i) => (
              <div key={i} className="group rounded-xl overflow-hidden border border-border/50 hover:border-primary/40 transition cursor-pointer">
                <div className="aspect-video relative overflow-hidden" style={{ background: `linear-gradient(135deg, hsl(${p.hue} 80% 55% / 0.35), hsl(${p.hue+40} 80% 55% / 0.15))` }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <PlayCircle className="absolute inset-0 m-auto h-8 w-8 text-white/80 group-hover:scale-110 transition" />
                  <Badge variant="secondary" className="absolute top-2 left-2 text-[10px] h-5 bg-black/40 backdrop-blur border-0 text-white">{p.tag}</Badge>
                </div>
                <div className="p-2.5">
                  <div className="text-[12.5px] font-medium truncate">{p.title}</div>
                  <div className="text-[10.5px] text-muted-foreground mt-0.5">Edited 2h ago</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass card-elev border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-[15px] font-semibold">Most Used Tools</CardTitle>
            <CardDescription className="text-[12.5px]">Your top workflows this week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(stats?.topTools || [
              { name: 'AI Content Strategist', usage: 82 },
              { name: 'AI Chat Assistant', usage: 54 },
              { name: 'Thumbnail Studio', usage: 41 },
              { name: 'SEO Generator', usage: 33 },
              { name: 'Shorts Generator', usage: 27 },
            ]).map((t, i) => (
              <div key={i}>
                <div className="flex items-center justify-between text-[12.5px] mb-1">
                  <span className="text-foreground/90">{t.name}</span>
                  <span className="text-muted-foreground mono text-[11px]">{t.usage}%</span>
                </div>
                <Progress value={t.usage} className="h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="glass card-elev border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" />
              <CardTitle className="text-[14.5px]">Latest Trends</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {['AI agents for creators','Vibe coding on YouTube','Faceless channels 2025','Ghibli-style Sora edits','Long-form vs Shorts 2025'].map((t,i)=>(
              <div key={i} className="flex items-center justify-between text-[12.5px] py-1.5 border-b border-border/40 last:border-0">
                <span className="truncate">{t}</span>
                <Badge variant="secondary" className="text-[10px] h-5 bg-emerald-500/10 text-emerald-400 border-0">+{120+i*40}%</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass card-elev border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-primary" />
              <CardTitle className="text-[14.5px]">Processing Queue</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6">
              <div className="h-10 w-10 rounded-full grad-primary opacity-60 mx-auto flex items-center justify-center mb-2">
                <Check className="h-5 w-5 text-white" />
              </div>
              <div className="text-[12.5px] text-muted-foreground">All clear · Queue empty</div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass card-elev border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Rocket className="h-4 w-4 text-sky-400" />
              <CardTitle className="text-[14.5px]">Recommended</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {[
              { t: 'Generate 50 ideas from your channel', a: 'ideas' },
              { t: 'Analyze a competitor channel', a: 'competitor' },
              { t: 'Explore exploding keywords', a: 'trends' },
              { t: 'Ask AI why views dropped', a: 'chat' },
            ].map((r,i)=>(
              <button key={i} onClick={()=>setActive(r.a)} className="w-full text-left text-[12.5px] py-2 px-2.5 rounded-lg hover:bg-muted/50 flex items-center gap-2 transition">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="flex-1">{r.t}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* ---------------- AI Content Strategist (FLAGSHIP) ---------------- */
function StrategistPage() {
  const [channelInput, setChannelInput] = useState('');
  const [count, setCount] = useState('25');
  const [focus, setFocus] = useState('');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('');
  const [result, setResult] = useState(null);
  const [channelPreview, setChannelPreview] = useState(null);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [sortBy, setSortBy] = useState('overall');
  const [filter, setFilter] = useState('');

  async function previewChannel() {
    if (!channelInput.trim()) return;
    try {
      const r = await fetch('/api/youtube/channel', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: channelInput }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setChannelPreview(d.channel);
      toast.success(`Loaded ${d.channel.title}`);
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function generate() {
    if (!channelInput.trim()) return toast.error('Enter a YouTube channel');
    setLoading(true);
    setResult(null);
    setPhase('Resolving channel…');
    try {
      await new Promise(r => setTimeout(r, 400));
      setPhase('Fetching recent videos & metadata…');
      await new Promise(r => setTimeout(r, 400));
      setPhase('Analyzing patterns with GPT-4o…');

      const r = await fetch('/api/strategist/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelInput, count: Number(count), focus }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setResult(d);
      toast.success(`Generated ${d.result?.ideas?.length || 0} ranked ideas`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
      setPhase('');
    }
  }

  const ideas = useMemo(() => {
    let arr = result?.result?.ideas || [];
    if (filter.trim()) arr = arr.filter(i => (i.title || '').toLowerCase().includes(filter.toLowerCase()));
    return [...arr].sort((a, b) => (b.scores?.[sortBy] || 0) - (a.scores?.[sortBy] || 0));
  }, [result, sortBy, filter]);

  return (
    <div>
      <PageHeader
        title="AI Content Strategist"
        subtitle="Analyze any channel, then generate ranked, ready-to-shoot video ideas"
        icon={Lightbulb}
        actions={
          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
            <Sparkles className="h-3 w-3 mr-1" /> Powered by GPT-4o
          </Badge>
        }
      />

      <Card className="glass-strong card-elev border-border/50 mb-6 overflow-hidden">
        <CardContent className="p-5">
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-6 relative">
              <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500" />
              <Input
                placeholder="Paste YouTube channel URL, @handle, or channel ID"
                value={channelInput}
                onChange={(e) => setChannelInput(e.target.value)}
                onBlur={previewChannel}
                onKeyDown={(e) => e.key === 'Enter' && previewChannel()}
                className="pl-9 h-11 bg-background/60 border-border/60"
              />
            </div>
            <div className="col-span-6 md:col-span-2">
              <Select value={count} onValueChange={setCount}>
                <SelectTrigger className="h-11 bg-background/60 border-border/60"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 ideas</SelectItem>
                  <SelectItem value="25">25 ideas</SelectItem>
                  <SelectItem value="50">50 ideas</SelectItem>
                  <SelectItem value="100">100 ideas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-6 md:col-span-2">
              <Input placeholder="Focus (optional)" value={focus} onChange={(e) => setFocus(e.target.value)} className="h-11 bg-background/60 border-border/60" />
            </div>
            <div className="col-span-12 md:col-span-2">
              <Button onClick={generate} disabled={loading} className="h-11 w-full grad-primary text-white border-0 hover:opacity-90 font-medium">
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
                {loading ? 'Analyzing…' : 'Generate'}
              </Button>
            </div>
          </div>

          {channelPreview && !loading && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/50">
              <img src={channelPreview.thumbnail} alt="" className="h-10 w-10 rounded-full" />
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium truncate">{channelPreview.title}</div>
                <div className="text-[11.5px] text-muted-foreground">
                  {(channelPreview.subscribers/1e6).toFixed(2)}M subs · {(channelPreview.views/1e9).toFixed(2)}B views · {channelPreview.videoCount} videos
                </div>
              </div>
              <a href={`https://youtube.com/channel/${channelPreview.id}`} target="_blank" rel="noreferrer" className="ml-auto text-muted-foreground hover:text-foreground"><ExternalLink className="h-4 w-4" /></a>
            </motion.div>
          )}

          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-4 rounded-xl bg-muted/30 border border-border/50">
              <div className="flex items-center gap-3">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-[13px]">{phase}</span>
              </div>
              <div className="mt-3 h-1 rounded-full overflow-hidden bg-muted">
                <div className="h-full grad-primary shimmer" style={{ width: '65%' }} />
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {result && (
        <>
          <div className="grid grid-cols-4 gap-4 mb-6">
            <Card className="col-span-4 md:col-span-2 glass card-elev border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-[14.5px] flex items-center gap-2"><Cpu className="h-4 w-4 text-primary" /> Channel DNA</CardTitle>
              </CardHeader>
              <CardContent className="text-[13px] text-foreground/85 leading-relaxed">
                {result.result?.analysis?.channel_dna}
              </CardContent>
            </Card>
            <Card className="col-span-4 md:col-span-1 glass card-elev border-border/50">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Winning Patterns</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {(result.result?.analysis?.winning_patterns || []).map((p, i) => (
                  <div key={i} className="flex items-start gap-2 text-[12.5px]"><Check className="h-3.5 w-3.5 text-emerald-400 mt-0.5 shrink-0" /><span>{p}</span></div>
                ))}
              </CardContent>
            </Card>
            <Card className="col-span-4 md:col-span-1 glass card-elev border-border/50">
              <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Opportunities</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {(result.result?.analysis?.gaps_and_opportunities || []).map((p, i) => (
                  <div key={i} className="flex items-start gap-2 text-[12.5px]"><Star className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" /><span>{p}</span></div>
                ))}
                <Separator className="my-2" />
                <div className="text-[11.5px] text-muted-foreground">Best upload window</div>
                <div className="text-[12.5px] font-medium">{result.result?.analysis?.best_upload_window}</div>
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-[18px] font-semibold tracking-tight">Ranked Ideas · <span className="text-muted-foreground font-normal">{ideas.length}</span></h2>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative">
                <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input value={filter} onChange={(e)=>setFilter(e.target.value)} placeholder="Filter titles" className="h-9 pl-8 w-[200px] bg-background/60" />
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-9 w-[160px] bg-background/60"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="overall">Sort: Overall</SelectItem>
                  <SelectItem value="virality">Virality</SelectItem>
                  <SelectItem value="growth">Growth</SelectItem>
                  <SelectItem value="rpm">RPM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {ideas.map((idea, i) => (
              <IdeaCard key={i} idea={idea} onOpen={() => setSelectedIdea(idea)} />
            ))}
          </div>

          <Dialog open={!!selectedIdea} onOpenChange={(o) => !o && setSelectedIdea(null)}>
            <DialogContent className="max-w-3xl glass-strong border-border/60">
              {selectedIdea && <IdeaDetail idea={selectedIdea} />}
            </DialogContent>
          </Dialog>
        </>
      )}

      {!result && !loading && (
        <EmptyIllustration
          title="Paste a channel to see the magic"
          subtitle="Try @mkbhd, @veritasium, or any YouTube URL"
          onDemo={() => setChannelInput('@mkbhd')}
        />
      )}
    </div>
  );
}

function EmptyIllustration({ title, subtitle, onDemo }) {
  return (
    <div className="rounded-3xl border border-dashed border-border/60 p-16 text-center relative overflow-hidden">
      <div className="absolute inset-0 grad-primary opacity-[0.06]" />
      <div className="relative">
        <div className="h-16 w-16 mx-auto rounded-2xl grad-primary opacity-70 flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
          <Sparkles className="h-7 w-7 text-white" />
        </div>
        <h3 className="text-[19px] font-semibold tracking-tight">{title}</h3>
        <p className="text-[13.5px] text-muted-foreground mt-1">{subtitle}</p>
        {onDemo && <Button onClick={onDemo} variant="secondary" className="mt-5">Try @mkbhd</Button>}
      </div>
    </div>
  );
}

function ScoreBar({ label, value, color }) {
  const map = {
    primary: 'bg-primary',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    sky: 'bg-sky-500',
    rose: 'bg-rose-500',
  };
  return (
    <div>
      <div className="flex items-center justify-between text-[10.5px] mb-0.5">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium mono">{value}</span>
      </div>
      <div className="h-1 rounded-full bg-muted overflow-hidden">
        <div className={`h-full ${map[color]} rounded-full`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function IdeaCard({ idea, onOpen }) {
  const s = idea.scores || {};
  return (
    <motion.button
      onClick={onOpen}
      whileHover={{ y: -2 }}
      className="text-left rounded-2xl glass card-elev border border-border/50 p-4 hover:border-primary/40 transition group"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="text-[13.5px] font-semibold leading-snug line-clamp-2 flex-1">{idea.title}</div>
        <div className="shrink-0 h-9 w-9 rounded-lg grad-primary text-white text-[13px] font-bold flex items-center justify-center">
          {s.overall ?? '—'}
        </div>
      </div>
      <div className="text-[11.5px] text-muted-foreground line-clamp-2 mb-3">{idea.hook}</div>
      <div className="grid grid-cols-5 gap-1.5 mb-3">
        <ScoreBar label="Vir" value={s.virality || 0} color="primary" />
        <ScoreBar label="Grw" value={s.growth || 0} color="emerald" />
        <ScoreBar label="RPM" value={s.rpm || 0} color="amber" />
        <ScoreBar label="LowC" value={100 - (s.competition || 0)} color="sky" />
        <ScoreBar label="Ez" value={100 - (s.difficulty || 0)} color="rose" />
      </div>
      <div className="flex items-center gap-3 text-[10.5px] text-muted-foreground mono">
        <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{(idea.estimates?.views_30d || 0).toLocaleString()}</span>
        <span className="flex items-center gap-1"><Users className="h-3 w-3" />+{(idea.estimates?.subscribers_30d || 0).toLocaleString()}</span>
        <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />${(idea.estimates?.revenue_usd_30d || 0).toLocaleString()}</span>
        <ChevronRight className="h-3.5 w-3.5 ml-auto text-muted-foreground/60 group-hover:translate-x-0.5 transition" />
      </div>
    </motion.button>
  );
}

function CopyBtn({ text, label = 'Copy' }) {
  const [c, setC] = useState(false);
  return (
    <Button variant="ghost" size="sm" className="h-7 text-[11.5px]" onClick={() => {
      navigator.clipboard.writeText(String(text || '')); setC(true); setTimeout(() => setC(false), 1400);
      toast.success('Copied to clipboard');
    }}>
      {c ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}{label}
    </Button>
  );
}

function IdeaDetail({ idea }) {
  return (
    <div className="max-h-[75vh] overflow-y-auto pr-1">
      <div className="flex items-start gap-3 mb-4">
        <div className="h-11 w-11 rounded-2xl grad-primary text-white text-[16px] font-bold flex items-center justify-center shrink-0">
          {idea.scores?.overall ?? '—'}
        </div>
        <div className="flex-1">
          <div className="text-[19px] font-semibold tracking-tight leading-tight">{idea.title}</div>
          <div className="text-[12px] text-muted-foreground mt-1">{idea.expected_audience} · Best upload: {idea.best_upload_time}</div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-3 mb-5">
        {['virality','growth','rpm','competition','difficulty'].map((k)=>(
          <div key={k} className="rounded-xl bg-muted/40 border border-border/50 p-3">
            <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{k === 'competition' ? 'Low Comp' : k === 'difficulty' ? 'Easy' : k}</div>
            <div className="text-[22px] font-semibold mt-0.5">{k==='competition'||k==='difficulty' ? 100-(idea.scores?.[k]||0) : (idea.scores?.[k]||0)}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5"><h4 className="text-[13px] font-semibold">Hook</h4><CopyBtn text={idea.hook} /></div>
          <div className="text-[12.5px] p-3 rounded-lg bg-muted/40 border border-border/50">{idea.hook}</div>

          <div className="flex items-center justify-between mb-1.5 mt-4"><h4 className="text-[13px] font-semibold">Thumbnail concept</h4><CopyBtn text={idea.thumbnail_concept} /></div>
          <div className="text-[12.5px] p-3 rounded-lg bg-muted/40 border border-border/50">{idea.thumbnail_concept}</div>

          <div className="flex items-center justify-between mb-1.5 mt-4"><h4 className="text-[13px] font-semibold">AI Prompt (video)</h4><CopyBtn text={idea.ai_prompt} /></div>
          <div className="text-[12.5px] p-3 rounded-lg bg-muted/40 border border-border/50 mono">{idea.ai_prompt}</div>
        </div>
        <div>
          <h4 className="text-[13px] font-semibold mb-1.5">Script outline</h4>
          <ol className="text-[12.5px] space-y-1.5 list-decimal list-inside">
            {(idea.script_outline || []).map((b, i) => <li key={i}>{b}</li>)}
          </ol>

          <h4 className="text-[13px] font-semibold mb-1.5 mt-4">Scenes</h4>
          <ol className="text-[12.5px] space-y-1.5 list-decimal list-inside">
            {(idea.scene_list || []).map((b, i) => <li key={i}>{b}</li>)}
          </ol>

          <div className="flex items-center justify-between mb-1.5 mt-4"><h4 className="text-[13px] font-semibold">SEO</h4><CopyBtn text={JSON.stringify(idea.seo || {}, null, 2)} label="Copy JSON" /></div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50 text-[12px] space-y-1.5">
            <div><span className="text-muted-foreground">Description:</span> {idea.seo?.description}</div>
            <div className="flex flex-wrap gap-1 items-center"><span className="text-muted-foreground text-[11px]">Tags:</span>{(idea.seo?.tags||[]).map((t,i)=><Badge key={i} variant="secondary" className="text-[10px] h-4">{t}</Badge>)}</div>
            <div className="flex flex-wrap gap-1 items-center"><span className="text-muted-foreground text-[11px]">Hashtags:</span>{(idea.seo?.hashtags||[]).map((t,i)=><Badge key={i} variant="outline" className="text-[10px] h-4">{t}</Badge>)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- AI Chat ---------------- */
function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sid] = useState(() => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now())));
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function send() {
    if (!input.trim() || sending) return;
    const msg = input.trim();
    setInput('');
    setMessages(m => [...m, { role: 'user', content: msg }]);
    setSending(true);
    try {
      const r = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sid, message: msg }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setMessages(m => [...m, { role: 'assistant', content: d.reply }]);
    } catch (e) { toast.error(e.message); }
    finally { setSending(false); }
  }

  const suggestions = [
    "Why did yesterday's Short only get 300 views?",
    'Generate 20 better ideas for my channel',
    'Rewrite my thumbnail concept',
    'Which topic has highest chance of 1M views?',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-58px-48px)]">
      <PageHeader title="AI Assistant" subtitle="Your co-pilot for everything CreatorOS" icon={Bot} />
      <Card className="glass-strong flex-1 flex flex-col border-border/50 overflow-hidden">
        <ScrollArea className="flex-1 p-6">
          {messages.length === 0 ? (
            <div className="max-w-xl mx-auto text-center py-12">
              <div className="h-14 w-14 rounded-2xl grad-primary mx-auto flex items-center justify-center mb-3 shadow-lg shadow-primary/25">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-[20px] font-semibold tracking-tight">Ask me anything</h3>
              <p className="text-[13px] text-muted-foreground mt-1">I know your channel, videos, prompts, and analytics.</p>
              <div className="grid grid-cols-2 gap-2 mt-6">
                {suggestions.map(s => (
                  <button key={s} onClick={() => setInput(s)} className="text-left p-3 rounded-xl border border-border/60 hover:border-primary/40 hover:bg-muted/40 text-[12.5px] transition">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-w-3xl mx-auto">
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
                  {m.role === 'assistant' && (
                    <div className="h-8 w-8 rounded-lg grad-primary flex items-center justify-center shrink-0"><Bot className="h-4 w-4 text-white" /></div>
                  )}
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted/60'}`}>
                    {m.content}
                  </div>
                </motion.div>
              ))}
              {sending && (
                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-lg grad-primary flex items-center justify-center"><Bot className="h-4 w-4 text-white" /></div>
                  <div className="bg-muted/60 rounded-2xl px-4 py-3 flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce" />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '0.15s' }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </ScrollArea>
        <div className="border-t border-border/60 p-3 bg-background/40">
          <div className="max-w-3xl mx-auto flex gap-2 items-end">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Ask about your channel, ideas, growth…"
              className="min-h-[44px] max-h-[160px] resize-none bg-background/60 border-border/60"
            />
            <Button onClick={send} disabled={sending || !input.trim()} className="h-11 grad-primary text-white border-0">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ---------------- SEO Generator ---------------- */
function SeoPage() {
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function run() {
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const r = await fetch('/api/seo/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic, keywords }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setResult(d); toast.success('SEO pack ready');
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="SEO Generator" subtitle="Titles, tags, descriptions, hashtags — optimized for YouTube" icon={Search} />
      <Card className="glass card-elev border-border/50 mb-5">
        <CardContent className="p-5 grid grid-cols-12 gap-3">
          <Input placeholder="Video topic (e.g., 'How to build an AI agent in 2025')" value={topic} onChange={(e)=>setTopic(e.target.value)} className="col-span-12 md:col-span-6 h-11 bg-background/60" />
          <Input placeholder="Seed keywords (optional)" value={keywords} onChange={(e)=>setKeywords(e.target.value)} className="col-span-12 md:col-span-4 h-11 bg-background/60" />
          <Button onClick={run} disabled={loading} className="col-span-12 md:col-span-2 h-11 grad-primary text-white border-0">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}Generate
          </Button>
        </CardContent>
      </Card>
      {result && (
        <div className="grid grid-cols-2 gap-4">
          <Card className="glass card-elev border-border/50 col-span-2">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Titles</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {(result.titles||[]).map((t,i)=>(
                <div key={i} className="text-[13px] p-2.5 rounded-lg bg-muted/40 border border-border/50 flex items-center gap-2">
                  <span className="text-muted-foreground mono text-[11px]">{String(i+1).padStart(2,'0')}</span>
                  <span className="flex-1">{t}</span>
                  <CopyBtn text={t} label="" />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="glass card-elev border-border/50">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px] flex items-center justify-between">Description <CopyBtn text={result.description} /></CardTitle></CardHeader>
            <CardContent className="text-[12.5px] whitespace-pre-wrap">{result.description}</CardContent>
          </Card>
          <Card className="glass card-elev border-border/50">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Tags & Hashtags</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-1.5">{(result.tags||[]).map((t,i)=><Badge key={i} variant="secondary" className="text-[11px]">{t}</Badge>)}</div>
              <div className="flex flex-wrap gap-1.5">{(result.hashtags||[]).map((t,i)=><Badge key={i} variant="outline" className="text-[11px]">{t}</Badge>)}</div>
              <Separator />
              <div><div className="text-[11.5px] text-muted-foreground mb-1">Pinned comment</div><div className="text-[12.5px]">{result.pinned_comment}</div></div>
              <div><div className="text-[11.5px] text-muted-foreground mb-1">Community post</div><div className="text-[12.5px]">{result.community_post}</div></div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ---------------- Script Writer ---------------- */
function ScriptPage() {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('storytelling');
  const [length, setLength] = useState('short');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function run() {
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const r = await fetch('/api/script/generate', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ topic, style, length }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error);
      setResult(d); toast.success('Script ready');
    } catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="AI Script Writer" subtitle="Retention-optimized scripts across genres" icon={Type} />
      <Card className="glass card-elev border-border/50 mb-5">
        <CardContent className="p-5 grid grid-cols-12 gap-3">
          <Input placeholder="Topic" value={topic} onChange={(e)=>setTopic(e.target.value)} className="col-span-12 md:col-span-6 h-11 bg-background/60" />
          <Select value={style} onValueChange={setStyle}>
            <SelectTrigger className="col-span-6 md:col-span-2 h-11 bg-background/60"><SelectValue /></SelectTrigger>
            <SelectContent>
              {['storytelling','educational','kids','animals','comedy','horror','history','finance','technology'].map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={length} onValueChange={setLength}>
            <SelectTrigger className="col-span-6 md:col-span-2 h-11 bg-background/60"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="short">Short · 60s</SelectItem>
              <SelectItem value="medium">Medium · 5m</SelectItem>
              <SelectItem value="long">Long · 15m</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={run} disabled={loading} className="col-span-12 md:col-span-2 h-11 grad-primary text-white border-0">
            {loading? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}Write
          </Button>
        </CardContent>
      </Card>
      {result && (
        <Card className="glass card-elev border-border/50">
          <CardHeader>
            <CardTitle className="text-[17px] flex items-center justify-between">{result.title} <CopyBtn text={result.script} label="Copy script" /></CardTitle>
            <CardDescription className="text-[12.5px]"><span className="text-primary">Hook:</span> {result.hook}</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-[13px] leading-relaxed font-sans">{result.script}</pre>
            {result.cta && <div className="mt-4 p-3 rounded-lg bg-primary/10 border border-primary/20 text-[12.5px]"><span className="font-semibold">CTA:</span> {result.cta}</div>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ---------------- Trends ---------------- */
function TrendsPage() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  async function run() {
    setLoading(true);
    try {
      const r = await fetch('/api/trends/explore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: topic || 'youtube growth 2025' }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error);
      setResult(d); toast.success('Trends loaded');
    } catch(e) { toast.error(e.message); } finally { setLoading(false); }
  }
  return (
    <div>
      <PageHeader title="Trend Explorer" subtitle="Exploding keywords, low-competition topics & seasonal opportunities" icon={TrendingUp} />
      <Card className="glass card-elev border-border/50 mb-5">
        <CardContent className="p-5 flex gap-3">
          <Input placeholder="Topic area (e.g., tech, gaming, finance)" value={topic} onChange={(e)=>setTopic(e.target.value)} className="h-11 bg-background/60" />
          <Button onClick={run} disabled={loading} className="h-11 grad-primary text-white border-0 shrink-0">
            {loading? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}Explore
          </Button>
        </CardContent>
      </Card>
      {result && (
        <div className="grid grid-cols-2 gap-4">
          <Card className="glass card-elev border-border/50">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px] flex items-center gap-2"><Flame className="h-4 w-4 text-amber-400" />Exploding Keywords</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {(result.exploding_keywords||[]).map((k,i)=>(
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 border border-border/50 text-[12.5px]">
                  <span className="font-medium">{k.keyword}</span>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-400 border-0">{k.growth}</Badge>
                    <span className="mono">{k.volume}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="glass card-elev border-border/50">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Low Competition</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {(result.low_competition||[]).map((k,i)=>(
                <div key={i} className="p-2.5 rounded-lg bg-muted/40 border border-border/50 text-[12.5px]">
                  <div className="flex items-center justify-between mb-1"><span>{k.keyword}</span><span className="mono text-[11px]">{k.score}/100</span></div>
                  <Progress value={k.score} className="h-1" />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="glass card-elev border-border/50">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Seasonal Opportunities</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {(result.seasonal||[]).map((k,i)=>(
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 border border-border/50 text-[12.5px]">
                  <span>{k.topic}</span><Badge variant="outline">{k.peak_month}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="glass card-elev border-border/50">
            <CardHeader className="pb-2"><CardTitle className="text-[14.5px]">Fastest Growing</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {(result.fastest_growing||[]).map((k,i)=>(
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 border border-border/50 text-[12.5px]">
                  <span>{k.topic}</span><Badge variant="secondary">{k.platform}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ---------------- History ---------------- */
function HistoryPage({ setActive }) {
  const [items, setItems] = useState([]);
  useEffect(() => { fetch('/api/history').then(r=>r.json()).then(d=>setItems(d.items||[])); }, []);
  return (
    <div>
      <PageHeader title="History" subtitle="Everything you've generated" icon={History} />
      {items.length === 0 ? (
        <EmptyIllustration title="No history yet" subtitle="Generate ideas or scripts to see them here" />
      ) : (
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-3">
          {items.map((h,i)=>(
            <Card key={i} className="glass card-elev border-border/50 cursor-pointer hover:border-primary/40 transition" onClick={()=>setActive('ideas')}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2.5 mb-2">
                  {h.channelThumbnail && <img src={h.channelThumbnail} className="h-8 w-8 rounded-full" alt="" />}
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium truncate">{h.channelTitle}</div>
                    <div className="text-[11px] text-muted-foreground">{new Date(h.createdAt).toLocaleString()}</div>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">{h.kind}</Badge>
                </div>
                <div className="text-[12px] text-muted-foreground">{h.count} ideas · Focus: {h.focus || 'none'}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- Coming Soon Scaffolds ---------------- */
function ScaffoldPage({ title, subtitle, icon: Icon, features = [], cta = 'Try the Strategist', onCta }) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} icon={Icon} actions={
        <Badge variant="secondary" className="bg-amber-500/10 text-amber-400 border-amber-500/20">Beta</Badge>
      } />
      <Card className="glass-strong card-elev border-border/50 overflow-hidden relative">
        <div className="absolute inset-0 grad-primary opacity-[0.04]" />
        <CardContent className="p-8 relative">
          <div className="max-w-2xl">
            <div className="h-14 w-14 rounded-2xl grad-primary flex items-center justify-center mb-4 shadow-lg shadow-primary/20"><Icon className="h-6 w-6 text-white" /></div>
            <h2 className="text-[22px] font-semibold tracking-tight">{title}</h2>
            <p className="text-[13.5px] text-muted-foreground mt-1">{subtitle}</p>
            {features.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-5">
                {features.map(f => (
                  <div key={f} className="flex items-center gap-2 text-[12.5px] p-2.5 rounded-lg bg-muted/40 border border-border/50">
                    <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" /><span>{f}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-6 flex gap-2">
              {onCta && <Button className="grad-primary text-white border-0" onClick={onCta}>{cta}</Button>}
              <Button variant="outline">Learn more</Button>
            </div>
            <div className="mt-6 text-[11.5px] text-muted-foreground flex items-center gap-2">
              <Radio className="h-3 w-3 text-emerald-400 animate-pulse" /> Rolling out to Pro users this week
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------------- API Keys ---------------- */
function ApiKeysPage() {
  const services = [
    { name: 'Emergent Universal Key', key: 'sk-emergent-•••••••••', status: 'connected' },
    { name: 'OpenAI', key: '', status: 'ready' },
    { name: 'Gemini', key: '', status: 'ready' },
    { name: 'Claude', key: '', status: 'ready' },
    { name: 'YouTube Data API v3', key: 'AIza•••••••••', status: 'connected' },
    { name: 'YouTube Analytics API', key: '', status: 'ready' },
    { name: 'Supabase', key: '', status: 'ready' },
    { name: 'Replicate', key: '', status: 'ready' },
    { name: 'Fal.ai', key: '', status: 'ready' },
    { name: 'Cloudinary', key: '', status: 'ready' },
    { name: 'AWS S3', key: '', status: 'ready' },
    { name: 'Cloudflare R2', key: '', status: 'ready' },
    { name: 'FFmpeg Path', key: '/usr/bin/ffmpeg', status: 'connected' },
  ];
  return (
    <div>
      <PageHeader title="API Keys" subtitle="Encrypted at rest · Only used server-side" icon={KeyRound} />
      <div className="grid grid-cols-2 gap-3">
        {services.map(s => (
          <Card key={s.name} className="glass card-elev border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${s.status === 'connected' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
                <KeyRound className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] font-medium">{s.name}</div>
                <div className="text-[11.5px] mono text-muted-foreground truncate">{s.key || 'Not configured'}</div>
              </div>
              <Badge variant={s.status === 'connected' ? 'default' : 'secondary'} className={s.status === 'connected' ? 'bg-emerald-500/15 text-emerald-400 border-0' : ''}>{s.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Root App ---------------- */
function App() {
  const [active, setActive] = useState('dashboard');
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmdOpen(o => !o); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const flat = NAV.flatMap(g => g.items);
  const currentLabel = flat.find(x => x.key === active)?.label || 'Dashboard';

  function renderPage() {
    switch (active) {
      case 'dashboard': return <DashboardPage setActive={setActive} />;
      case 'ideas': return <StrategistPage />;
      case 'chat': return <ChatPage />;
      case 'seo': return <SeoPage />;
      case 'script': return <ScriptPage />;
      case 'trends': return <TrendsPage />;
      case 'history': return <HistoryPage setActive={setActive} />;
      case 'studio': return <ScaffoldPage title="AI Studio" subtitle="One place to run every AI workflow" icon={Sparkles} features={['Idea → Script → Thumbnail chain','Multi-model routing','Real-time previews','GPU queue']} onCta={() => setActive('ideas')} />;
      case 'downloads': return <ScaffoldPage title="YouTube Downloader" subtitle="Paste any URL — grab video, audio, subs, thumbnail" icon={Download} features={['2160p / 1440p / 1080p / 720p','Audio only (m4a)','Subtitles + thumbnail','Playlists & Shorts','Batch mode','History']} onCta={() => toast.info('Download engine coming soon')} />;
      case 'watermark': return <ScaffoldPage title="AI Watermark Removal" subtitle="Remove Gemini / Runway / Pika / Kling watermarks with AI inpainting" icon={Eraser} features={['Auto-detect bottom-right watermark','No blur, no crop','GPU accelerated','4K / 1080p / 720p export','Manual mask editor','Batch']} />;
      case 'enhancer': return <ScaffoldPage title="AI Video Enhancer" subtitle="Upscale, denoise, deblur, sharpen, interpolate" icon={Waves} features={['4K upscaling','Frame interpolation','HDR enhancement','Face restoration','Color correction']} />;
      case 'editor': return <ScaffoldPage title="Video Editor" subtitle="Cut, trim, arrange, export — right in your browser" icon={Video} features={['Timeline editing','Effects & transitions','Auto-captions','Green screen','Aspect ratio presets']} />;
      case 'shorts': return <ScaffoldPage title="Shorts Generator" subtitle="Long video → viral Shorts with captions, zooms, B-roll" icon={Scissors} features={['Auto highlight detection','Emoji captions','Auto zooms','Hook overlays','Auto hashtags','Auto titles']} />;
      case 'thumbnail': return <ScaffoldPage title="Thumbnail Studio" subtitle="Generate, edit, and A/B test thumbnails with CTR prediction" icon={ImageIcon} features={['AI face enhancement','Background removal','Generated text overlays','CTR score prediction','A/B testing','PSD-style layers']} />;
      case 'captions': return <ScaffoldPage title="AI Caption Generator" subtitle="Burn captions in 7+ languages" icon={MessageSquare} features={['English · TR · ES · FR · DE · AR · JA','Word-level timing','Style presets','Auto-burn to MP4']} />;
      case 'analytics': return <ScaffoldPage title="Channel Analytics" subtitle="CTR · AVD · Retention · RPM · Predictions" icon={BarChart3} features={['CTR & AVD tracking','Best upload times','Top countries & keywords','Revenue predictions','Monthly growth forecast']} />;
      case 'competitor': return <ScaffoldPage title="Competitor Intelligence" subtitle="Paste a channel · analyze growth, topics, virality" icon={Users} features={['Growth trend','Upload frequency','Topic clusters','Viral videos','Outperform strategy']} onCta={() => setActive('ideas')} />;
      case 'revenue': return <ScaffoldPage title="Revenue Dashboard" subtitle="AdSense · affiliates · sponsors · predictions" icon={DollarSign} features={['AdSense estimation','RPM tracking','Sponsor pipeline','Monthly forecasts']} />;
      case 'calendar': return <ScaffoldPage title="Idea Calendar" subtitle="Plan your uploads, never miss a beat" icon={Calendar} features={['Weekly / monthly view','Upload reminders','Best schedule suggestions','Missed upload alerts']} />;
      case 'prompts': return <ScaffoldPage title="Prompt Library" subtitle="Save, categorize, and reuse your best prompts" icon={Bookmark} features={['Categories & tags','Favorites','Variables','Version history','1-click copy']} />;
      case 'assets': return <ScaffoldPage title="Assets" subtitle="Videos, images, audio, projects — one library" icon={FolderOpen} features={['Folders','Tags','Search','Version history','Cloud sync (R2/S3)']} />;
      case 'automations': return <ScaffoldPage title="Automations" subtitle="Auto-generate, auto-upload, auto-notify" icon={Cpu} features={['Auto metadata','Auto thumbnail','Scheduled uploads','Notifications','Webhook triggers']} />;
      case 'apikeys': return <ApiKeysPage />;
      case 'settings': return <ScaffoldPage title="Settings" subtitle="Preferences, workspace, appearance" icon={Settings} features={['Theme','Language','Keyboard shortcuts','Account','Billing']} />;
      default: return <DashboardPage setActive={setActive} />;
    }
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative min-h-screen flex">
        <Sidebar active={active} setActive={setActive} />
        <main className="flex-1 min-w-0 relative">
          <TopBar onCmdK={() => setCmdOpen(true)} section={currentLabel} />
          <div className="px-8 py-6 relative">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
          <CommandInput placeholder="Search tools, actions, ideas…" />
          <CommandList>
            <CommandEmpty>No results</CommandEmpty>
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
