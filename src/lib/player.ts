
export type PlayerSource =
  | { kind: 'video'; src: string }
  | { kind: 'hls'; src: string }
  | { kind: 'iframe'; src: string };

export function toPlayerSource(rawUrl: string): PlayerSource {
  const url = rawUrl.trim();

  const youtube =
    url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/);

  if (youtube) {
    return {
      kind: 'iframe',
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0`,
    };
  }

  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);

  if (vimeo) {
    return {
      kind: 'iframe',
      src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`,
    };
  }

  const archive = url.match(/archive\.org\/details\/([^/?#]+)/);

  if (archive) {
    return {
      kind: 'iframe',
      src: `https://archive.org/embed/${archive[1]}?autoplay=1`,
    };
  }

  if (/archive\.org\/embed\//.test(url)) {
    const sep = url.includes('?') ? '&' : '?';
    return {
      kind: 'iframe',
      src: url.includes('autoplay') ? url : `${url}${sep}autoplay=1`,
    };
  }

  if (/(?:\.m3u8(?:$|[?#])|\/getm3u8\/)/i.test(url)) {
    return { kind: 'hls', src: url };
  }

  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) {
    return { kind: 'video', src: url };
  }

  return { kind: 'iframe', src: url };
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
