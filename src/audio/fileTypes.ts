/** Accepted audio/video file types — validated client-side since there is no server (CLAUDE.md invariant #5). */
const ACCEPTED_MIME_PREFIXES = ['audio/', 'video/'];
const ACCEPTED_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac', '.webm', '.mp4', '.mov'];

export function isAcceptedFile(file: File): boolean {
  if (ACCEPTED_MIME_PREFIXES.some((prefix) => file.type.startsWith(prefix))) {
    return true;
  }
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

/** Value for <input type="file" accept={ACCEPT_ATTR}>. */
export const ACCEPT_ATTR = [...ACCEPTED_MIME_PREFIXES.map((p) => `${p}*`), ...ACCEPTED_EXTENSIONS].join(',');
