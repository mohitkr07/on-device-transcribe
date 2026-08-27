interface DownloadProgressProps {
  progress: { file: string; loaded: number; total: number } | null;
}

function formatMB(bytes: number): string {
  return (bytes / 1_000_000).toFixed(1);
}

/** Real per-file download progress (CLAUDE.md invariant #3) — driven by the
 * worker's streaming fetch progress_callback, not a fake spinner. */
export function DownloadProgress({ progress }: DownloadProgressProps) {
  if (!progress) return null;

  const pct = progress.total ? Math.min(100, (progress.loaded / progress.total) * 100) : 0;
  const shortName = progress.file.split('/').pop() ?? progress.file;

  return (
    <div className="download-progress">
      <div className="download-progress__label">
        <span>Downloading {shortName}…</span>
        <span>
          {formatMB(progress.loaded)} / {formatMB(progress.total)} MB
        </span>
      </div>
      <div className="download-progress__track">
        <div className="download-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
