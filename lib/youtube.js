const YT = 'https://www.googleapis.com/youtube/v3';
const KEY = () => process.env.YOUTUBE_API_KEY;

function parseHandleOrId(input) {
  const s = (input || '').trim();
  if (!s) return { type: 'invalid' };
  // URL patterns
  const urlPatterns = [
    /youtube\.com\/channel\/(UC[\w-]+)/i,
    /youtube\.com\/@([\w\-.]+)/i,
    /youtube\.com\/c\/([\w\-.]+)/i,
    /youtube\.com\/user\/([\w\-.]+)/i,
  ];
  for (const re of urlPatterns) {
    const m = s.match(re);
    if (m) {
      if (re.source.includes('channel')) return { type: 'id', value: m[1] };
      return { type: 'handle', value: m[1] };
    }
  }
  if (/^UC[\w-]{20,}$/.test(s)) return { type: 'id', value: s };
  if (s.startsWith('@')) return { type: 'handle', value: s.slice(1) };
  return { type: 'search', value: s };
}

export async function resolveChannel(input) {
  const parsed = parseHandleOrId(input);
  if (parsed.type === 'invalid') throw new Error('Invalid channel input');

  if (parsed.type === 'id') return await fetchChannelById(parsed.value);

  if (parsed.type === 'handle') {
    const url = `${YT}/channels?part=snippet,statistics,contentDetails,brandingSettings,topicDetails&forHandle=@${encodeURIComponent(parsed.value)}&key=${KEY()}`;
    const r = await fetch(url).then(r => r.json());
    if (r.items?.[0]) return r.items[0];
  }

  // fallback search
  const s = await fetch(`${YT}/search?part=snippet&type=channel&maxResults=1&q=${encodeURIComponent(parsed.value)}&key=${KEY()}`).then(r => r.json());
  const cid = s.items?.[0]?.id?.channelId;
  if (!cid) throw new Error('Channel not found');
  return await fetchChannelById(cid);
}

async function fetchChannelById(id) {
  const url = `${YT}/channels?part=snippet,statistics,contentDetails,brandingSettings,topicDetails&id=${id}&key=${KEY()}`;
  const r = await fetch(url).then(r => r.json());
  if (!r.items?.[0]) throw new Error('Channel not found');
  return r.items[0];
}

export async function fetchRecentVideos(channel, max = 25) {
  const uploadsId = channel?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsId) return [];
  const pl = await fetch(`${YT}/playlistItems?part=snippet,contentDetails&playlistId=${uploadsId}&maxResults=${max}&key=${KEY()}`).then(r => r.json());
  const ids = (pl.items || []).map(i => i.contentDetails.videoId).join(',');
  if (!ids) return [];
  const vids = await fetch(`${YT}/videos?part=snippet,statistics,contentDetails&id=${ids}&key=${KEY()}`).then(r => r.json());
  return (vids.items || []).map(v => ({
    id: v.id,
    title: v.snippet.title,
    description: v.snippet.description,
    publishedAt: v.snippet.publishedAt,
    tags: v.snippet.tags || [],
    categoryId: v.snippet.categoryId,
    thumbnail: v.snippet.thumbnails?.high?.url || v.snippet.thumbnails?.default?.url,
    duration: v.contentDetails.duration,
    views: Number(v.statistics.viewCount || 0),
    likes: Number(v.statistics.likeCount || 0),
    comments: Number(v.statistics.commentCount || 0),
  }));
}

export function parseISO8601Duration(iso) {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '');
  if (!m) return 0;
  const [, d, h, mi, s] = m;
  return (Number(d||0)*86400)+(Number(h||0)*3600)+(Number(mi||0)*60)+Number(s||0);
}
