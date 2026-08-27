import { toSrt } from '../export/toSrt';
import { toTxt } from '../export/toTxt';
import type { TranscriptSegment } from '../worker/workerTypes';

interface ExportButtonsProps {
  segments: TranscriptSegment[];
  baseName: string;
}

function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ExportButtons({ segments, baseName }: ExportButtonsProps) {
  if (segments.length === 0) return null;

  return (
    <div className="export-buttons">
      <button className="button button--secondary" onClick={() => downloadTextFile(`${baseName}.txt`, toTxt(segments))}>
        Export .txt
      </button>
      <button className="button button--secondary" onClick={() => downloadTextFile(`${baseName}.srt`, toSrt(segments))}>
        Export .srt
      </button>
    </div>
  );
}
