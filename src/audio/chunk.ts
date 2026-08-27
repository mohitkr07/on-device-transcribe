import { CHUNK_SECONDS, TARGET_SAMPLE_RATE } from '../lib/constants';

/** Windows 16kHz mono PCM into ~CHUNK_SECONDS slices (Whisper's context window). */
export function chunkAudio(samples: Float32Array, chunkSeconds = CHUNK_SECONDS): Float32Array[] {
  const chunkLength = chunkSeconds * TARGET_SAMPLE_RATE;
  if (samples.length <= chunkLength) {
    return [samples];
  }

  const chunks: Float32Array[] = [];
  for (let offset = 0; offset < samples.length; offset += chunkLength) {
    chunks.push(samples.subarray(offset, offset + chunkLength));
  }
  return chunks;
}
