import type { TranscriptSegment } from '../worker/workerTypes';

function formatTimestamp(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const wholeSeconds = Math.floor(seconds % 60);
  return `${minutes}:${wholeSeconds.toString().padStart(2, '0')}`;
}

interface SegmentRowProps {
  segment: TranscriptSegment;
}

export function SegmentRow({ segment }: SegmentRowProps) {
  return (
    <div className="segment-row">
      <span className="segment-row__time">
        {formatTimestamp(segment.start)}–{formatTimestamp(segment.end)}
      </span>
      <span>{segment.text}</span>
    </div>
  );
}
