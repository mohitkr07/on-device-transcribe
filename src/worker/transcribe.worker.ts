import { loadModel, type LoadedModel } from './modelLoader';
import { transcribe } from './inference';
import type { WorkerInMessage, WorkerOutMessage } from './workerTypes';

/**
 * Minimal typed view of the worker global — deliberately not pulling in the
 * "webworker" lib (it conflicts with the "dom" lib the rest of the app uses)
 * for a couple of methods we call directly.
 */
const ctx = self as unknown as {
  postMessage(message: WorkerOutMessage): void;
  onmessage: ((event: MessageEvent<WorkerInMessage>) => void) | null;
};

let loaded: LoadedModel | null = null;

function post(message: WorkerOutMessage): void {
  ctx.postMessage(message);
}

ctx.onmessage = async (event) => {
  const message = event.data;

  try {
    switch (message.type) {
      case 'LOAD_MODEL': {
        loaded = await loadModel(message.modelKey, (file, loaded_, total) => {
          post({ type: 'DOWNLOAD_PROGRESS', file, loaded: loaded_, total });
        });
        post({ type: 'MODEL_READY', modelKey: message.modelKey, compute: loaded.compute, cache: loaded.cache });
        break;
      }

      case 'TRANSCRIBE': {
        if (!loaded) {
          post({ type: 'ERROR', message: 'Model not loaded yet — send LOAD_MODEL first.' });
          break;
        }
        const segments = await transcribe(loaded.pipeline, message.audio);
        post({ type: 'DONE', segments });
        break;
      }

      case 'CANCEL': {
        // Phase 1 has nothing in-flight to cancel; wired up for Phase 3+.
        break;
      }
    }
  } catch (err) {
    post({ type: 'ERROR', message: err instanceof Error ? err.message : String(err) });
  }
};
