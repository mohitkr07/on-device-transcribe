/** Thrown when the browser can't decode a file — corrupt data or an unsupported codec. */
export class AudioDecodeError extends Error {}

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioContext();
  }
  return sharedAudioContext;
}

/** Decodes a user-picked file to raw PCM. Runs on the main thread — this is browser
 * media decoding, not model inference, so it doesn't violate invariant #2. */
export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  const arrayBuffer = await file.arrayBuffer();
  try {
    return await getAudioContext().decodeAudioData(arrayBuffer);
  } catch {
    throw new AudioDecodeError(
      `Could not decode "${file.name}" — the file may be corrupt or in an unsupported format.`,
    );
  }
}
