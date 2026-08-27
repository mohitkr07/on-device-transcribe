import { TARGET_SAMPLE_RATE } from './constants';

/**
 * Phase 1 stand-in for a real file: a synthetic sine wave at the model's
 * required 16kHz mono rate. It exercises worker/model/cache wiring end-to-end
 * without needing the audio decode/resample pipeline (that's Phase 2). It is
 * not speech, so an empty or near-empty transcript is the CORRECT result here
 * — the point is proving the pipeline runs without crashing, not transcription
 * quality. Real audio decoding lands in Phase 2.
 */
export function generateSyntheticTestAudio(durationSeconds = 3, frequencyHz = 220): Float32Array {
  const sampleCount = Math.floor(durationSeconds * TARGET_SAMPLE_RATE);
  const samples = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    samples[i] = 0.1 * Math.sin((2 * Math.PI * frequencyHz * i) / TARGET_SAMPLE_RATE);
  }
  return samples;
}
