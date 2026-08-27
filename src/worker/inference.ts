import type { AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';
import { CHUNK_SECONDS } from '../lib/constants';
import type { TranscriptSegment } from './workerTypes';

/**
 * Phase 1: runs the whole buffer through the pipeline in one call (relying on
 * Transformers.js' own internal chunk_length_s windowing) and returns segments
 * once done. Phase 3 replaces this with our own chunk-by-chunk driver so the
 * UI gets streamed partial results instead of one final batch.
 */
export async function transcribe(
  asr: AutomaticSpeechRecognitionPipeline,
  audio: Float32Array,
): Promise<TranscriptSegment[]> {
  const output = await asr(audio, {
    return_timestamps: true,
    chunk_length_s: CHUNK_SECONDS,
  });

  const result = Array.isArray(output) ? output[0] : output;

  if (!result.chunks || result.chunks.length === 0) {
    return [{ text: result.text.trim(), start: 0, end: 0 }];
  }

  return result.chunks.map((chunk: { text: string; timestamp: [number, number] }) => ({
    text: chunk.text.trim(),
    start: chunk.timestamp[0] ?? 0,
    end: chunk.timestamp[1] ?? chunk.timestamp[0] ?? 0,
  }));
}
