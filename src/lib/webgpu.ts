/** D-005: gate on a real adapter, not just the property existing. Shared between
 * the worker (actual model device selection) and the main thread (capability
 * display) — both contexts expose `navigator.gpu` per the WebGPU spec. */
export async function detectWebGPU(): Promise<boolean> {
  const gpu = (navigator as unknown as { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
  if (!gpu) return false;
  try {
    return (await gpu.requestAdapter()) != null;
  } catch {
    return false;
  }
}
