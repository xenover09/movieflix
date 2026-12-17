export type PlayerSource =
  | { kind: 'video'; src: string }
  | { kind: 'iframe'; src: string };

/**
 * Turn an admin-supplied watch/backlink URL into something playable in-site:
 * - YouTube watch / youtu.be / shorts URLs  -> youtube-nocookie embed
 * - Vimeo URLs                              -> player.vimeo.com embed
 * - archive.org/details/<id>                -> archive.org/embed/<id>
 * - Direct .mp4 / .webm / .mov files        -> HTML5 <video>
 * - Anything else                           -> iframe embed of the page
 */
export function toPlayerSource(rawUrl: string): PlayerSource {
  const url = rawUrl.trim();

  const youtube =
    url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/) ??
    null;
  if (youtube) {
    return {
      kind: 'iframe',
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0`,
    };
  }

  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) {
    return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` };
  }

  const archiveDetails = url.match(/archive\.org\/details\/([^/?#]+)/);
  if (archiveDetails) {
    return { kind: 'iframe', src: `https://archive.org/embed/${archiveDetails[1]}?autoplay=1` };
  }
  if (/archive\.org\/embed\//.test(url)) {
    const sep = url.includes('?') ? '&' : '?';
    return { kind: 'iframe', src: url.includes('autoplay') ? url : `${url}${sep}autoplay=1` };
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
