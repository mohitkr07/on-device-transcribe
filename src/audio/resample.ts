import { TARGET_SAMPLE_RATE } from '../lib/constants';

/** Resamples to Whisper's required 16kHz mono PCM. Downmix and resample both happen
 * in one OfflineAudioContext render — a multi-channel source connected to a mono
 * destination is downmixed per the Web Audio spec's default channel interpretation. */
export async function resampleTo16kMono(buffer: AudioBuffer): Promise<Float32Array> {
  if (buffer.sampleRate === TARGET_SAMPLE_RATE && buffer.numberOfChannels === 1) {
    return buffer.getChannelData(0).slice();
  }

  const targetLength = Math.ceil(buffer.duration * TARGET_SAMPLE_RATE);
  const offlineCtx = new OfflineAudioContext(1, targetLength, TARGET_SAMPLE_RATE);

  const source = offlineCtx.createBufferSource();
  source.buffer = buffer;
  source.connect(offlineCtx.destination);
  source.start();

  const rendered = await offlineCtx.startRendering();
  return rendered.getChannelData(0).slice();
}
