// WebGL2 でタイル(背景 + 壁)を描く。
// 画面全体に三角形を1枚だけ描き、画素ごとに「ワールド座標 → 交点 → 絵」を引く(デュアルグリッド)。
// ドローコールは常に1回で、ズームに左右されない。モブ・ペタル・UI は、これまで通り Canvas 2D。
import type { WallTileData } from "./tileData";

const WALL_LAYERS = 4; // 0=dirt_c 1=dirt_l 2=dirt_tl 3=dirt_tri
const WALL_RASTER_PX = 512; // SVG をラスタライズする大きさ(最大ズーム0.5でも、画面上は256px)

export interface WallImages {
c: CanvasImageSource | null;
l: CanvasImageSource | null;
tl: CanvasImageSource | null;
tri: CanvasImageSource | null;
}

export interface TileRendererOptions {
tileSize: number; // ワールド上の1タイルの大きさ(TILE_SIZE = 512)
wallColor: [number, number, number]; // 0..1。マップの外・絵が無いときの壁色
bgColor: [number, number, number]; // 0..1。背景の絵が無いときの色
}

const VERT = `#version 300 es
void main() {
vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp usampler2D;
precision highp sampler2DArray;

uniform vec2 uView; // キャンバスの大きさ(px)
uniform vec2 uCam; // カメラ(ワールド座標)
uniform float uZoom;
uniform float uTile; // 1タイルの大きさ(ワールド)
uniform ivec2 uMapSize; // タイル数(cols, rows)
uniform vec2 uBgTile; // 背景1枚の大きさ(ワールド。縦横別)
uniform vec3 uWallColor;
uniform vec3 uBgColor;
uniform int uHasWall;
uniform int uHasBg;
uniform usampler2D uInfo;
uniform sampler2DArray uWall;
uniform sampler2D uBg;

out vec4 outColor;

// 乗算済みアルファの "over"
vec4 over(vec4 top, vec4 bottom) { return top + bottom * (1.0 - top.a); }

// タイル内の位置 q(0..1)を、時計回りに rot×90度 回した絵から読む(Canvas の ctx.rotate と同じ向き)
vec4 wallLayer(int layer, vec2 q, int rot, float g) {
vec2 c = q - 0.5;
vec2 s;
if (rot == 0) s = c;
else if (rot == 1) s = vec2(c.y, -c.x);
else if (rot == 2) s = -c;
else s = vec2(-c.y, c.x);
// 勾配は自分で渡す(分岐の中で texture() を使うと、ミップの選択が壊れるため)
return textureGrad(uWall, vec3(s + 0.5, float(layer)), vec2(g, 0.0), vec2(0.0, g));
}

void main() {
vec2 scr = vec2(gl_FragCoord.x, uView.y - gl_FragCoord.y);
vec2 w = uCam + (scr - 0.5 * uView) / uZoom; // Canvas の translate/scale と同じ式

// 絵のタイルは、マス4つの交点が中心(デュアルグリッド)。半タイルずらして引く
vec2 u = w / uTile + 0.5;
ivec2 t = ivec2(floor(u));
vec2 q = u - vec2(t);

if (t.x < 0 || t.y < 0 || t.x >= uMapSize.x || t.y >= uMapSize.y) {
outColor = vec4(uWallColor, 1.0); // マップの外は、ベタ塗りの壁
return;
}

uvec4 info = texelFetch(uInfo, t, 0);
float g = 1.0 / (uZoom * uTile);

if (info.r == 1u) { // 4マスとも壁
if (uHasWall == 1) outColor = vec4(wallLayer(0, q, 0, g).rgb, 1.0);
else outColor = vec4(uWallColor, 1.0);
return;
}

// 下に、背景(通路)を敷く
vec4 col;
if (uHasBg == 1) {
vec2 gb = 1.0 / (uZoom * uBgTile);
vec4 b = textureGrad(uBg, w / uBgTile, vec2(gb.x, 0.0), vec2(0.0, gb.y));
col = vec4(b.rgb + uBgColor * (1.0 - b.a), 1.0);
} else {
col = vec4(uBgColor, 1.0);
}

if (uHasWall == 1) {
int a = int(info.g);
if (a != 0) col = over(wallLayer(a >> 2, q, a & 3, g), col);
int b2 = int(info.b);
if (b2 != 0) col = over(wallLayer(b2 >> 2, q, b2 & 3, g), col);
} else {
// 絵が無いときの代用: 象限が壁ならベタ塗り
int idx = (q.y >= 0.5 ? 2 : 0) + (q.x >= 0.5 ? 1 : 0);
if (((int(info.a) >> idx) & 1) == 1) col = vec4(uWallColor, 1.0);
}
outColor = vec4(col.rgb, 1.0);
}`;

export class TileRenderer {
private gl: WebGL2RenderingContext;
private opts: TileRendererOptions;
private lost = false;

private prog: WebGLProgram | null = null;
private infoTex: WebGLTexture | null = null;
private wallTex: WebGLTexture | null = null;
private bgTex: WebGLTexture | null = null;
private loc: Record<string, WebGLUniformLocation | null> = {};

// コンテキストロストからの復旧用に、元データを持っておく
private tileData: WallTileData | null = null;
private wallImgs: WallImages | null = null;
private bg: { src: CanvasImageSource; tileW: number; tileH: number; rasterW: number; rasterH: number } | null = null;
private hasWall = false;
private hasBg = false;

private constructor(private canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, opts: TileRendererOptions) {
this.gl = gl;
this.opts = opts;
canvas.addEventListener("webglcontextlost", this.onLost, false);
canvas.addEventListener("webglcontextrestored", this.onRestored, false);
}

/** WebGL2 が使えない・シェーダーが通らないときは null(その場合は Canvas 2D のまま動かす) */
static create(canvas: HTMLCanvasElement, opts: TileRendererOptions): TileRenderer | null {
const gl = canvas.getContext("webgl2", {
alpha: false, antialias: false, depth: false, stencil: false,
powerPreference: "high-performance", preserveDrawingBuffer: false,
});
if (!gl) return null;
const r = new TileRenderer(canvas, gl, opts);
if (!r.initProgram()) { r.dispose(); return null; }
return r;
}

// ── 初期化 ─────────────────────────────────────────────
private compile(type: number, src: string): WebGLShader | null {
const gl = this.gl;
const sh = gl.createShader(type);
if (!sh) return null;
gl.shaderSource(sh, src);
gl.compileShader(sh);
if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
console.error("[TileRenderer] shader compile error:\n" + gl.getShaderInfoLog(sh));
gl.deleteShader(sh);
return null;
}
return sh;
}

private initProgram(): boolean {
const gl = this.gl;
const vs = this.compile(gl.VERTEX_SHADER, VERT);
const fs = this.compile(gl.FRAGMENT_SHADER, FRAG);
if (!vs || !fs) return false;
const p = gl.createProgram();
if (!p) return false;
gl.attachShader(p, vs);
gl.attachShader(p, fs);
gl.linkProgram(p);
gl.deleteShader(vs);
gl.deleteShader(fs);
if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
console.error("[TileRenderer] link error:\n" + gl.getProgramInfoLog(p));
gl.deleteProgram(p);
return false;
}
this.prog = p;
for (const n of ["uView", "uCam", "uZoom", "uTile", "uMapSize", "uBgTile", "uWallColor", "uBgColor",
"uHasWall", "uHasBg", "uInfo", "uWall", "uBg"]) {
this.loc[n] = gl.getUniformLocation(p, n);
}
return true;
}

// ── データの受け渡し ────────────────────────────────────
setTileData(d: WallTileData) {
this.tileData = d;
this.uploadTileData();
}

setWallImages(imgs: WallImages) {
this.wallImgs = imgs;
this.uploadWallImages();
}

/**
* 背景の絵(PNG でも SVG でも可。長方形でもよい)。
* tileW/tileH = 絵1枚がワールドで何ユニットか。rasterW/rasterH = テクスチャの大きさ(省略時は tile と同じ)
*/
setBackground(src: CanvasImageSource, tileW: number, tileH: number, rasterW = tileW, rasterH = tileH) {
this.bg = { src, tileW, tileH, rasterW: Math.round(rasterW), rasterH: Math.round(rasterH) };
this.uploadBackground();
}

/** 描ける状態か(コンテキストロスト中などは false。そのときは Canvas 2D で描く) */
get ready(): boolean {
return !this.lost && !!this.prog && !!this.infoTex && !!this.tileData;
}

private rasterize(src: CanvasImageSource, w: number, h: number): HTMLCanvasElement | null {
const c = document.createElement("canvas");
c.width = w; c.height = h;
const g = c.getContext("2d");
if (!g) return null;
try { g.drawImage(src, 0, 0, w, h); } catch { return null; }
return c;
}

private uploadTileData() {
const gl = this.gl, d = this.tileData;
if (!d || this.lost) return;
if (this.infoTex) gl.deleteTexture(this.infoTex);
this.infoTex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, this.infoTex);
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8UI, d.cols, d.rows, 0, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, d.data);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

private uploadWallImages() {
const gl = this.gl, w = this.wallImgs;
if (!w || this.lost) return;
const layers = [w.c, w.l, w.tl, w.tri];
// 土台(dirt_c)が無ければ、ベタ塗りで代用する
if (!layers[0]) { this.hasWall = false; return; }
if (this.wallTex) gl.deleteTexture(this.wallTex);
this.wallTex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.wallTex);
const levels = Math.floor(Math.log2(WALL_RASTER_PX)) + 1;
gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, WALL_RASTER_PX, WALL_RASTER_PX, WALL_LAYERS);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); // 乗算済みで入れる(縮小時に縁が黒ずまない)
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
let ok = false;
for (let i = 0; i < WALL_LAYERS; i++) {
const src = layers[i];
if (!src) continue;
const c = this.rasterize(src, WALL_RASTER_PX, WALL_RASTER_PX);
if (!c) continue;
gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, WALL_RASTER_PX, WALL_RASTER_PX, 1,
gl.RGBA, gl.UNSIGNED_BYTE, c);
if (i === 0) ok = true;
}
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
this.hasWall = ok;
}

private uploadBackground() {
const gl = this.gl, b = this.bg;
if (!b || this.lost) return;
const c = this.rasterize(b.src, b.rasterW, b.rasterH);
if (!c) { this.hasBg = false; return; }
if (this.bgTex) gl.deleteTexture(this.bgTex);
this.bgTex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
this.hasBg = true;
}

// ── 描画 ───────────────────────────────────────────────
/** Canvas 2D と同じ大きさにそろえる(幅・高さが変わったときだけ書き換える) */
resize(w: number, h: number) {
if (this.canvas.width !== w) this.canvas.width = w;
if (this.canvas.height !== h) this.canvas.height = h;
}

render(camX: number, camY: number, zoom: number) {
const gl = this.gl;
if (this.lost || !this.prog || !this.infoTex || !this.tileData) return;
const W = this.canvas.width, H = this.canvas.height;
gl.viewport(0, 0, W, H);
gl.useProgram(this.prog);

gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, this.infoTex);
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.hasWall ? this.wallTex : null);
gl.activeTexture(gl.TEXTURE2);
gl.bindTexture(gl.TEXTURE_2D, this.hasBg ? this.bgTex : null);

const L = this.loc;
gl.uniform1i(L.uInfo, 0);
gl.uniform1i(L.uWall, 1);
gl.uniform1i(L.uBg, 2);
gl.uniform2f(L.uView, W, H);
gl.uniform2f(L.uCam, camX, camY);
gl.uniform1f(L.uZoom, zoom);
gl.uniform1f(L.uTile, this.opts.tileSize);
gl.uniform2i(L.uMapSize, this.tileData.cols, this.tileData.rows);
gl.uniform2f(L.uBgTile, this.bg ? this.bg.tileW : 250, this.bg ? this.bg.tileH : 250);
gl.uniform3f(L.uWallColor, ...this.opts.wallColor);
gl.uniform3f(L.uBgColor, ...this.opts.bgColor);
gl.uniform1i(L.uHasWall, this.hasWall ? 1 : 0);
gl.uniform1i(L.uHasBg, this.hasBg ? 1 : 0);

gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ── コンテキストロスト対策 ─────────────────────────────
private onLost = (e: Event) => {
e.preventDefault(); // これを呼ばないと、復旧イベントが来ない
this.lost = true;
this.prog = null;
this.infoTex = this.wallTex = this.bgTex = null;
};

private onRestored = () => {
this.lost = false;
if (!this.initProgram()) { this.lost = true; return; }
this.uploadTileData();
this.uploadWallImages();
this.uploadBackground();
};

dispose() {
this.canvas.removeEventListener("webglcontextlost", this.onLost);
this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
const gl = this.gl;
if (!this.lost) {
if (this.prog) gl.deleteProgram(this.prog);
if (this.infoTex) gl.deleteTexture(this.infoTex);
if (this.wallTex) gl.deleteTexture(this.wallTex);
if (this.bgTex) gl.deleteTexture(this.bgTex);
}
this.prog = null;
this.infoTex = this.wallTex = this.bgTex = null;
}
}
