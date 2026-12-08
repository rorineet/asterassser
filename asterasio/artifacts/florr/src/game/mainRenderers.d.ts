// Type declarations for mainRenderers.js
// Each renderer draws a 128×128 canvas sprite at identity transform

export type CanvasRenderer = (ctx: CanvasRenderingContext2D) => void;

export declare const mobRenderers: Record<number, CanvasRenderer>;
export declare const petalRenderers: Record<number, CanvasRenderer>;
