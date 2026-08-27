import { useEffect, useState } from 'react';
import { AudioDecodeError, decodeAudioFile } from './audio/decode';
import { chunkAudio } from './audio/chunk';
import { ACCEPT_ATTR, isAcceptedFile } from './audio/fileTypes';
import { resampleTo16kMono } from './audio/resample';
import { ChunkProgress } from './components/ChunkProgress';
import { DownloadProgress } from './components/DownloadProgress';
import { ErrorBanner } from './components/ErrorBanner';
import { ExportButtons } from './components/ExportButtons';
import { FileDropzone } from './components/FileDropzone';
import { ModelPicker } from './components/ModelPicker';
import { PrivacyBanner } from './components/PrivacyBanner';
import { TranscriptView } from './components/TranscriptView';
import { useCapabilities } from './hooks/useCapabilities';
import { useTranscriber } from './hooks/useTranscriber';
import { toFriendlyMessage } from './lib/errorMessages';
import { DEFAULT_MODEL_KEY, type ModelKey } from './lib/constants';

function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return online;
}

function App() {
  const { state, loadModel, transcribeChunks } = useTranscriber();
  const capabilities = useCapabilities();
  const isOnline = useOnlineStatus();
  const [modelKey, setModelKey] = useState<ModelKey>(DEFAULT_MODEL_KEY);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setFileError(null);
    setFileName(file.name);

    if (!isAcceptedFile(file)) {
      setFileError(`"${file.name}" doesn't look like an audio/video file.`);
      return;
    }

    try {
      const audioBuffer = await decodeAudioFile(file);
      const mono16k = await resampleTo16kMono(audioBuffer);
      const chunks = chunkAudio(mono16k);
      await transcribeChunks(chunks);
    } catch (err) {
      setFileError(err instanceof AudioDecodeError || err instanceof Error ? err.message : String(err));
    }
  };

  const isBusy = state.status === 'loading-model' || state.status === 'transcribing';
  const runningWithoutAcceleration = capabilities.checked && !capabilities.webgpu && !capabilities.webAssemblySimd;

  return (
    <div className="app-shell">
      <PrivacyBanner />

      <div className="app">
        <header className="hero">
          <h1>Private Audio Transcription</h1>
          <p className="hero__subtitle">
            Transcribe audio and video entirely in your browser. Nothing is ever uploaded — the model downloads once,
            then everything else runs completely offline.
          </p>
          <ul className="trust-badges">
            <li>🔒 On-device only</li>
            <li>📡 Works offline after first load</li>
            <li>🚫 No servers, no accounts, no tracking</li>
          </ul>
        </header>

        {capabilities.checked && !capabilities.webAssembly ? (
          <ErrorBanner
            variant="fatal"
            message="This browser doesn't support WebAssembly, which this app requires to run the transcription model locally. Please try a recent version of Chrome, Firefox, Edge, or Safari."
          />
        ) : (
          <>
            <section className="card">
              <h2>1. Load a model</h2>
              <div className="model-row">
                <ModelPicker value={modelKey} onChange={setModelKey} disabled={isBusy} />
                <button className="button" onClick={() => loadModel(modelKey)} disabled={isBusy}>
                  {state.status === 'loading-model' ? 'Loading…' : 'Load model'}
                </button>
              </div>

              {runningWithoutAcceleration && state.status !== 'model-ready' && state.status !== 'transcribing' && (
                <p className="hint hint--warning">
                  Your browser has neither WebGPU nor WASM SIMD available — transcription will run in compatibility
                  mode and be noticeably slower.
                </p>
              )}

              <DownloadProgress progress={state.downloadProgress} />

              {state.compute && (
                <div className="capability-badges">
                  <span className="badge">{state.compute === 'webgpu' ? '⚡ WebGPU' : '🧮 WASM'}</span>
                  <span className="badge">💾 cached via {state.cacheBackend}</span>
                  {state.cacheBackend === 'none' && (
                    <span className="hint hint--warning">Persistent caching isn't available — the model will re-download each visit.</span>
                  )}
                  {!isOnline && <span className="badge badge--muted">📴 offline</span>}
                </div>
              )}
            </section>

            <section className="card">
              <h2>2. Pick a file</h2>
              <FileDropzone accept={ACCEPT_ATTR} disabled={state.status !== 'model-ready'} fileName={fileName} onFile={handleFile} />
              {fileError && <ErrorBanner message={toFriendlyMessage(fileError)} />}
            </section>

            {state.error && <ErrorBanner message={toFriendlyMessage(state.error)} />}

            <ChunkProgress chunkProgress={state.chunkProgress} />

            {state.segments.length > 0 && (
              <section className="card">
                <h2>Transcript</h2>
                <TranscriptView segments={state.segments} />
                <ExportButtons segments={state.segments} baseName={fileName ? fileName.replace(/\.[^./]+$/, '') : 'transcript'} />
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
