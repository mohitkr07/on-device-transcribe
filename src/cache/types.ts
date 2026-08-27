/**
 * Shape required by `@huggingface/transformers`' `env.customCache` (see
 * node_modules/@huggingface/transformers/types/utils/cache.d.ts — not
 * re-exported from the package's public entry, so it's redeclared here
 * structurally; DECISIONS.md D-004).
 */
export interface ModelCacheInterface {
  match(request: string): Promise<Response | undefined>;
  put(
    request: string,
    response: Response,
    progress_callback?: (data: { progress: number; loaded: number; total: number }) => void,
  ): Promise<void>;
  delete?(request: string): Promise<boolean>;
}
