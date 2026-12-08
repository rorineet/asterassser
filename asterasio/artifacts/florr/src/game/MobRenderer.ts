// モブ本体(パーツ込み)を WebGL2 で描く。
// 1パーツ = 1インスタンス。全モブを、インスタンス描画1回で描く。
// 名前・HPバー・レアリティの輪・ダメージ数字などは、これまで通り Canvas 2D 側。
import type { Mob, ActivePetal } from "./types";
import { mobParts, mobCompositeMeta, mobBitmap, mobImg, ingameImg, petalImg, petalIngameFile, partsFor } from "./assets";
import { MOB_FACING_OFFSET, RARITY_COLOR } from "./constants";
import { getPetalCanvas } from "./rendererCache";

const LAYER_PX = 384; // モブ用テクスチャ1層の大きさ(いまの mobBitmap の長辺と同じ)
const PETAL_LAYER_PX = 256; // ペタル用テクスチャ1層の大きさ(ingameImg の長辺と同じ)
const PETAL_LAYER_CAP = 96; // ペタル用の層の数(ペタルの絵 + レアリティ色の丸 + 花16枚)
const FLOWER_DIRS = 16; // 花の瞳の向きの数(向きを、この数に丸めて、焼き込む)
const PETAL_BASE = 1000; // 層番号がこれ以上なら、ペタル用の配列を引く
const FLOATS = 10; // 1インスタンスの float 数
const BODY_ROLES = new Set(["body", "body2", "body3"]);
const POWDER_DOTS: [number, number, number][] = [
  [4.7, -10.65, 5.16], [-0.13, -11.56, 4.77], [4.7, -8.16, 7.51], [-10.25, 3.92, 3.79],
  [-6.79, -0.59, 4.77], [-3.53, -5.68, 5.42], [8.56, 4.96, 5.49], [6.27, -4.64, 5.81],
  [5.62, 0.46, 4.51], [-3.92, 5.68, 3.07], [4.18, 10.91, 5.42], [-0.59, -0.39, 3.27], [0.26, 5.29, 6.73],
];
const POWDER_FLOW_SPEED = 1.0;
const POWDER_FLOW_AMP = 1.0;

// 被弾フラッシュの色(renderer.ts の drawMobWithFlash と同じ)
export const FLASH_RED = [1, 0.2, 0.2]; // #ff3333
export const FLASH_WHITE = [1, 0.9333, 0.8667]; // #ffeedd

const VERT = `#version 300 es
layout(location = 0) in vec4 aGeom; // 中心x, 中心y(ワールド), 幅, 高さ
layout(location = 1) in vec4 aRot; // cos, sin, 層番号, 透明度
layout(location = 2) in vec2 aFlash; // 赤の濃さ, 白の濃さ
uniform vec2 uView;
uniform vec2 uCam;
uniform float uZoom;
out vec2 vUv;
flat out float vLayer;
out float vAlpha;
flat out vec2 vFlash;
void main() {
vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); // (0,0) (1,0) (0,1) (1,1)
vec2 l = (corner - 0.5) * aGeom.zw;
// Canvas の ctx.rotate と同じ向き(時計回り、y 下向き)
vec2 wpos = aGeom.xy + vec2(l.x * aRot.x - l.y * aRot.y, l.x * aRot.y + l.y * aRot.x);
vec2 s = (wpos - uCam) * uZoom + 0.5 * uView;
gl_Position = vec4(s.x / uView.x * 2.0 - 1.0, 1.0 - s.y / uView.y * 2.0, 0.0, 1.0);
vUv = corner;
vLayer = aRot.z;
vAlpha = aRot.w;
vFlash = aFlash;
}`;

const FRAG = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uTex; // モブ
uniform sampler2DArray uTex2; // ペタル
in vec2 vUv;
flat in float vLayer;
in float vAlpha;
flat in vec2 vFlash;
out vec4 outColor;
void main() {
// 勾配は、分岐の外で求める(分岐の中で texture() を使うと、ミップの選択が壊れるため)
vec2 dx = dFdx(vUv), dy = dFdy(vUv);
vec4 p = vLayer >= 1000.0
? textureGrad(uTex2, vec3(vUv, vLayer - 1000.0), dx, dy) // ペタル(乗算済みアルファ)
: textureGrad(uTex, vec3(vUv, vLayer), dx, dy); // モブ
// 不透明な部分だけ着色(Canvas の source-atop と同じ)。先に赤、上から白
if (vFlash.x > 0.0) p.rgb = p.rgb * (1.0 - vFlash.x) + vec3(1.0, 0.2, 0.2) * vFlash.x * p.a;
if (vFlash.y > 0.0) p.rgb = p.rgb * (1.0 - vFlash.y) + vec3(1.0, 0.9333, 0.8667) * vFlash.y * p.a;
outColor = p * vAlpha;
}`;

/** デバッグ表示用: WebGL の初期化の状態(OK / 失敗の理由)。renderer.ts のパネルに出す */
export const mobGLStatus = { text: "未初期化" };

/** 被弾フラッシュの濃さ(赤, 白)。renderer.ts の drawMobWithFlash と同じ式。t = フラッシュの残り秒数 */
export function flashAlphas(t: number): [number, number] {
let fw = t > 0.09 ? 0.25 : 0;
let fr = Math.min(0.45, (t / 0.25) * 0.45);
if (fw <= 0.01) fw = 0;
if (fr <= 0.01) fr = 0;
return [fr, fw];
}

/**
* ペタル用の被弾フラッシュ。絵が小さいので、モブより強く、長めに光らせる。
* t = 残り秒数(PETAL_FLASH_TIME = 0.2 から 0 へ減る)。戻り値 = [赤の濃さ, 白の濃さ]
*/
export function petalFlashAlphas(t: number): [number, number] {
const fw = t > 0.14 ? 0.55 : 0;
const fr = Math.min(0.6, (t / 0.2) * 0.6);
return [fr > 0.01 ? fr : 0, fw];
}

// ── 1パーツ分のインスタンスを書く(Canvas 版 drawMobParts と同じ変換を、CPU で合成する) ──
// 正規化済みの値(wn,hn,cxn,cyn)は、合成画像の長辺 = 1 としたときの大きさ・中心位置。
export function writePartInstance(
out: Float32Array, o: number,
mobX: number, mobY: number, c: number, s: number, // 向き(cos, sin)。ancient spider は (1,0)
sz: number,
wn: number, hn: number, cxn: number, cyn: number,
layer: number, alpha: number,
extraCos: number, extraSin: number, // パーツ自身の追加回転(脚の揺れ)。無ければ (1,0)
shiftX: number, // パーツ座標系での、横方向のずれ(あごの動き)。ワールド単位
flashR: number, flashW: number,
) {
const w = wn * sz, h = hn * sz;
const lx = cxn * sz + shiftX, ly = cyn * sz;
out[o] = mobX + lx * c - ly * s;
out[o + 1] = mobY + lx * s + ly * c;
out[o + 2] = w;
out[o + 3] = h;
out[o + 4] = c * extraCos - s * extraSin; // 合成した回転
out[o + 5] = s * extraCos + c * extraSin;
out[o + 6] = layer;
out[o + 7] = alpha;
out[o + 8] = flashR;
out[o + 9] = flashW;
}

interface PartPlan {
layer: number;
isBody: boolean; isLeg: boolean; isJaw: boolean;
wn: number; hn: number; cxn: number; cyn: number;
}
interface MobPlan {
kind: "parts" | "single";
parts: PartPlan[]; // 後ろ → 手前の順
layer: number; // single 用
wn: number; hn: number; // single 用(長辺 = 1)
}

// ── テクスチャ配列(層 = 絵1枚)。モブ用とペタル用で、1つずつ持つ ─────────────
class LayerArray {
tex: WebGLTexture | null = null;
private map = new Map<string, number>();
private srcs: CanvasImageSource[] = [];
private dirty = false;
private scratch: HTMLCanvasElement;

constructor(private px: number, private cap: number) {
this.scratch = document.createElement("canvas");
this.scratch.width = px; this.scratch.height = px;
}

init(gl: WebGL2RenderingContext) {
this.tex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex);
const levels = Math.floor(Math.log2(this.px)) + 1;
gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, this.px, this.px, this.cap);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

/** 絵を、層に載せる(縦横比は気にせず、層いっぱいに伸ばす。描くときに、縦横比を戻す) */
private upload(gl: WebGL2RenderingContext, layer: number, src: CanvasImageSource): boolean {
const g = this.scratch.getContext("2d");
if (!g) return false;
g.clearRect(0, 0, this.px, this.px);
try { g.drawImage(src, 0, 0, this.px, this.px); } catch { return false; }
gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, this.px, this.px, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.scratch);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
this.dirty = true;
return true;
}

/** 層番号を返す。読み込み前・層が満杯なら -1 */
ensure(gl: WebGL2RenderingContext, key: string, src: HTMLImageElement | HTMLCanvasElement | null): number {
const have = this.map.get(key);
if (have !== undefined) return have;
if (!src) return -1;
if (src instanceof HTMLImageElement && (!src.complete || src.naturalWidth === 0)) return -1;
const layer = this.srcs.length;
if (layer >= this.cap) return -1;
if (!this.upload(gl, layer, src)) return -1;
this.srcs.push(src);
this.map.set(key, layer);
return layer;
}

has(key: string): boolean { return this.map.has(key); }

/** 新しい層が増えていれば、ミップマップを作り直す(描く直前に1回) */
mip(gl: WebGL2RenderingContext) {
if (!this.dirty) return;
gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex);
gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
this.dirty = false;
}

/** コンテキスト復旧後: 元の絵から、層を作り直す(層の番号は、そのまま) */
restore(gl: WebGL2RenderingContext) {
for (let i = 0; i < this.srcs.length; i++) this.upload(gl, i, this.srcs[i]);
}

dispose(gl: WebGL2RenderingContext) { if (this.tex) gl.deleteTexture(this.tex); this.tex = null; }
}

/**
* ペタル1枚を描くのに必要な最小の情報。自分の ActivePetal も、他のプレイヤーのペタル
* (ネットワークから受け取った位置・見た目だけの情報)も、この形なら、同じ addPetal で積める。
*/
export type PetalView = Pick<ActivePetal, "x" | "y" | "radius" | "rarity" | "file" | "rendererId" | "spawnAnim" | "damageFlash" | "spinAngle"> & { name?: string };

export class MobRenderer {
private gl: WebGL2RenderingContext;
private canvas: HTMLCanvasElement;
private prog: WebGLProgram | null = null;
private mobLayers: LayerArray;
private petalLayers: LayerArray;
private flowerBaker: ((k: number, n: number) => HTMLCanvasElement | null) | null = null;
private vbo: WebGLBuffer | null = null;
private vao: WebGLVertexArrayObject | null = null;
private loc: Record<string, WebGLUniformLocation | null> = {};
private lost = false;


private data = new Float32Array(2048 * FLOATS);
private count = 0;
/** デバッグ表示用: 花を WebGL に積めなかった理由(積めているときは空) */
flowerFail = "";
private flushed = false; // flush のあとに積んでも、描かれない。そのときは、積めなかった(false)ことにして、2D に任せる
private plans = new Map<string, MobPlan>();
private W = 1; private H = 1;

private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, layerCap: number) {
this.canvas = canvas; this.gl = gl;
this.mobLayers = new LayerArray(LAYER_PX, layerCap);
this.petalLayers = new LayerArray(PETAL_LAYER_PX, PETAL_LAYER_CAP);
canvas.addEventListener("webglcontextlost", this.onLost, false);
canvas.addEventListener("webglcontextrestored", this.onRestored, false);
}

/** WebGL2 が使えない・シェーダーが通らないときは null(その場合は Canvas 2D のまま描く) */
static create(canvas: HTMLCanvasElement, layerCap = 64): MobRenderer | null {
const gl = canvas.getContext("webgl2", {
alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
powerPreference: "high-performance", preserveDrawingBuffer: false,
});
if (!gl) { mobGLStatus.text = "WebGL2 を取得できない"; return null; }
const r = new MobRenderer(canvas, gl, layerCap);
if (!r.initGL()) {
if (mobGLStatus.text === "未初期化") mobGLStatus.text = "初期化に失敗";
r.dispose();
return null;
}
const err = gl.getError();
mobGLStatus.text = err === gl.NO_ERROR ? "OK" : `OK(GLエラー 0x${err.toString(16)}。メモリ不足の可能性)`;
return r;
}

get ready(): boolean { return !this.lost && !!this.prog; }

// ── 初期化 ────────────────────────────────────────────
private compile(type: number, src: string): WebGLShader | null {
const gl = this.gl;
const sh = gl.createShader(type);
if (!sh) return null;
gl.shaderSource(sh, src);
gl.compileShader(sh);
if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
const log = gl.getShaderInfoLog(sh) ?? "";
console.error("[MobRenderer] shader compile error:\n" + log);
mobGLStatus.text = (type === gl.VERTEX_SHADER ? "頂点" : "フラグメント") + "シェーダーが通らない: " + log.replace(/\s+/g, " ").slice(0, 110);
gl.deleteShader(sh);
return null;
}
return sh;
}

private initGL(): boolean {
const gl = this.gl;
const vs = this.compile(gl.VERTEX_SHADER, VERT);
const fs = this.compile(gl.FRAGMENT_SHADER, FRAG);
if (!vs || !fs) return false;
const p = gl.createProgram();
if (!p) return false;
gl.attachShader(p, vs); gl.attachShader(p, fs);
gl.linkProgram(p);
gl.deleteShader(vs); gl.deleteShader(fs);
if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
const log = gl.getProgramInfoLog(p) ?? "";
console.error("[MobRenderer] link error:\n" + log);
mobGLStatus.text = "リンク失敗: " + log.replace(/\s+/g, " ").slice(0, 110);
gl.deleteProgram(p);
return false;
}
this.prog = p;
for (const n of ["uView", "uCam", "uZoom", "uTex", "uTex2"]) this.loc[n] = gl.getUniformLocation(p, n);

// テクスチャ配列(モブ用・ペタル用)
this.mobLayers.init(gl);
this.petalLayers.init(gl);

// インスタンスバッファ
this.vao = gl.createVertexArray();
gl.bindVertexArray(this.vao);
this.vbo = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
const stride = FLOATS * 4;
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, stride, 0);
gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 16);
gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 32);
gl.vertexAttribDivisor(0, 1); gl.vertexAttribDivisor(1, 1); gl.vertexAttribDivisor(2, 1);
gl.bindVertexArray(null);
return true;
}

// ── モブごとの「計画」(パーツの位置と層を、1回だけ計算して使い回す) ──
private planFor(mob: Mob): MobPlan | null {
  const key = mob.name + "|" + mob.file + (mob.summonerId ? "|pet" : "");
const cached = this.plans.get(key);
if (cached) return cached;

  const parts = partsFor(mobParts(mob.name), !!mob.summonerId);
const cm = mobCompositeMeta(mob.file) ?? (parts[0]
? { width: parts[0].width, height: parts[0].height, originX: parts[0].originX, originY: parts[0].originY }
: null);
const hasLoadedParts = parts.some((p) => p.image.complete && p.image.naturalWidth > 0);

let plan: MobPlan | null = null;
if (hasLoadedParts && cm) {
const maxDim = Math.max(cm.width, cm.height);
const ordered = [...parts].reverse(); // 後ろ → 手前
const list: PartPlan[] = [];
for (const part of ordered) {
const src = part.bitmap ?? part.image;
if (!part.bitmap && (!part.image.complete || part.image.naturalWidth === 0)) continue;
const layer = this.mobLayers.ensure(this.gl, `${mob.name}/${part.file}`, src);
if (layer < 0) return null; // 一部だけ描くと壊れて見えるので、まとめて諦める
list.push({
layer,
  isBody: BODY_ROLES.has(part.role.replace(/_pet$/, "")), isLeg: part.role === "leg", isJaw: part.role === "jaw",
wn: part.width / maxDim, hn: part.height / maxDim,
cxn: (-cm.width / 2 + (part.originX - cm.originX) + part.width / 2) / maxDim,
cyn: (-cm.height / 2 + (part.originY - cm.originY) + part.height / 2) / maxDim,
});
}
plan = { kind: "parts", parts: list, layer: -1, wn: 1, hn: 1 };
} else {
const img = mobBitmap(mob.file) ?? mobImg(mob.file);
const layer = this.mobLayers.ensure(this.gl, `mob/${mob.file}`, img);
if (layer < 0 || !img) return null;
const aspectRaw = cm
? cm.width / cm.height
: img instanceof HTMLCanvasElement ? img.width / img.height
: img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
const aspect = Number.isFinite(aspectRaw) && aspectRaw > 0 ? aspectRaw : 1;
plan = { kind: "single", parts: [], layer, wn: Math.min(1, aspect), hn: Math.min(1, 1 / aspect) };
}
this.plans.set(key, plan);
return plan;
}

/** 事前に層を作っておく(初回表示で、カクつかないように)。mobs = { name, file } の一覧 */
preload(mobs: { name: string; file: string }[]) {
for (const m of mobs) this.planFor({ name: m.name, file: m.file } as Mob);
}

// ── 毎フレーム ────────────────────────────────────────
begin(W: number, H: number) {
this.W = W; this.H = H;
if (this.canvas.width !== W) this.canvas.width = W;
if (this.canvas.height !== H) this.canvas.height = H;
this.count = 0;
this.flushed = false;
this.flowerFail = "";
}

private grow() {
const next = new Float32Array(this.data.length * 2);
next.set(this.data);
this.data = next;
}

/**
* モブ1体を、描画リストに積む。積めたら true。
* false のときは、呼び出し側が、従来の Canvas 2D で描く(絵が未読込・層が満杯など)。
* sz = モブの大きさ(長辺、死亡時の拡大込み)、alpha = 死亡時のフェード込みの透明度
*/
addMob(mob: Mob, sz: number, alpha: number, time: number): boolean {
if (this.lost || !this.prog || this.flushed) return false;
const plan = this.planFor(mob);
if (!plan) return false;

const upright = mob.name === "ancient spider"; // この1種だけ、向きを回さない
const ang = upright ? 0 : mob.angle + MOB_FACING_OFFSET;
const c = Math.cos(ang), s = Math.sin(ang);

// 被弾フラッシュ(renderer.ts の drawMobWithFlash と同じ式)
const [fr, fw] = mob.damageFlash > 0 ? flashAlphas(mob.damageFlash) : [0, 0];
const flashOn = fr > 0 || fw > 0;

const need = (plan.kind === "parts" ? plan.parts.length * (flashOn ? 2 : 1) : (flashOn ? 2 : 1)) + 1;
while ((this.count + need) * FLOATS > this.data.length) this.grow();

const d = this.data;
if (plan.kind === "single") {
let o = this.count * FLOATS;
writePartInstance(d, o, mob.x, mob.y, c, s, sz, plan.wn, plan.hn, 0, 0, plan.layer, alpha, 1, 0, 0, 0, 0);
this.count++;
if (flashOn) {
o = this.count * FLOATS;
writePartInstance(d, o, mob.x, mob.y, c, s, sz, plan.wn, plan.hn, 0, 0, plan.layer, alpha, 1, 0, 0, fr, fw);
this.count++;
}
return true;
}

const speedFactor = mob.speed > 0 ? mob.speed / 400 : 0;
const legSwing = Math.sin(time * 7 * speedFactor) * 0.1;
const lc = Math.cos(legSwing), ls = Math.sin(legSwing);
const jawShift = mob.name === "ancient beetle" ? Math.sin(time * 5 * speedFactor) * 0.08 : 0;

for (const p of plan.parts) {
const o = this.count * FLOATS;
writePartInstance(
d, o, mob.x, mob.y, c, s, sz, p.wn, p.hn, p.cxn, p.cyn, p.layer, alpha,
p.isLeg ? lc : 1, p.isLeg ? ls : 0,
p.isJaw && jawShift !== 0 ? p.wn * sz * jawShift : 0,
0, 0,
);
this.count++;
}
if (flashOn) {
for (const p of plan.parts) {
if (!p.isBody) continue; // フラッシュは body 系のパーツだけ
const o = this.count * FLOATS;
writePartInstance(
d, o, mob.x, mob.y, c, s, sz, p.wn, p.hn, p.cxn, p.cyn, p.layer, alpha,
p.isLeg ? lc : 1, p.isLeg ? ls : 0, 0, fr, fw,
);
this.count++;
}
}
return true;
}


// ── ペタル ─────────────────────────────────────────────
/** レアリティ色の丸(renderer.ts の、`rc + "22"` で塗る丸と同じ)の層。無ければ作る */
private petalRingLayer(color: string): number {
const key = "ring/" + color;
let src: HTMLCanvasElement | null = null;
if (!this.petalLayers.has(key)) {
src = document.createElement("canvas");
src.width = PETAL_LAYER_PX; src.height = PETAL_LAYER_PX;
const g = src.getContext("2d");
if (!g) return -1;
g.fillStyle = color;
g.beginPath();
g.arc(PETAL_LAYER_PX / 2, PETAL_LAYER_PX / 2, PETAL_LAYER_PX / 2 - 1, 0, Math.PI * 2);
g.fill();
}
return this.petalLayers.ensure(this.gl, key, src);
}

  private addPowder(petal: PetalView, ingameScale: number, sa: number): boolean {
    const L = this.petalRingLayer("#ffffff");
    if (L < 0) return false;
    while ((this.count + POWDER_DOTS.length) * FLOATS > this.data.length) this.grow();
    const unit = (petal.radius * 2.2 * sa * ingameScale) / 32.655;
    const t = (performance.now() / 1000) * POWDER_FLOW_SPEED;
    const d = this.data;
    const [fr, fw] = petal.damageFlash !== undefined && petal.damageFlash > 0 ? petalFlashAlphas(petal.damageFlash) : [0, 0];
    for (let i = 0; i < POWDER_DOTS.length; i++) {
      const [cx, cy, r] = POWDER_DOTS[i];
      const w = 1.6 + 0.35 * (i % 5), ph = i * 2.399, a = (1.4 + 0.25 * (i % 4)) * POWDER_FLOW_AMP;
      const x = cx + a * Math.cos(w * t + ph), y = cy + a * Math.sin(1.3 * w * t + ph * 0.7);
      const rr = r * (1 + 0.07 * Math.sin(0.9 * w * t + ph));
      writePartInstance(d, this.count * FLOATS, petal.x + x * unit, petal.y + y * unit, 1, 0, 1,
        2 * rr * unit, 2 * rr * unit, 0, 0, PETAL_BASE + L, sa, 1, 0, 0, fr, fw);
      this.count++;
    }
    return true;
  }
/**
* 装備ペタル1枚(レアリティ色の丸 → 絵)を、描画リストに積む。
* 積めたら true(絵がまだ読み込み中なら、丸だけ積んで true)。
* false のときは、何も積んでいないので、呼び出し側が、従来の Canvas 2D で描く。
* ingameScale = renderer.ts の INGAME_PETAL_SCALE(0.45)
*/
addPetal(petal: PetalView, ingameScale: number): boolean {
if (this.lost || !this.prog || this.flushed) return false;
const sa = Math.max(0, petal.spawnAnim);
if (sa <= 0) return true; // 大きさ0: 何も見えない
if (petal.name === "mysterioous_powder" || petal.name === "mysterious_powder") {
  return this.addPowder(petal, ingameScale, sa);
}


// 絵の決め方は、renderer.ts と同じ順番: ingame の絵 → canvas で描くペタル → SVG
const sz = petal.radius * 2.2 * sa;
const ing = ingameImg(petal.file, petal.rarity);
let layer = -1, w = 0, h = 0, loading = false;
if (ing === undefined) {
loading = true; // 読み込み中: 丸だけ
} else if (ing) {
layer = this.petalLayers.ensure(this.gl, `ing/${petalIngameFile(petal.file, petal.rarity)}`, ing);
const aspect = ing.height > 0 ? ing.width / ing.height : 1;
const size = sz * ingameScale;
w = size * Math.min(1, aspect); h = size * Math.min(1, 1 / aspect);
} else {
const cv = petal.rendererId !== undefined ? getPetalCanvas(petal.rendererId) : null;
if (cv) {
layer = this.petalLayers.ensure(this.gl, `rid/${petal.rendererId}`, cv);
} else {
layer = this.petalLayers.ensure(this.gl, `img/${petal.file}`, petalImg(petal.file));
}
w = sz; h = sz;
}
if (!loading && layer < 0) return false; // 層が満杯・読み込み前: 2D に任せる
// 被弾フラッシュ(耐久が減った直後)。絵だけを着色し、丸はそのまま
const [fr, fw] = petal.damageFlash !== undefined && petal.damageFlash > 0 ? petalFlashAlphas(petal.damageFlash) : [0, 0];

while ((this.count + 1 + 1) * FLOATS > this.data.length) this.grow();
const d = this.data;
let o = this.count * FLOATS;

if (!loading) {
o = this.count * FLOATS;
  const rc = Math.cos(petal.spinAngle ?? 0), rs = Math.sin(petal.spinAngle ?? 0);
  writePartInstance(d, o, petal.x, petal.y, rc, rs, 1, w, h, 0, 0, PETAL_BASE + layer, sa, 1, 0, 0, fr, fw);
this.count++;
}
return true;
}


// ── 花(他のプレイヤー) ─────────────────────────────────
/** 花の絵を作る関数を渡す。k = 瞳の向きの番号(0〜n-1)。絵がまだ読み込み前なら null を返す */
setFlowerBaker(fn: (k: number, n: number) => HTMLCanvasElement | null) { this.flowerBaker = fn; }

/**
* 花1つ(体・目・口が、1枚の絵)を積む。積めたら true。
* false のときは、何も積んでいないので、呼び出し側が、従来の 2D(drawPlayer)で描く。
*/
addFlower(x: number, y: number, radius: number, angle: number): boolean {
if (this.lost || !this.prog) { this.flowerFail = "WebGLが使えない"; return false; }
if (!this.flowerBaker) { this.flowerFail = "setFlowerBaker が未設定(Game.tsx)"; return false; }
if (this.flushed) { this.flowerFail = "flush の後ろで積んでいる(renderer.ts の置き場所)"; return false; }
const TWO = Math.PI * 2;
const k = Math.round((((angle % TWO) + TWO) % TWO) / (TWO / FLOWER_DIRS)) % FLOWER_DIRS;
const key = `flower/${k}`;
let layer: number;
if (this.petalLayers.has(key)) layer = this.petalLayers.ensure(this.gl, key, null);
else {
const src = this.flowerBaker(k, FLOWER_DIRS);
if (!src) { this.flowerFail = "花の絵が、まだ読み込まれていない"; return false; }
layer = this.petalLayers.ensure(this.gl, key, src);
}
if (layer < 0) { this.flowerFail = "ペタル用の層が、満杯"; return false; }
while ((this.count + 1 + 1) * FLOATS > this.data.length) this.grow();
const size = radius * 2.15; // drawPlayer と同じ大きさ
writePartInstance(this.data, this.count * FLOATS, x, y, 1, 0, 1, size, size, 0, 0, PETAL_BASE + layer, 1, 1, 0, 0, 0, 0);
this.count++;
return true;
}

/** 積んだモブ・ペタル・花を、1回の描画で全部描く */
flush(camX: number, camY: number, zoom: number) {
const gl = this.gl;
this.flushed = true;
if (this.lost || !this.prog) return;
gl.viewport(0, 0, this.canvas.width, this.canvas.height);
gl.clearColor(0, 0, 0, 0);
gl.clear(gl.COLOR_BUFFER_BIT);
if (this.count === 0) return;

this.mobLayers.mip(gl);
this.petalLayers.mip(gl);

gl.useProgram(this.prog);
gl.enable(gl.BLEND);
gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.mobLayers.tex);
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.petalLayers.tex);
gl.uniform1i(this.loc.uTex, 0);
gl.uniform1i(this.loc.uTex2, 1);
gl.uniform2f(this.loc.uView, this.canvas.width, this.canvas.height);
gl.uniform2f(this.loc.uCam, camX, camY);
gl.uniform1f(this.loc.uZoom, zoom);

gl.bindVertexArray(this.vao);
gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
const bytes = this.count * FLOATS * 4;
if (bytes > this.vboBytes) { // 足りなければ、バッファを大きく作り直す
this.vboBytes = this.data.byteLength;
gl.bufferData(gl.ARRAY_BUFFER, this.vboBytes, gl.DYNAMIC_DRAW);
}
gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, this.count * FLOATS));
gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.count);
gl.bindVertexArray(null);
}
private vboBytes = 2048 * FLOATS * 4;

/** デバッグ用: 今フレームに積んだインスタンス数 */
get instanceCount(): number { return this.count; }

// ── コンテキストロスト対策 ─────────────────────────────
private onLost = (e: Event) => {
e.preventDefault();
mobGLStatus.text = "コンテキストロスト";
this.lost = true;
this.prog = null; this.mobLayers.tex = null; this.petalLayers.tex = null; this.vbo = null; this.vao = null;
};

private onRestored = () => {
this.lost = false;
if (!this.initGL()) { this.lost = true; return; }
mobGLStatus.text = "OK(復旧)";
this.vboBytes = this.data.byteLength;
// 元の絵から、層を作り直す(層の番号は、そのまま)
this.mobLayers.restore(this.gl);
this.petalLayers.restore(this.gl);
};

dispose() {
this.canvas.removeEventListener("webglcontextlost", this.onLost);
this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
const gl = this.gl;
if (!this.lost) {
if (this.prog) gl.deleteProgram(this.prog);
this.mobLayers.dispose(gl);
this.petalLayers.dispose(gl);
if (this.vbo) gl.deleteBuffer(this.vbo);
if (this.vao) gl.deleteVertexArray(this.vao);
}
this.prog = null; this.vbo = null; this.vao = null;
}
}
