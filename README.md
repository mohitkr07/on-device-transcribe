# On-Device Transcribe

Transcribe audio and video entirely in your browser — no server, no API key,
no upload. The speech-recognition model downloads once, then every
transcription runs locally, even offline.

## Why it's private

This isn't just a README claim — it's the whole point of the project, and
it's enforced by the architecture, not just a promise:

- **No backend.** There is no server component at all. The app is a static
  site; every part of the pipeline (decoding, resampling, model inference,
  export) runs in the user's browser.
- **No network calls beyond the one-time model download**, which comes
  straight from Hugging Face's CDN. No analytics, no error-reporting
  beacons, nothing else ever leaves the device.
- **Works offline after the first load.** The model is cached locally
  (OPFS, falling back to IndexedDB) so repeat visits — and the transcription
  itself — need no network connection at all.
- **The UI proves it**, not just states it: a persistent banner, and badges
  showing exactly which compute backend and cache backend are active, so
  there's nothing hidden about what's happening on your machine.

## Features

- Drag-and-drop (or click-to-browse) audio/video file input
- Whisper speech recognition via [Transformers.js](https://github.com/huggingface/transformers.js),
  running on WebGPU when available, with an automatic WASM fallback
- Real, streamed progress — actual bytes-downloaded for the model, actual
  chunk-N-of-M progress for transcription (no fake spinners)
- Export to `.txt` (continuous prose) or `.srt` (standard subtitle format
  with timestamps)
- Choice of model size: Whisper Tiny (~75MB) or Whisper Base (~140MB),
  English-only
- Graceful handling of unsupported browsers, missing WASM SIMD, and
  offline/never-cached model loads

## How it works

```
File input / drag-drop
        │
        ▼
Decode (Web Audio API) → Resample to 16kHz mono → Chunk into ~30s windows
        │
        ▼
Web Worker: Whisper inference (Transformers.js / ONNX Runtime)
   ├─ WebGPU if a real adapter is available
   └─ WASM otherwise
        │
        ▼
Streamed transcript segments → UI (progressive, chunk by chunk)
        │
        ▼
Export: .txt / .srt
```

All model loading and inference happens inside a Web Worker — the main
thread only sends messages and renders state, so the UI never blocks on
inference. The model itself is cached in the browser's Origin Private File
System (falling back to IndexedDB where OPFS isn't available), so it's only
downloaded once.

## Tech stack

- [React](https://react.dev/) + TypeScript + [Vite](https://vitejs.dev/)
- [`@huggingface/transformers`](https://github.com/huggingface/transformers.js) (Transformers.js) running Whisper via ONNX
- Web Workers, OPFS/IndexedDB, and the Web Audio API — all native browser
  APIs, no server SDKs

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL. The first "Load model" click downloads the
selected Whisper model (cached afterward); after that, pick a file to
transcribe.

### Scripts

| Command           | Description                                  |
| ------------------ | --------------------------------------------- |
| `npm run dev`      | Start the Vite dev server                     |
| `npm run build`    | Type-check and build a production bundle      |
| `npm run lint`     | Run Oxlint                                    |
| `npm run preview`  | Preview the production build locally          |

## Browser support

Requires a browser with WebAssembly support. WebGPU is used automatically
when a real GPU adapter is available for faster inference; otherwise the app
falls back to WASM (a WASM-SIMD-capable browser is noticeably faster than
one without, though both work). Unsupported browsers and reduced-capability
environments are detected on load and surfaced clearly in the UI rather than
failing silently.

## Scope (v1)

English-only transcription, one file at a time, no microphone / real-time
streaming. These are deliberate scope choices for the current version, not
missing features.
