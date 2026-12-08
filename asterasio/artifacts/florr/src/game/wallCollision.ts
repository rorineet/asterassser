// 壁(動かない物体)からの押し出し。モブもプレイヤーも、これ1つを使う。
// 旧版の問題:
// 1. 重なりを毎回 20% ずつしか解消しなかった(壁は動かないので、全部その場で解消してよい)
// 2. 中心が壁の中に入ると、「一番近い面」へ押していたが、そこが隣の壁だと、壁の中を横滑りして出られなかった
import { gardenPassable } from "./gardenMap";
import { TILE_SIZE } from "./constants";
import { WallShape, loadWallPieces } from "./wallShape";
import type { Contact } from "./wallShape";
import { buildGardenWallTileData } from "./tileData";

/** 調整用(通常は変えない)。restitution: 通常の移動速度が壁で跳ねる割合(0 = 跳ねずに、壁沿いに滑る) */
export const wallTuning = { restitution: 0, iterations: 3 };

// 壁の形(絵の輪郭)。設定されていれば、それで判定する。なければ、従来のマス単位(四角)で判定する。
let shape: WallShape | null = null;
export function setWallShape(s: WallShape | null) { shape = s; wallDebug.shape = !!s; }

// ── 庭マップの壁の形を、読み込む(何回呼んでも、読み込みは最初の1回だけ) ──
let shapeInit: "none" | "loading" | "done" = "none";
export function ensureGardenWallShape() {
if (shapeInit !== "none") return;
shapeInit = "loading";
if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("wallshape") === "0") {
shapeInit = "done"; // ?wallshape=0 のときは、従来のマス判定のまま
return;
}
void loadWallPieces().then((pieces) => {
if (pieces) setWallShape(new WallShape(buildGardenWallTileData(), pieces));
shapeInit = "done";
});
}

/** デバッグ表示用: 壁の形が有効か / プレイヤーが1フレームに押し戻された量 / 手前で削った速度 / ペタルが被弾した回数(累計) */
export const wallDebug = { shape: false, playerPush: 0, clip: 0, petalHits: 0 };
const contact: Contact = { dist: 0, nx: 0, ny: 0, deep: false };

interface Body {
x: number; y: number; vx: number; vy: number;
knockbackVX?: number; knockbackVY?: number; // ノックバック・バブル推進の速度(あれば、bounce の対象)
}

/**
* 壁に向かう速度を処理する。
* 通常の移動速度(vx, vy)は、ほぼ止める(RESTITUTION)。
* ノックバック・バブル推進(knockbackVX/VY)は、bounce > 0 なら、壁の法線で跳ね返す(反射)。
*/
function cancelIntoWall(b: Body, nx: number, ny: number, bounce: number) {
const into = b.vx * nx + b.vy * ny;
if (into < 0) {
b.vx -= nx * into * (1 + wallTuning.restitution);
b.vy -= ny * into * (1 + wallTuning.restitution);
}
if (bounce > 0 && b.knockbackVX !== undefined && b.knockbackVY !== undefined) {
const kn = b.knockbackVX * nx + b.knockbackVY * ny;
if (kn < 0) {
b.knockbackVX -= nx * kn * (1 + bounce);
b.knockbackVY -= ny * kn * (1 + bounce);
}
}
}

/** 中心が壁の中にあるとき、通路に面した一番近い面の外へ出す(なければ、近くの通路マスの中心へ) */
function escapeWallInterior(b: Body, r: number, bounce: number): boolean {
const tx = Math.floor(b.x / TILE_SIZE), ty = Math.floor(b.y / TILE_SIZE);
if (gardenPassable(tx, ty)) return false;

const faces: [number, number, number][] = [
[-1, 0, b.x - tx * TILE_SIZE],
[1, 0, (tx + 1) * TILE_SIZE - b.x],
[0, -1, b.y - ty * TILE_SIZE],
[0, 1, (ty + 1) * TILE_SIZE - b.y],
];
let best: [number, number, number] | null = null;
for (const f of faces) {
if (gardenPassable(tx + f[0], ty + f[1]) && (!best || f[2] < best[2])) best = f;
}
if (best) {
const push = best[2] + r + 1;
b.x += best[0] * push;
b.y += best[1] * push;
cancelIntoWall(b, best[0], best[1], bounce);
return true;
}

// 壁が2枚以上の厚みで、通路に面した面が無い: 近くの通路マスの中心へ移す
let bd = Infinity, bx = b.x, by = b.y;
for (let rad = 1; rad <= 6 && bd === Infinity; rad++) {
for (let oy = -rad; oy <= rad; oy++) {
for (let ox = -rad; ox <= rad; ox++) {
if (!gardenPassable(tx + ox, ty + oy)) continue;
const cx = (tx + ox + 0.5) * TILE_SIZE, cy = (ty + oy + 0.5) * TILE_SIZE;
const d = (cx - b.x) ** 2 + (cy - b.y) ** 2;
if (d < bd) { bd = d; bx = cx; by = cy; }
}
}
}
b.x = bx; b.y = by;
b.vx = 0; b.vy = 0;
return true;
}

/**
* 半径 r の円を、壁タイルから押し出す。
* bounce: ノックバック・バブル推進を、壁で跳ね返す強さ(0 = 跳ね返さない、1 = 同じ速さで跳ね返る)
* smooth: 壁の輪郭のでこぼこをならす幅(ワールド単位)。0 = 輪郭どおり。プレイヤー用(滑らかに壁沿いを動くため)
*/
export function pushOutOfWalls(b: Body, r: number, bounce = 0, smooth = 0, track = false) {
const bx = b.x, by = b.y;
pushOutOfWallsInner(b, r, bounce, smooth);
if (track) wallDebug.playerPush += Math.hypot(b.x - bx, b.y - by);
}

function pushOutOfWallsInner(b: Body, r: number, bounce: number, smooth: number) {
if (shape) {
if (smooth > 0) pushOutOfShapeSmooth(b, r, bounce, shape, smooth);
else pushOutOfShape(b, r, bounce, shape);
return;
}
escapeWallInterior(b, r, bounce);

const tx0 = Math.floor((b.x - r) / TILE_SIZE), tx1 = Math.floor((b.x + r) / TILE_SIZE);
const ty0 = Math.floor((b.y - r) / TILE_SIZE), ty1 = Math.floor((b.y + r) / TILE_SIZE);
for (let ty = ty0; ty <= ty1; ty++) {
for (let tx = tx0; tx <= tx1; tx++) {
if (gardenPassable(tx, ty)) continue;
const nearX = Math.max(tx * TILE_SIZE, Math.min((tx + 1) * TILE_SIZE, b.x));
const nearY = Math.max(ty * TILE_SIZE, Math.min((ty + 1) * TILE_SIZE, b.y));
const dx = b.x - nearX, dy = b.y - nearY;
const d2 = dx * dx + dy * dy;
if (d2 >= r * r || d2 <= 0.0001) continue;
// 壁タイルのつなぎ目に当たる「ゴースト接触」を無視する:
// 円が、タイルの角に当たっていて、その角のすぐ隣(横か縦)も壁なら、そこは壁の内側のつなぎ目。
// 本物の面は、隣のタイルが受け止めるので、ここで斜めの力を足すと、壁沿いに押し戻されてしまう。
const sx = dx > 0.001 ? 1 : dx < -0.001 ? -1 : 0;
const sy = dy > 0.001 ? 1 : dy < -0.001 ? -1 : 0;
if (sx !== 0 && sy !== 0 && (!gardenPassable(tx + sx, ty) || !gardenPassable(tx, ty + sy))) continue;

const d = Math.sqrt(d2);
const nx = dx / d, ny = dy / d;
b.x += nx * (r - d);
b.y += ny * (r - d);
cancelIntoWall(b, nx, ny, bounce);
}
}
}

/** 絵の輪郭(WallShape)で、円を押し出す。壁の中でも、一番近い輪郭の外へ、まっすぐ出る */
function pushOutOfShape(b: Body, r: number, bounce: number, sh: WallShape) {
for (let it = 0; it < wallTuning.iterations; it++) {
if (!sh.query(b.x, b.y, contact, r)) return; // 近くに壁が無い(半径 r の内側だけ調べる)
if (contact.deep) { // 厚い壁の奥: 近くに輪郭が無いので、マス単位で出す
if (!escapeWallInterior(b, r, bounce)) return;
continue;
}
if (contact.dist >= r) return; // 届いていない
const depth = r - contact.dist; // 壁の中(dist < 0)なら、r より大きく押し出す
b.x += contact.nx * depth;
b.y += contact.ny * depth;
cancelIntoWall(b, contact.nx, contact.ny, bounce);
}
}

// ── プレイヤー用: 輪郭のでこぼこを、ならして判定する ─────────────────────
// 輪郭どおりだと、壁沿いに速く動いたとき、でこぼこで、位置が細かく揺れて、画面がガクガクする。
// 壁までの距離を、周りの9点の重み付き平均にして(ぼかして)、その勾配で押し出すと、滑らかになる。
const W9: [number, number, number][] = [
[0, 0, 4], [1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 1], [1, -1, 1], [-1, 1, 1], [-1, -1, 1],
];
function smoothDist(sh: WallShape, x: number, y: number, far: number, h: number): number {
let sum = 0, wsum = 0;
for (const [ox, oy, w] of W9) {
let d: number;
if (!sh.query(x + ox * h, y + oy * h, contact, far)) d = far; // 近くに壁なし
else if (contact.deep) d = -far;
else d = contact.dist > far ? far : contact.dist < -far ? -far : contact.dist;
sum += d * w; wsum += w;
}
return sum / wsum;
}

function pushOutOfShapeSmooth(b: Body, r: number, bounce: number, sh: WallShape, h: number) {
const far = r + 3 * h;
const e = Math.max(4, h * 0.5);
for (let it = 0; it < 3; it++) {
const d = smoothDist(sh, b.x, b.y, far, h);
if (d >= r) break;
const gx = (smoothDist(sh, b.x + e, b.y, far, h) - smoothDist(sh, b.x - e, b.y, far, h)) / (2 * e);
const gy = (smoothDist(sh, b.x, b.y + e, far, h) - smoothDist(sh, b.x, b.y - e, far, h)) / (2 * e);
const gl = Math.hypot(gx, gy);
if (gl < 1e-6) break;
const nx = gx / gl, ny = gy / gl;
const depth = r - d;
b.x += nx * depth; b.y += ny * depth;
cancelIntoWall(b, nx, ny, bounce);
}
// 念のため: 円の中心が壁の中に入ったり、深く食い込んだりしないよう、輪郭どおりに、半径の6割だけ守る
pushOutOfShape(b, r * 0.6, bounce, sh);
}

/**
* 動く「前」に、壁に向かう移動速度を、ちょうど壁に届くところまでに制限する(プレイヤー用)。
* 壁にめり込んでから押し戻す、のではなく、壁の手前できれいに止まり、斜めなら、壁沿いに滑る。
* 壁沿いの速度は、そのまま残る。ノックバック・バブル推進(knockbackVX/VY)には、触らない。
*/
export function limitVelocityIntoWalls(b: Body, r: number, smooth: number, dt: number) {
if (dt <= 0) return;
const sh = shape;
const h = sh && smooth > 0 ? smooth : 0;
const far = r + 3 * h + Math.hypot(b.vx, b.vy) * dt + 4;
let d: number, nx: number, ny: number;
if (sh && h > 0) {
d = smoothDist(sh, b.x, b.y, far, h);
if (d >= far) return;
const e = Math.max(4, h * 0.5);
const gx = (smoothDist(sh, b.x + e, b.y, far, h) - smoothDist(sh, b.x - e, b.y, far, h)) / (2 * e);
const gy = (smoothDist(sh, b.x, b.y + e, far, h) - smoothDist(sh, b.x, b.y - e, far, h)) / (2 * e);
const gl = Math.hypot(gx, gy);
if (gl < 1e-6) return;
nx = gx / gl; ny = gy / gl;
} else if (sh) {
if (!sh.query(b.x, b.y, contact, far) || contact.deep) return;
d = contact.dist; nx = contact.nx; ny = contact.ny;
} else {
// 壁の形が使えないとき: マス単位(四角)で、一番近い壁までの距離と向きを求める
d = Infinity; nx = 0; ny = 0;
const tx0 = Math.floor((b.x - far) / TILE_SIZE), tx1 = Math.floor((b.x + far) / TILE_SIZE);
const ty0 = Math.floor((b.y - far) / TILE_SIZE), ty1 = Math.floor((b.y + far) / TILE_SIZE);
for (let ty = ty0; ty <= ty1; ty++) {
for (let tx = tx0; tx <= tx1; tx++) {
if (gardenPassable(tx, ty)) continue;
const px = Math.max(tx * TILE_SIZE, Math.min((tx + 1) * TILE_SIZE, b.x));
const py = Math.max(ty * TILE_SIZE, Math.min((ty + 1) * TILE_SIZE, b.y));
const dx = b.x - px, dy = b.y - py;
const dd = Math.hypot(dx, dy);
if (dd < 1e-6) return; // すでに壁の中: 押し出しに任せる
// 壁タイルのつなぎ目の角は無視する(隣も壁なら、本物の面ではない)
const sx = dx > 0.001 ? 1 : dx < -0.001 ? -1 : 0, sy = dy > 0.001 ? 1 : dy < -0.001 ? -1 : 0;
if (sx !== 0 && sy !== 0 && (!gardenPassable(tx + sx, ty) || !gardenPassable(tx, ty + sy))) continue;
if (dd < d) { d = dd; nx = dx / dd; ny = dy / dd; }
}
}
if (d === Infinity) return;
}
const into = b.vx * nx + b.vy * ny; // 壁に向かう速度(負)
if (into >= 0) return;
// このフレームで進める、壁までの距離(ちょうど届く速さまで)。すでにめり込んでいれば、0
const room = Math.max(0, d - r);
const allowed = -room / dt; // 許す、壁へ向かう速さ(0 以下)
if (into < allowed) { // 速すぎる分だけ、法線方向を削る
const cut = allowed - into;
b.vx += nx * cut;
b.vy += ny * cut;
wallDebug.clip = cut;
}
}
