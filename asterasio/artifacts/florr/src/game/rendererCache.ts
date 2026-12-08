// Offscreen canvas cache for mob / petal canvas renderers.
// Renderers draw on a 128×128 canvas; we cache the result per ID so each
// renderer runs exactly once and we use drawImage for all subsequent frames.

import { mobRenderers, petalRenderers } from './mainRenderers.js';

const RENDER_SIZE = 128;

const mobCache   = new Map<number, HTMLCanvasElement>();
const petalCache = new Map<number, HTMLCanvasElement>();

function bake(renderer: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas   = document.createElement('canvas');
  canvas.width   = RENDER_SIZE;
  canvas.height  = RENDER_SIZE;
  const ctx      = canvas.getContext('2d')!;
  renderer(ctx);
  return canvas;
}

export function getMobCanvas(id: number): HTMLCanvasElement | null {
  if (mobRenderers[id] === undefined) return null;
  if (!mobCache.has(id)) mobCache.set(id, bake(mobRenderers[id]));
  return mobCache.get(id)!;
}

export function getPetalCanvas(id: number): HTMLCanvasElement | null {
  if (petalRenderers[id] === undefined) return null;
  if (!petalCache.has(id)) petalCache.set(id, bake(petalRenderers[id]));
  return petalCache.get(id)!;
}

/** Eagerly bake all renderers (call once at startup after DOM is ready). */
export function preloadAllRenderers(): void {
  for (const id of Object.keys(mobRenderers))   getMobCanvas(Number(id));
  for (const id of Object.keys(petalRenderers)) getPetalCanvas(Number(id));
}
