import type { Biome } from "./constants";
import { WORLD_W, WORLD_H, TILE_SIZE } from "./constants";

export const COLS = Math.ceil(WORLD_W / TILE_SIZE);
export const ROWS = Math.ceil(WORLD_H / TILE_SIZE);
export { COLS as BIOME_COLS, ROWS as BIOME_ROWS };

// Noise helpers
function h(x: number, y: number, s: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.3) * 43758.5453;
  return n - Math.floor(n);
}
function sn(x: number, y: number, s: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return h(ix,iy,s)+(h(ix+1,iy,s)-h(ix,iy,s))*ux+(h(ix,iy+1,s)-h(ix,iy,s))*uy+(h(ix,iy,s)-h(ix+1,iy,s)+h(ix+1,iy+1,s)-h(ix,iy+1,s))*ux*uy;
}
function fbm(x: number, y: number, s: number, oct = 3) {
  let v=0,a=0.5,f=1,m=0;
  for(let i=0;i<oct;i++){v+=sn(x*f,y*f,s+i*100)*a;m+=a;a*=0.5;f*=2;}
  return v/m;
}

/**
 * Biome layout (matches florr.io world map):
 * - Garden    : left-top (large)
 * - Desert    : left-middle
 * - Ant Hell  : left-bottom
 * - Ocean     : top-center (wide)
 * - Jungle    : top-right
 * - Sewers    : center (maze area)
 * - Hel       : far right
 * - Factory   : right (below Hel)
 */
function getBiomeAt(nx: number, ny: number): Biome {
  const n1 = fbm(nx * 4, ny * 4, 1);
  const n2 = fbm(nx * 4, ny * 4, 700);
  const jitter = (n1 - 0.5) * 0.06;

  // Hel: far right, upper
  if (nx > 0.78 + jitter && ny < 0.55 + jitter) return "hel";

  // Factory: far right, lower
  if (nx > 0.72 + jitter && ny > 0.45 + jitter) return "factory";

  // Ocean: top band
  const oceanEdge = 0.28 + jitter;
  if (ny < oceanEdge && nx > 0.28 + jitter && nx < 0.78 + jitter) return "ocean";

  // Jungle: top-right, adjacent to ocean
  if (nx > 0.52 + jitter && ny < 0.52 + jitter && nx < 0.78 + jitter) return "jungle";

  // Sewers: center zone
  const sewX = 0.38 + jitter, sewX2 = 0.68 + jitter;
  const sewY = 0.42 + jitter, sewY2 = 0.75 + jitter;
  if (nx > sewX && nx < sewX2 && ny > sewY && ny < sewY2) return "sewers";

  // Desert: left-middle
  const dstY1 = 0.33 + jitter, dstY2 = 0.64 + jitter;
  if (nx < 0.38 + jitter && ny > dstY1 && ny < dstY2) return "desert";

  // Ant Hell: left-bottom
  if (nx < 0.55 + jitter && ny > 0.60 + jitter) return "antHell";

  // Garden: left-top (default left half)
  return "garden";
}

const BIOME_IDS: Biome[] = ["garden","desert","ocean","jungle","antHell","sewers","hel","factory"];
const grid = new Uint8Array(COLS * ROWS);

for (let ty = 0; ty < ROWS; ty++) {
  for (let tx = 0; tx < COLS; tx++) {
    const b = getBiomeAt(tx / COLS, ty / ROWS);
    grid[ty * COLS + tx] = BIOME_IDS.indexOf(b);
  }
}

export function getBiome(tx: number, ty: number): Biome {
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return "garden";
  return BIOME_IDS[grid[ty * COLS + tx]];
}

export function getBiomeAtWorld(wx: number, wy: number): Biome {
  return getBiome(Math.floor(wx / TILE_SIZE), Math.floor(wy / TILE_SIZE));
}

// Biome spawn positions (world coords) for map selection
export const BIOME_SPAWN: Partial<Record<Biome, { x: number; y: number }>> = {
  garden:  { x: 59 * TILE_SIZE + TILE_SIZE / 2, y: 40 * TILE_SIZE + TILE_SIZE / 2 }, // known passable tile in garden map
  desert:  { x: WORLD_W * 0.20, y: WORLD_H * 0.50 },
  ocean:   { x: WORLD_W * 0.50, y: WORLD_H * 0.18 },
  jungle:  { x: WORLD_W * 0.62, y: WORLD_H * 0.35 },
  antHell: { x: WORLD_W * 0.25, y: WORLD_H * 0.72 },
  sewers:  { x: WORLD_W * 0.50, y: WORLD_H * 0.58 },
  hel:     { x: WORLD_W * 0.84, y: WORLD_H * 0.32 },
  factory: { x: WORLD_W * 0.80, y: WORLD_H * 0.60 },
};
