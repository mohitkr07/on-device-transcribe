import { useCallback, useEffect, useRef, useState } from 'react';
import { CHUNK_SECONDS, type ModelKey } from '../lib/constants';
import { OFFLINE_MODEL_LOAD_MESSAGE } from '../lib/errorMessages';
import type { CacheBackend, ComputeBackend, TranscriptSegment, WorkerInMessage, WorkerOutMessage } from '../worker/workerTypes';

/** Real offline connection attempts can hang far longer than a fetch rejecting
 * outright (TCP-level timeouts, not just "no network" errors) — without this,
 * a never-cached model load on an offline browser spins on "Loading…" forever
 * instead of surfacing an actionable error (Phase 5: offline-after-cache-miss). */
const OFFLINE_LOAD_TIMEOUT_MS = 8000;

export type TranscriberStatus = 'idle' | 'loading-model' | 'model-ready' | 'transcribing' | 'error';

export interface TranscriberState {
  status: TranscriberStatus;
  downloadProgress: { file: string; loaded: number; total: number } | null;
  compute: ComputeBackend | null;
  cacheBackend: CacheBackend | null;
  segments: TranscriptSegment[];
  chunkProgress: { index: number; total: number } | null;
  error: string | null;
}

const initialState: TranscriberState = {
  status: 'idle',
  downloadProgress: null,
  compute: null,
  cacheBackend: null,
  segments: [],
  chunkProgress: null,
  error: null,
};

/** Only thing on the main thread allowed to touch the Worker (CLAUDE.md invariant #2). */
export function useTranscriber() {
  const workerRef = useRef<Worker | null>(null);
  const pendingRef = useRef<{ resolve: (segments: TranscriptSegment[]) => void; reject: (err: Error) => void } | null>(null);
  const offlineTimeoutRef = useRef<number | null>(null);
  const [state, setState] = useState<TranscriberState>(initialState);

  useEffect(() => {
    const worker = new Worker(new URL('../worker/transcribe.worker.ts', import.meta.url), { type: 'module' });
    workerRef.current = worker;

    const clearOfflineTimeout = () => {
      if (offlineTimeoutRef.current != null) {
        window.clearTimeout(offlineTimeoutRef.current);
        offlineTimeoutRef.current = null;
      }
    };

    worker.onmessage = (event: MessageEvent<WorkerOutMessage>) => {
      const message = event.data;
      switch (message.type) {
        case 'DOWNLOAD_PROGRESS':
          clearOfflineTimeout();
          setState((s) => ({
            ...s,
            downloadProgress: { file: message.file, loaded: message.loaded, total: message.total },
          }));
          break;
        case 'MODEL_READY':
          clearOfflineTimeout();
          setState((s) => ({
            ...s,
            status: 'model-ready',
            compute: message.compute,
            cacheBackend: message.cache,
            downloadProgress: null,
          }));
          break;
        case 'CHUNK_RESULT':
          // Phase 3: streamed from inside a single TRANSCRIBE call. Unused while
          // each audio chunk is its own TRANSCRIBE round-trip (see transcribeChunks).
          break;
        case 'DONE':
          pendingRef.current?.resolve(message.segments);
          pendingRef.current = null;
          break;
        case 'ERROR':
          clearOfflineTimeout();
          if (pendingRef.current) {
            pendingRef.current.reject(new Error(message.message));
            pendingRef.current = null;
          } else {
            setState((s) => ({ ...s, status: 'error', error: message.message }));
          }
          break;
      }
    };

    worker.onerror = (event) => {
      clearOfflineTimeout();
      pendingRef.current?.reject(new Error(event.message));
      pendingRef.current = null;
      setState((s) => ({ ...s, status: 'error', error: event.message }));
    };

    return () => {
      clearOfflineTimeout();
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const send = useCallback((message: WorkerInMessage) => {
    workerRef.current?.postMessage(message);
  }, []);

  const loadModel = useCallback(
    (modelKey: ModelKey) => {
      setState((s) => ({ ...s, status: 'loading-model', error: null }));
      send({ type: 'LOAD_MODEL', modelKey });

      if (offlineTimeoutRef.current != null) window.clearTimeout(offlineTimeoutRef.current);
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        offlineTimeoutRef.current = window.setTimeout(() => {
          offlineTimeoutRef.current = null;
          // Only overrides a load that's still genuinely stuck — a real progress
          // event or MODEL_READY/ERROR arriving first clears this timeout above.
          setState((s) => (s.status === 'loading-model' ? { ...s, status: 'error', error: OFFLINE_MODEL_LOAD_MESSAGE } : s));
        }, OFFLINE_LOAD_TIMEOUT_MS);
      }
    },
    [send],
  );

  const transcribeOneChunk = useCallback(
    (audio: Float32Array): Promise<TranscriptSegment[]> => {
      return new Promise((resolve, reject) => {
        pendingRef.current = { resolve, reject };
        send({ type: 'TRANSCRIBE', audio });
      });
    },
    [send],
  );

  /**
   * Runs each ~30s audio chunk through its own TRANSCRIBE round-trip (Phase 2 —
   * the worker still processes a whole chunk per call, see worker/inference.ts).
   * Segment timestamps are offset by the chunk's position in the full file.
   */
  const transcribeChunks = useCallback(
    async (chunks: Float32Array[]) => {
      setState((s) => ({
        ...s,
        status: 'transcribing',
        segments: [],
        error: null,
        chunkProgress: { index: 0, total: chunks.length },
      }));

      const allSegments: TranscriptSegment[] = [];
      for (let i = 0; i < chunks.length; i++) {
        try {
          const segments = await transcribeOneChunk(chunks[i]);
          const offset = i * CHUNK_SECONDS;
          allSegments.push(...segments.map((seg) => ({ ...seg, start: seg.start + offset, end: seg.end + offset })));
          setState((s) => ({ ...s, segments: [...allSegments], chunkProgress: { index: i + 1, total: chunks.length } }));
        } catch (err) {
          setState((s) => ({ ...s, status: 'error', error: err instanceof Error ? err.message : String(err) }));
          return;
        }
      }

      setState((s) => ({ ...s, status: 'model-ready', chunkProgress: null }));
    },
    [transcribeOneChunk],
  );

  return { state, loadModel, transcribeChunks };
}
