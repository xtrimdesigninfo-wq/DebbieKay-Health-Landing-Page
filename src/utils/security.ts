export function isValidHttpsUrl(raw: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed.toLowerCase().startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function sanitizeHttpsUrl(raw: string | null | undefined, fallback = ''): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  return isValidHttpsUrl(trimmed) ? trimmed : fallback;
}

export interface ParsedVideo {
  kind: 'youtube' | 'tiktok' | 'mp4' | 'none';
  embedUrl?: string;
}

export function parseVideoEmbed(rawUrl: string | null | undefined): ParsedVideo {
  if (!rawUrl) return { kind: 'none' };
  const safe = sanitizeHttpsUrl(rawUrl);
  if (!safe) return { kind: 'none' };

  try {
    const url = new URL(safe);
    const host = url.hostname.toLowerCase();

    // Direct MP4 (e.g., Supabase Storage public URL or CDN .mp4)
    if (url.pathname.toLowerCase().endsWith('.mp4')) {
      return { kind: 'mp4', embedUrl: safe };
    }

    // YouTube standard, shorts, or youtu.be
    if (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtu.be'
    ) {
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = url.pathname.replace(/^\//, '').split('/')[0] || '';
      } else if (url.pathname.startsWith('/shorts/')) {
        videoId = url.pathname.replace('/shorts/', '').split('/')[0] || '';
      } else if (url.pathname.startsWith('/embed/')) {
        videoId = url.pathname.replace('/embed/', '').split('/')[0] || '';
      } else {
        videoId = url.searchParams.get('v') || '';
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        };
      }
    }

    // TikTok video URL: https://www.tiktok.com/@user/video/1234567890
    if (host === 'tiktok.com' || host === 'www.tiktok.com' || host === 'm.tiktok.com') {
      const match = /\/video\/(\d{6,25})/.exec(url.pathname);
      if (match) {
        return {
          kind: 'tiktok',
          embedUrl: `https://www.tiktok.com/embed/v2/${match[1]}`,
        };
      }
    }

    return { kind: 'none' };
  } catch {
    return { kind: 'none' };
  }
}
