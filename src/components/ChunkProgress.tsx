interface ChunkProgressProps {
  chunkProgress: { index: number; total: number } | null;
}

/** Real per-chunk completion (CLAUDE.md invariant #3) — each unit here is one
 * of our own ~30s audio windows finishing its TRANSCRIBE round-trip (see D-008
 * in DECISIONS.md for why this is the streaming granularity, not something finer). */
export function ChunkProgress({ chunkProgress }: ChunkProgressProps) {
  if (!chunkProgress) return null;
  const pct = chunkProgress.total ? (chunkProgress.index / chunkProgress.total) * 100 : 0;

  return (
    <div className="download-progress">
      <div className="download-progress__label">
        <span>Transcribing chunk {chunkProgress.index} of {chunkProgress.total}…</span>
      </div>
      <div className="download-progress__track">
        <div className="download-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
