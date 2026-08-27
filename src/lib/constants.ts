/** Model registry — English-only checkpoints for v1 (see DECISIONS.md D-003). */
export type ModelKey = 'tiny' | 'base';

export interface ModelDescriptor {
  /** Hugging Face repo id, resolved via @huggingface/transformers. */
  repoId: string;
  label: string;
  approxSizeMB: number;
  /** ONNX weight variant to fetch — 'q8' keeps the download small (quantized int8). */
  dtype: 'q8';
}

export const MODELS: Record<ModelKey, ModelDescriptor> = {
  tiny: {
    repoId: 'onnx-community/whisper-tiny.en',
    label: 'Whisper Tiny (English)',
    approxSizeMB: 75,
    dtype: 'q8',
  },
  base: {
    repoId: 'onnx-community/whisper-base.en',
    label: 'Whisper Base (English)',
    approxSizeMB: 140,
    dtype: 'q8',
  },
};

export const DEFAULT_MODEL_KEY: ModelKey = 'tiny';

/** Whisper's fixed context window; the audio chunker (Phase 2) slices to this. */
export const CHUNK_SECONDS = 30;

/** Whisper's required input sample rate. */
export const TARGET_SAMPLE_RATE = 16_000;
