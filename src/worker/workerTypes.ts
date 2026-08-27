import type { ModelKey } from '../lib/constants';

/** Which cache backend actually ended up serving/storing the model. */
export type CacheBackend = 'opfs' | 'idb' | 'none';

/** Which compute backend the pipeline actually loaded on. */
export type ComputeBackend = 'webgpu' | 'wasm';

export interface TranscriptSegment {
  text: string;
  start: number;
  end: number;
}

// ---- Main thread -> Worker ----

export type WorkerInMessage =
  | { type: 'LOAD_MODEL'; modelKey: ModelKey }
  | { type: 'TRANSCRIBE'; audio: Float32Array }
  | { type: 'CANCEL' };

// ---- Worker -> Main thread ----

export type WorkerOutMessage =
  | { type: 'DOWNLOAD_PROGRESS'; file: string; loaded: number; total: number }
  | { type: 'MODEL_READY'; modelKey: ModelKey; compute: ComputeBackend; cache: CacheBackend }
  | { type: 'CHUNK_RESULT'; index: number; total: number; segment: TranscriptSegment }
  | { type: 'DONE'; segments: TranscriptSegment[] }
  | { type: 'ERROR'; message: string };
