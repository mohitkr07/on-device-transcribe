import type { TranscriptSegment } from '../worker/workerTypes';

/** Plain-text export: continuous prose, no timestamps. */
export function toTxt(segments: TranscriptSegment[]): string {
  return segments
    .map((segment) => segment.text.trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
