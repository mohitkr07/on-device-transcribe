import type { TranscriptSegment } from '../worker/workerTypes';
import { SegmentRow } from './SegmentRow';

interface TranscriptViewProps {
  segments: TranscriptSegment[];
}

export function TranscriptView({ segments }: TranscriptViewProps) {
  if (segments.length === 0) return null;
  return (
    <div className="transcript-view">
      {segments.map((segment, index) => (
        <SegmentRow key={index} segment={segment} />
      ))}
    </div>
  );
}
