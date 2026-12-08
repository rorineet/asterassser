// 壁の当たり判定を、見た目(SVGの縁の輪郭)と同じ形にする。
//
// 見た目は「4マスの交点ごとの絵(デュアルグリッド)」なので、当たり判定も同じ構造で持つ。
// 絵の縁(輪郭線)を、折れ線として取り出しておき、円との距離を、折れ線との距離で計算する。
// 距離の格子(巨大な配列)は作らない。メモリも読み込み時間も、ほぼ増えない。
import type { WallTileData } from "./tileData";
import { TILE_SIZE } from "./constants";

// ── SVG から、塗りつぶしの輪郭を取り出す ─────────────────────────────
function tokens(d: string): string[] {
return d.match(/[MmLlHhVvCcSsZz]|-?\d*\.?\d+(?:[eE][-+]?\d+)?/g) ?? [];
}

function parsePath(d: string): number[][] {
const t = tokens(d);
const pts: number[][] = [];
let i = 0, x = 0, y = 0, cmd = "";
let lcx = 0, lcy = 0, hasLast = false;
const num = () => parseFloat(t[i++]);
while (i < t.length) {
if (/^[A-Za-z]$/.test(t[i])) cmd = t[i++];
if (cmd === "Z" || cmd === "z") break;
if (cmd === "M") { x = num(); y = num(); pts.push([x, y]); cmd = "L"; hasLast = false; }
else if (cmd === "m") { x += num(); y += num(); pts.push([x, y]); cmd = "l"; hasLast = false; }
else if (cmd === "L") { x = num(); y = num(); pts.push([x, y]); hasLast = false; }
else if (cmd === "l") { x += num(); y += num(); pts.push([x, y]); hasLast = false; }
else if (cmd === "H") { x = num(); pts.push([x, y]); hasLast = false; }
else if (cmd === "h") { x += num(); pts.push([x, y]); hasLast = false; }
else if (cmd === "V") { y = num(); pts.push([x, y]); hasLast = false; }
else if (cmd === "v") { y += num(); pts.push([x, y]); hasLast = false; }
else if (cmd === "c" || cmd === "s") {
let c1x: number, c1y: number;
if (cmd === "c") { c1x = x + num(); c1y = y + num(); }
else if (hasLast) { c1x = 2 * x - lcx; c1y = 2 * y - lcy; }
else { c1x = x; c1y = y; }
const c2x = x + num(), c2y = y + num();
const ex = x + num(), ey = y + num();
const px = x, py = y;
for (let s = 1; s <= 8; s++) {
const u = s / 8, a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, dd = u ** 3;
pts.push([a * px + b * c1x + c * c2x + dd * ex, a * py + b * c1y + c * c2y + dd * ey]);
}
lcx = c2x; lcy = c2y; hasLast = true; x = ex; y = ey;
} else { i++; } // 知らないコマンドは飛ばす
}
return pts;
}

/** 壁の絵の塗り(#69462e)の輪郭を、0〜1 に正規化して返す。全面塗り(rect)や、見つからないときは null */
export function parseFillContour(svgText: string, size = 256): number[][] | null {
const poly = svgText.match(/<polyline[^>]*\bfill="#69462e"[^>]*\bpoints="([^"]+)"/i)
?? svgText.match(/<polyline[^>]*\bpoints="([^"]+)"[^>]*\bfill="#69462e"/i);
let pts: number[][] | null = null;
if (poly) {
pts = poly[1].trim().split(/\s+/).map((p) => p.split(",").map(parseFloat));
} else {
const path = svgText.match(/<path[^>]*\bfill="#69462e"[^>]*\sd="([^"]+)"/i)
?? svgText.match(/<path[^>]*\sd="([^"]+)"[^>]*\bfill="#69462e"/i);
if (path) pts = parsePath(path[1]);
}
if (!pts || pts.length < 3) return null;
return pts.map(([x, y]) => [x / size, y / size]);
}

// ── 1種類の絵(回転0)の形 ─────────────────────────────────────────────
export interface PieceShape {
poly: Float64Array; // 塗りの多角形 [x0,y0,x1,y1,...](0〜1)。内外判定用
segs: Float64Array; // 本物の輪郭線 [x1,y1,x2,y2,...]。タイルの境界に沿った辺は除く
}

export function makePieceShape(contour: number[][]): PieceShape {
const n = contour.length;
const poly = new Float64Array(n * 2);
contour.forEach(([x, y], i) => { poly[i * 2] = x; poly[i * 2 + 1] = y; });
const eps = 1e-4;
const onBorder = (a: number[], b: number[]) =>
(Math.abs(a[0]) < eps && Math.abs(b[0]) < eps) || (Math.abs(a[0] - 1) < eps && Math.abs(b[0] - 1) < eps) ||
(Math.abs(a[1]) < eps && Math.abs(b[1]) < eps) || (Math.abs(a[1] - 1) < eps && Math.abs(b[1] - 1) < eps);
const list: number[] = [];
for (let i = 0; i < n; i++) {
const a = contour[i], b = contour[(i + 1) % n];
if (onBorder(a, b)) continue; // タイルの境界の辺は、壁の内側のつなぎ目
if (a[0] === b[0] && a[1] === b[1]) continue;
list.push(a[0], a[1], b[0], b[1]);
}
return { poly, segs: new Float64Array(list) };
}

function inPoly(poly: Float64Array, x: number, y: number): boolean {
let inside = false;
const n = poly.length / 2;
for (let i = 0, j = n - 1; i < n; j = i++) {
const xi = poly[i * 2], yi = poly[i * 2 + 1], xj = poly[j * 2], yj = poly[j * 2 + 1];
if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
}
return inside;
}

export interface WallPieces { l: PieceShape; tl: PieceShape; tri: PieceShape; }

/** 3つの SVG(文字列)から、形を作る。どれかが読めなければ null */
export function buildWallPieces(svg: { l: string; tl: string; tri: string }): WallPieces | null {
const l = parseFillContour(svg.l), tl = parseFillContour(svg.tl), tri = parseFillContour(svg.tri);
if (!l || !tl || !tri) return null;
return { l: makePieceShape(l), tl: makePieceShape(tl), tri: makePieceShape(tri) };
}

/** デバッグ表示用: 輪郭の読み込みの状態(未開始 / 読み込み中 / OK / 失敗の理由) */
export const wallShapeStatus = { text: "未開始" };

/** ブラウザで、3つの SVG を読んで形を作る */
export async function loadWallPieces(base = "/game-assets/walls"): Promise<WallPieces | null> {
wallShapeStatus.text = "読み込み中";
try {
const [l, tl, tri] = await Promise.all(
["dirt_l", "dirt_tl", "dirt_tri"].map((n) => fetch(`${base}/${n}.svg`).then((r) => {
if (!r.ok) throw new Error(`${n}.svg ${r.status}`);
return r.text();
})),
);
const pieces = buildWallPieces({ l, tl, tri });
if (!pieces) {
wallShapeStatus.text = "失敗:SVGの形を取り出せない";
console.warn("[wallShape] SVG から輪郭を取り出せませんでした(塗りの色 #69462e の図形が見つからない)。マス判定のまま動きます");
return null;
}
wallShapeStatus.text = "OK";
return pieces;
} catch (e) {
wallShapeStatus.text = "失敗:" + (e instanceof Error ? e.message : String(e));
console.error("[wallShape] SVG の読み込みに失敗:", e);
return null;
}
}

// ── 回転(時計回り k×90度)。シェーダー・tileData.ts と同じ向き ──────────
// ワールドの相対位置 c(タイル中心から)→ 絵の座標 s
function toLocal(k: number, cx: number, cy: number, out: number[]) {
if (k === 0) { out[0] = cx; out[1] = cy; }
else if (k === 1) { out[0] = cy; out[1] = -cx; }
else if (k === 2) { out[0] = -cx; out[1] = -cy; }
else { out[0] = -cy; out[1] = cx; }
}
// 絵の座標のベクトル s → ワールドのベクトル c
function toWorld(k: number, sx: number, sy: number, out: number[]) {
if (k === 0) { out[0] = sx; out[1] = sy; }
else if (k === 1) { out[0] = -sy; out[1] = sx; }
else if (k === 2) { out[0] = -sx; out[1] = -sy; }
else { out[0] = sy; out[1] = -sx; }
}

export interface Contact {
/** 符号つき距離(ワールド単位)。壁の外が正、壁の中が負 */
dist: number;
/** 壁の外へ向かう、単位ベクトル(輪郭線から離れる向き) */
nx: number; ny: number;
/** 壁の中の深い所で、近くに輪郭線が無い(タイルの判定で押し出す必要がある) */
deep: boolean;
}

export class WallShape {
private tiles: WallTileData;
private pieces: WallPieces;
private tmp = [0, 0];
private tmp2 = [0, 0];

constructor(tiles: WallTileData, pieces: WallPieces) {
this.tiles = tiles;
this.pieces = pieces;
}

private shapeOf(code: number): PieceShape { return code >> 2 === 2 ? this.pieces.tl : code >> 2 === 3 ? this.pieces.tri : this.pieces.l; }

/**
* 点 (px,py) の、壁との符号つき距離と、外向きの法線。近くに壁が無ければ false。
* maxDist: 壁の外にいるとき、この距離(ワールド単位)より遠い輪郭は調べない(円の半径を渡すと速い)。
* 壁の中にいるときは、いくらでも遠くまで、一番近い輪郭を探す。
*/
query(px: number, py: number, out: Contact, maxDist = Infinity): boolean {
const { cols, rows, data } = this.tiles;
const ux = px / TILE_SIZE + 0.5, uy = py / TILE_SIZE + 0.5;
const vx = Math.floor(ux), vy = Math.floor(uy);

// 点が入っているタイル(マップの外は、全面が壁)
let full = true, a0 = 0, b0 = 0;
if (vx >= 0 && vy >= 0 && vx < cols && vy < rows) {
const i = (vy * cols + vx) * 4;
full = data[i] === 1; a0 = data[i + 1]; b0 = data[i + 2];
}

// 内外
let inside: boolean;
if (full) inside = true;
else if (a0 === 0 && b0 === 0) inside = false;
else {
inside = false;
const lx = ux - vx - 0.5, ly = uy - vy - 0.5;
if (a0 !== 0) { toLocal(a0 & 3, lx, ly, this.tmp); inside = inPoly(this.shapeOf(a0).poly, this.tmp[0] + 0.5, this.tmp[1] + 0.5); }
if (!inside && b0 !== 0) { toLocal(b0 & 3, lx, ly, this.tmp); inside = inPoly(this.shapeOf(b0).poly, this.tmp[0] + 0.5, this.tmp[1] + 0.5); }
}

// 距離: 周り 3×3 タイルの輪郭線のうち、一番近いもの
const maxD = inside ? Infinity : maxDist / TILE_SIZE;
let best = Infinity, bnx = 0, bny = 0;
for (let dy = -1; dy <= 1; dy++) {
const ty = vy + dy;
if (ty < 0 || ty >= rows) continue;
for (let dx = -1; dx <= 1; dx++) {
const tx = vx + dx;
if (tx < 0 || tx >= cols) continue;
const i = (ty * cols + tx) * 4;
const ca = data[i + 1], cb = data[i + 2];
if (ca === 0 && cb === 0) continue; // このタイルには、輪郭が無い
if (maxD !== Infinity) { // 届かないタイルは、飛ばす
const ddx = Math.max(tx - ux, 0, ux - (tx + 1)), ddy = Math.max(ty - uy, 0, uy - (ty + 1));
if (ddx * ddx + ddy * ddy > maxD * maxD) continue;
}
const cx = ux - tx - 0.5, cy = uy - ty - 0.5; // このタイルの中心から見た位置(タイル単位)
for (let pc = 0; pc < 2; pc++) {
const code = pc === 0 ? ca : cb;
if (code === 0) continue;
const k = code & 3;
toLocal(k, cx, cy, this.tmp);
const sx = this.tmp[0] + 0.5, sy = this.tmp[1] + 0.5;
const segs = this.shapeOf(code).segs;
for (let s = 0; s < segs.length; s += 4) {
const ax = segs[s], ay = segs[s + 1];
const ex = segs[s + 2] - ax, ey = segs[s + 3] - ay;
const len2 = ex * ex + ey * ey;
let u = len2 > 0 ? ((sx - ax) * ex + (sy - ay) * ey) / len2 : 0;
u = u < 0 ? 0 : u > 1 ? 1 : u;
const rx = sx - (ax + ex * u), ry = sy - (ay + ey * u);
const d2 = rx * rx + ry * ry;
if (d2 < best) {
best = d2;
toWorld(k, rx, ry, this.tmp2); // 輪郭 → 点 の向きを、ワールドへ戻す
bnx = this.tmp2[0]; bny = this.tmp2[1];
}
}
}
}
}

if (best === Infinity) {
out.nx = 0; out.ny = 0;
if (inside) { out.dist = -Infinity; out.deep = true; return true; } // 壁の奥: 近くに輪郭が無い
out.dist = Infinity; out.deep = false;
return false; // 近くに壁が無い
}
const d = Math.sqrt(best); // タイル単位
out.dist = (inside ? -d : d) * TILE_SIZE;
out.deep = false;
const len = Math.hypot(bnx, bny);
if (len < 1e-12) { out.nx = 0; out.ny = 0; return true; }
// 外にいれば「輪郭 → 点」が外向き。中にいれば、その逆(点 → 輪郭)が外向き
const sgn = inside ? -1 : 1;
out.nx = (bnx / len) * sgn;
out.ny = (bny / len) * sgn;
return true;
}
}


