import { pipeline, env, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';
import { MODELS, type ModelKey } from '../lib/constants';
import { detectWebGPU } from '../lib/webgpu';
import { getModelCache } from '../cache/modelCache';
import type { CacheBackend, ComputeBackend } from './workerTypes';

export interface LoadedModel {
  pipeline: AutomaticSpeechRecognitionPipeline;
  compute: ComputeBackend;
  cache: CacheBackend;
}

export async function loadModel(
  modelKey: ModelKey,
  onProgress: (file: string, loaded: number, total: number) => void,
): Promise<LoadedModel> {
  const { backend, cache } = await getModelCache();

  env.allowLocalModels = false;
  env.useBrowserCache = false;
  env.useCustomCache = cache != null;
  env.customCache = cache;

  const compute: ComputeBackend = (await detectWebGPU()) ? 'webgpu' : 'wasm';
  const descriptor = MODELS[modelKey];

  const asr = await pipeline('automatic-speech-recognition', descriptor.repoId, {
    dtype: descriptor.dtype,
    device: compute,
    session_options: compute === 'wasm' ? { graphOptimizationLevel: 'disabled' } : undefined,
    progress_callback: (info) => {
      if (info.status === 'progress') {
        onProgress(info.file, info.loaded, info.total);
      }
    },
  });

  return { pipeline: asr, compute, cache: backend };
}
