import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { llmJSON, llmChat } from '@/lib/emergent-llm';
import { resolveChannel, fetchRecentVideos, parseISO8601Duration } from '@/lib/youtube';
import { db } from '@/lib/mongo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function ok(data, init) { return NextResponse.json(data, init); }
function err(message, status = 500) { return NextResponse.json({ error: message }, { status }); }

async function getPath({ params }) {
  const p = await params;
  return (p?.path || []).join('/');
}

export async function GET(req, ctx) {
  const path = await getPath(ctx);
  const url = new URL(req.url);

  if (path === '' || path === 'health') return ok({ status: 'ok', app: 'CreatorOS', time: new Date().toISOString() });

  if (path === 'history') {
    const database = await db();
    if (!database) return ok({ items: [] });
    const items = await database.collection('history').find({}).sort({ createdAt: -1 }).limit(50).toArray();
    return ok({ items: items.map(({ _id, ...rest }) => rest) });
  }

  if (path === 'dashboard/stats') {
    const database = await db();
    let stats = { generations: 0, downloads: 0, projects: 0, storage: 0 };
    if (database) {
      stats.generations = await database.collection('history').countDocuments({ kind: 'strategist' });
      stats.projects = await database.collection('history').countDocuments({});
    }
    return ok({
      today: {
        downloads: stats.downloads,
        generations: stats.generations,
        credits: 10000 - stats.generations * 20,
      },
      usage: {
        storage: 12.4,
        apiCalls: 342 + stats.generations * 4,
        queue: 0,
      },
      topTools: [
        { name: 'AI Content Strategist', usage: 82 },
        { name: 'AI Chat Assistant', usage: 54 },
        { name: 'Thumbnail Studio', usage: 41 },
        { name: 'SEO Generator', usage: 33 },
        { name: 'Shorts Generator', usage: 27 },
      ],
    });
  }

  return err('Not found', 404);
}

export async function POST(req, ctx) {
  const path = await getPath(ctx);
  let body = {};
  try { body = await req.json(); } catch {}

  try {
    if (path === 'youtube/channel') {
      const { input } = body;
      if (!input) return err('input required', 400);
      const channel = await resolveChannel(input);
      const videos = await fetchRecentVideos(channel, 25);
      return ok({ channel: {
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
      }, videos });
    }

    if (path === 'strategist/generate') {
      const { channelInput, count = 50, focus = '' } = body;
      if (!channelInput) return err('channelInput required', 400);

      const channel = await resolveChannel(channelInput);
      const videos = await fetchRecentVideos(channel, 30);

      // Compute pattern data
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

      const system = `You are the world's best YouTube growth strategist and viral content architect. You analyze a channel deeply, identify what makes their top content work, and generate FRESH, HIGHLY-VIRAL video ideas that fit the channel's niche and audience. You output ONLY strict JSON matching the schema. No prose, no markdown, no code fences.`;

      const user = `CHANNEL DATA:\n${JSON.stringify(channelSummary, null, 2)}\n\nUSER FOCUS (optional): ${focus || 'none'}\n\nTASK:\nGenerate exactly ${count} unique, non-repeating, high-potential video ideas for THIS channel. Study the patterns in top-performing titles (hooks, emotional triggers, curiosity gaps, numbers, contrast). Every idea must feel native to the channel while pushing into higher-view territory.\n\nFor EACH idea provide realistic score estimates (1-100 for scores, integers for views/subs/revenue). Base estimates on the channel's actual avg views (${avgViews}) and audience size (${channelSummary.subscribers} subs). Do not hallucinate absurd numbers.\n\nReturn JSON with this EXACT schema:\n{\n  \"analysis\": {\n    \"channel_dna\": \"1-2 sentence description of what makes this channel work\",\n    \"winning_patterns\": [\"pattern 1\", \"pattern 2\", \"pattern 3\"],\n    \"gaps_and_opportunities\": [\"opportunity 1\", \"opportunity 2\"],\n    \"best_upload_window\": \"e.g. Tue-Thu 18:00-21:00 local\"\n  },\n  \"ideas\": [\n    {\n      \"title\": \"clickable, curiosity-driven YouTube title (<=70 chars)\",\n      \"thumbnail_concept\": \"visual concept: subject, expression, text, colors\",\n      \"hook\": \"first 8 seconds hook, spoken\",\n      \"script_outline\": [\"beat 1\",\"beat 2\",\"beat 3\",\"beat 4\",\"beat 5\"],\n      \"scene_list\": [\"scene 1\",\"scene 2\",\"scene 3\"],\n      \"ai_prompt\": \"a prompt you'd give an AI video model to visualize the b-roll\",\n      \"seo\": { \"description\": \"YouTube description 2-3 lines\", \"tags\": [\"tag1\",\"tag2\"], \"hashtags\": [\"#one\",\"#two\"], \"keywords\": [\"kw1\",\"kw2\"] },\n      \"best_upload_time\": \"day + time window\",\n      \"expected_audience\": \"e.g. 18-34, US+UK, tech enthusiasts\",\n      \"scores\": {\n        \"virality\": 0-100,\n        \"competition\": 0-100,\n        \"rpm\": 0-100,\n        \"growth\": 0-100,\n        \"difficulty\": 0-100,\n        \"overall\": 0-100\n      },\n      \"estimates\": {\n        \"views_30d\": integer,\n        \"subscribers_30d\": integer,\n        \"revenue_usd_30d\": integer\n      }\n    }\n  ]\n}\n\nRULES:\n- ideas.length MUST equal ${count}\n- Sort ideas by scores.overall DESC\n- No duplicate titles\n- Titles must feel like top-tier YouTube titles: numbers, emotional stakes, curiosity gaps.`;

      const result = await llmJSON({ system, user, model: 'gpt-4o', temperature: 0.85, max_tokens: 8000 });

      // Save to history
      const record = {
        id: uuidv4(),
        kind: 'strategist',
        channelId: channel.id,
        channelTitle: channel.snippet.title,
        channelThumbnail: channel.snippet.thumbnails?.default?.url,
        count,
        focus,
        createdAt: new Date().toISOString(),
        result,
        channelSummary,
      };
      const database = await db();
      if (database) await database.collection('history').insertOne(record);

      return ok(record);
    }

    if (path === 'seo/generate') {
      const { topic, keywords = '' } = body;
      if (!topic) return err('topic required', 400);
      const result = await llmJSON({
        system: 'You are a YouTube SEO expert. Output strict JSON only.',
        user: `Topic: ${topic}\nSeed keywords: ${keywords}\n\nReturn JSON: { "titles": [10 clickable titles], "description": "a full YouTube description with paragraphs, CTA, and hashtag block", "tags": [30 tags], "hashtags": [15 hashtags], "keywords": [20 keywords by search intent], "pinned_comment": "engaging pinned comment", "community_post": "a community post announcing the video" }`,
        model: 'gpt-4o', temperature: 0.7,
      });
      return ok(result);
    }

    if (path === 'script/generate') {
      const { topic, style = 'storytelling', length = 'short' } = body;
      if (!topic) return err('topic required', 400);
      const result = await llmJSON({
        system: 'You are a viral YouTube scriptwriter optimized for retention. Output JSON only.',
        user: `Topic: ${topic}\nStyle: ${style}\nLength: ${length} (short=60s, medium=5min, long=15min)\n\nReturn JSON: { "title": "", "hook": "first 8 seconds", "script": "full script with [B-ROLL: ...] and [CUT] markers", "chapters": [{"time":"0:00","title":""}], "cta": "call to action" }`,
        temperature: 0.9, max_tokens: 6000,
      });
      return ok(result);
    }

    if (path === 'chat') {
      const { session_id, message, context = {} } = body;
      if (!message) return err('message required', 400);
      const sid = session_id || uuidv4();
      const database = await db();
      let history = [];
      if (database) {
        const doc = await database.collection('chat_sessions').findOne({ id: sid });
        history = doc?.messages || [];
      }
      const system = `You are CreatorOS AI, an expert YouTube growth co-pilot. You know the creator's channel and help with ideas, thumbnails, SEO, scripts, analytics. Be concise, insightful, and actionable.\n\nCONTEXT: ${JSON.stringify(context)}`;
      history.push({ role: 'user', content: message });
      const reply = await llmChat({ system, messages: history, model: 'gpt-4o', temperature: 0.7 });
      history.push({ role: 'assistant', content: reply });
      if (database) {
        await database.collection('chat_sessions').updateOne({ id: sid }, { $set: { id: sid, messages: history, updatedAt: new Date().toISOString() } }, { upsert: true });
      }
      return ok({ session_id: sid, reply, messages: history });
    }

    if (path === 'trends/explore') {
      const { topic = 'youtube growth' } = body;
      const result = await llmJSON({
        system: 'You are a trend forecaster with access to YouTube/Google/TikTok/Reddit/X patterns. Output JSON only.',
        user: `Topic area: ${topic}\n\nReturn JSON: { "exploding_keywords": [{"keyword":"","growth":"e.g. +240%","volume":"e.g. 1.2M/mo"}], "low_competition": [{"keyword":"","score": 0-100}], "seasonal": [{"topic":"","peak_month":""}], "fastest_growing": [{"topic":"","platform":""}] }`,
        temperature: 0.7,
      });
      return ok(result);
    }

    return err('Route not found: ' + path, 404);
  } catch (e) {
    console.error('API error', path, e);
    return err(e.message || 'Server error', 500);
  }
}
