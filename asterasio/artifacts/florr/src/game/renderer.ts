import type { GameState, Mob, GroundPetal } from "./types";
import { WORLD_W, WORLD_H, TILE_SIZE, BIOME_COLORS, RARITY_COLOR, RARITY_LIST, RARITY_SIZE_MULT, GARDEN_MAP_COLS, GARDEN_MAP_ROWS, MOB_FACING_OFFSET, PLAYER_COLLECT_RADIUS_MULT,DAMAGE_TEXT,} from "./constants";
import type { Rarity } from "./constants";
import {
mobImg,
mobParts,
mobCompositeMeta,
petalImg,
ingameImg,
uiImg,
bgImg,
wallImg,
playerImg,
mobBitmap,
partsFor,
} from "./assets";
import type { MobPartAsset } from "./assets";
import { getPetalCanvas } from "./rendererCache";
import { PLAYER_HITBOX_SCALE, MOB_HITBOX_SCALE, mobHitR } from "./update";
import { gardenPassable, pathNeighbors } from "./gardenMap";
import { DEATH_FX } from "./constants";
import type { MobRenderer } from "./MobRenderer";
import type { Bot, BotPetal } from "./bots";
import { mobGLStatus } from "./MobRenderer";





const FONT = "'Ubuntu', 'Segoe UI', sans-serif";
const WALL_COLOR = "#69462e";
const INGAME_PETAL_SCALE = 0.40;
const ANTENNAE_UP = 1.2;       // 触覚の中心を、花の中心から、真上へずらす量(花の半径の倍率)
const ANTENNAE_SIZE = 1.45;     // 触覚の描かれる大きさ(花の半径の倍率)
const ANTENNAE_ANGLE = 0;      // 触覚の角度(固定)。絵が横向きなら、Math.PI / 2 などにする
const DISC_SIZE = 1.1; // 円の枠の大きさ(花の直径に対する倍率)。1.0 で、花の外枠に重なる
const CUTTER_SIZE = 1.0;      // 歯車の大きさ(花の直径に対する倍率)。1.0 で、花の外枠に重なる
const CUTTER_SPIN_DEG = 270;   // 回転の速さ(度/秒)。マイナスで逆回り
// 目の形(flower-eye.svg の寸法。アセットの1単位 = 花の半径 r × EYE_UNIT)
const EYE_UNIT = 0.03;          // 目の大きさ。大きくすると、目が大きくなる(左右の間隔が、いまの配置とほぼ同じになる値)
const EYE_SPACING = 17.57;        // 左右の目の中心の間隔(アセット単位)
const EYE_SOCKET_RX = 5.25, EYE_SOCKET_RY = 7.0;
const EYE_PUPIL_RX = 6.825, EYE_PUPIL_RY = 4.55;
const EYE_PUPIL_TRAVEL = 4.32;    // 瞳が、目の中心から動く距離(アセット単位)
const THIRD_EYE_RISE = 0.4;       // 3つ目を、左右の目より上に置く量(花の半径の倍率)。0 で同じ高さ
const THIRD_EYE_SCALE = 0.55;
const THIRD_EYE_PUPIL_TRAVEL = 4.5;
const EVASION_TEXT_SIZE = 9; // evasion の文字の大きさ(基準のズームでの px)。小さくしたいなら下げる


// ── 低zoom用ワールド概要図(事前ベイク) ─────────────────────
const OVERVIEW_SIZE = 2048; // ベイク解像度(約16MB/枚)
const OVERVIEW_ZOOM_MAX = 0.2; // このzoom以下で概要図に切り替える 0.115→0.2
const overviewCache = new Map<string, HTMLCanvasElement>();
const MAX_OVERVIEW_CACHE = 2; // 念のための上限(今は1バイオーム/プレイなので実質使われない)

function getWorldOverview(biome: string): HTMLCanvasElement {
const hit = overviewCache.get(biome);
if (hit) return hit;

const c = document.createElement("canvas");
c.width = OVERVIEW_SIZE; c.height = OVERVIEW_SIZE;
const g = c.getContext("2d")!;
g.scale(OVERVIEW_SIZE / WORLD_W, OVERVIEW_SIZE / WORLD_H);

drawBackground(g, biome, WORLD_W / 2, WORLD_H / 2, WORLD_W, WORLD_H);
if (biome === "garden") {
drawOuterBorder(g);
drawGardenMapWalls(g, WORLD_W / 2, WORLD_H / 2, WORLD_W, WORLD_H);
} else {
drawWalls(g, WORLD_W / 2, WORLD_H / 2, WORLD_W, WORLD_H);
}

if (overviewCache.size >= MAX_OVERVIEW_CACHE) {
const oldestKey = overviewCache.keys().next().value;
if (oldestKey !== undefined) overviewCache.delete(oldestKey);
}
overviewCache.set(biome, c);
return c;
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function drawImgCentered(
ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement | null,
cx: number,
cy: number,
size: number,
angle = 0,
alpha = 1,
aspectRatio = 1,
) {
  if (!img || (img instanceof HTMLImageElement && (!img.complete || img.naturalWidth === 0))) {
ctx.save();
ctx.globalAlpha = alpha;
ctx.beginPath();
ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
ctx.fillStyle = "#888";
ctx.fill();
ctx.restore();
return;
}
ctx.save();
ctx.globalAlpha = alpha;
ctx.translate(cx, cy);
if (angle !== 0) ctx.rotate(angle);
const aspect =
Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 1;
const drawW = size * Math.min(1, aspect);
const drawH = size * Math.min(1, 1 / aspect);
ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
ctx.restore();
}

// 電撃の線。5つ組(x1,y1,x2,y2,経過秒)。線をまとめて、strokeを3回だけにする(軽くするため)
const LIGHTNING_FX_LIFE = 0.22; // update.ts と同じ値
function drawLightningFx(
  ctx: CanvasRenderingContext2D,
  fx: number[] | undefined,
  zoom: number,
  inView: (x: number, y: number, radius?: number) => boolean,
) {
  if (!fx || fx.length === 0) return;
  ctx.save();
  ctx.lineCap = "round";
  const half = LIGHTNING_FX_LIFE * 0.5;
  // 0: 光の縁(水色・太め) 1: 芯の前半(白・濃い) 2: 芯の後半(白・薄い)
  for (let pass = 0; pass < 3; pass++) {
    let any = false;
    ctx.beginPath();
    for (let i = 0; i < fx.length; i += 5) {
      const t = fx[i + 4];
      if (t < 0) continue; // まだ出ない
      if (pass === 1 && t >= half) continue;
      if (pass === 2 && t < half) continue;
      const x1 = fx[i], y1 = fx[i + 1], x2 = fx[i + 2], y2 = fx[i + 3];
      if (!inView((x1 + x2) * 0.5, (y1 + y2) * 0.5, Math.hypot(x2 - x1, y2 - y1) * 0.5)) continue;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      any = true;
    }
    if (!any) continue;
    if (pass === 0) { ctx.strokeStyle = "rgba(102,224,255,0.35)"; ctx.lineWidth = 6 / zoom; }
    else { ctx.strokeStyle = pass === 1 ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.6 / zoom; }
    ctx.stroke();
  }
  ctx.restore();
}


const flashScratch = document.createElement("canvas");
const FLASH_MAX_PX = 768; // 作業用画像の1辺の上限(ピクセル)。大きいモブは、これに縮めて描く


function drawMobWithFlash(
ctx: CanvasRenderingContext2D,
mob: Mob,
drawFn: (c: CanvasRenderingContext2D) => void,
sz: number,
flashDrawFn?: (c: CanvasRenderingContext2D) => void, // 省略時はdrawFnと同じ内容を塗る
) {
drawFn(ctx); // 本体(全パーツ)は通常通り毎回描画

if (mob.damageFlash <= 0) return;

  const pad = sz * 0.3;
  const world = Math.ceil(sz + pad * 2);               // ワールド上の大きさ
  const k = Math.min(1, FLASH_MAX_PX / world);          // 大きすぎるときは縮めて描く
  const bufSize = Math.max(1, Math.ceil(world * k));    // 作業用画像で使うピクセル数
  if (flashScratch.width < bufSize) { flashScratch.width = bufSize; flashScratch.height = bufSize; } // 大きくなるときだけ作り直す
  const fctx = flashScratch.getContext("2d")!;
  fctx.clearRect(0, 0, bufSize, bufSize);
  fctx.save();
  fctx.scale(k, k);
  fctx.translate(world / 2 - mob.x, world / 2 - mob.y);
  (flashDrawFn ?? drawFn)(fctx); // ← bodyだけの描画関数が渡されていればそちらを使う
  fctx.restore();

// 不透明部分だけ着色(source-atop)。先に赤(長め)、上から白(短め)の順で重ねる

const t = mob.damageFlash;

// 白: ヒット瞬間(0.09秒以上残っている時)だけ、アルファ0.25で「パシッ」とうっすらハイライト
const whiteAlpha = t > 0.09 ? 0.25 : 0;
// 赤: 0.25秒かけてフワッと消える。ピークは0.45
const redAlpha = Math.min(0.45, (t / 0.25) * 0.45);

fctx.save();
fctx.globalCompositeOperation = "source-atop";

if (redAlpha > 0.01) {
fctx.globalAlpha = redAlpha;
fctx.fillStyle = "#ff3333";
fctx.fillRect(0, 0, bufSize, bufSize);
}
if (whiteAlpha > 0.01) {
fctx.globalAlpha = whiteAlpha;
fctx.fillStyle = "#ffeedd"; // 純白ではなく、少し黄味がかった白(暖色系)
fctx.fillRect(0, 0, bufSize, bufSize);
}
fctx.restore();

ctx.drawImage(flashScratch, 0, 0, bufSize, bufSize, mob.x - world / 2, mob.y - world / 2, world, world);
}

// パーツの描画順(後ろから前へ)を、毎フレーム作り直さずに、1回だけ作って使い回す
const orderedPartsCache = new WeakMap<MobPartAsset[], MobPartAsset[]>();

const BODY_ROLES = new Set(["body", "body2", "body3"]);

function drawMobParts(
ctx: CanvasRenderingContext2D,
mob: Mob,
parts: MobPartAsset[],
compositeMeta: {
width: number;
height: number;
originX: number;
originY: number;
},
size: number,
alpha: number,
time: number,
bodyOnly = false, // true時、bodyロール以外のパーツを描画しない(フラッシュ専用レイヤー用)
) {
// `size` is the same maximum dimension used by the old renderer. Keep one
// uniform scale so the supplied SVG artboard is never stretched to a square.
const uniformScale =
size / Math.max(compositeMeta.width, compositeMeta.height);
const compositeWidth = compositeMeta.width * uniformScale;
const compositeHeight = compositeMeta.height * uniformScale;
// MOB_PARTS is specified from front to back (for example body>leg).
// Canvas draws later layers on top, so render that list in reverse.
  let ordered = orderedPartsCache.get(parts);
  if (!ordered) { ordered = [...parts].reverse(); orderedPartsCache.set(parts, ordered); }const speedFactor = mob.speed > 0 ? mob.speed / 400 : 0;
const legSwing = Math.sin(time * 7 * speedFactor) * 0.1;
const jawShift =
mob.name === "ancient beetle" ? Math.sin(time * 5 * speedFactor) * 0.08 : 0;

ctx.save();
ctx.globalAlpha = alpha;
ctx.translate(mob.x, mob.y);
// Mob angles are updated toward the player. Ancient spider is the one
// supplied exception and keeps its original upright orientation.
if (mob.name !== "ancient spider") ctx.rotate(mob.angle + MOB_FACING_OFFSET);

for (const part of ordered) {
  const src = part.bitmap ?? part.image;
  if (!part.bitmap && (!part.image.complete || part.image.naturalWidth === 0)) continue;
  if (bodyOnly && !BODY_ROLES.has(part.role.replace(/_pet$/, ""))) continue;

const drawW = part.width * uniformScale;
const drawH = part.height * uniformScale;
const drawX =
-compositeWidth / 2 +
(part.originX - compositeMeta.originX) * uniformScale;
const drawY =
-compositeHeight / 2 +
(part.originY - compositeMeta.originY) * uniformScale;
const centerX = drawX + drawW / 2;
const centerY = drawY + drawH / 2;

ctx.save();
ctx.translate(centerX, centerY);
if (part.role === "leg") ctx.rotate(legSwing);
if (part.role === "jaw" && jawShift !== 0)
ctx.translate(drawW * jawShift, 0);
  ctx.drawImage(src, -drawW / 2, -drawH / 2, drawW, drawH);
ctx.restore();
}

ctx.restore();
}

// ── Mob HP bar trailing-damage state ────────────────────────────────────────
interface HpBarState { greenHealth: number; redHealth: number; lastHealth: number; holdTimer: number; }
const hpBarStates = new Map<string, HpBarState>();
let lastHpBarFrameTime = 0;
let lastHpPruneTime = 0;


const HP_BAR_HOLD_TIME = 0.45; // 被弾停止からキャッチアップ開始までの秒数
const HP_BAR_CATCHUP_K = 5.76; // 赤レイヤー: 0.4秒で差分の約90%を詰める減衰係数
const HP_BAR_GREEN_K = 15.0; // 緑レイヤー: 約0.15秒で差分の90%を詰める(即時スナップをやめて滑らかに)

  function updateHpBarState(mob: Mob, dt: number): HpBarState {
  let s = hpBarStates.get(mob.id);
  if (!s) {
  s = { greenHealth: mob.health, redHealth: mob.health, lastHealth: mob.health, holdTimer: 0 };
  hpBarStates.set(mob.id, s);
  }
  // 追加: 緑も赤も、いまのHPに追いついていて、HPも変わっていなければ、何も変わらない
  if (s.holdTimer === 0 && s.lastHealth === mob.health && s.greenHealth === mob.health && s.redHealth === mob.health) return s;
  if (mob.health < s.lastHealth - 0.001) {
  s.holdTimer = HP_BAR_HOLD_TIME;
  } else if (mob.health > s.redHealth) {
  s.redHealth = mob.health;
  }
  s.lastHealth = mob.health;
  const greenRemain = Math.exp(-HP_BAR_GREEN_K * dt);
  s.greenHealth = mob.health + (s.greenHealth - mob.health) * greenRemain;
  if (Math.abs(s.greenHealth - mob.health) < 0.5) s.greenHealth = mob.health;
  if (s.holdTimer > 0) {
  s.holdTimer = Math.max(0, s.holdTimer - dt);
  } else if (s.redHealth > mob.health) {
  const remainRatio = Math.exp(-HP_BAR_CATCHUP_K * dt);
  s.redHealth = mob.health + (s.redHealth - mob.health) * remainRatio;
  if (s.redHealth - mob.health < 0.5) s.redHealth = mob.health;
  }
  return s;
  }



// 死亡/デスポーン済みモブのエントリを間引く(呼び出し側で毎フレーム渡す)
function pruneHpBarStates(aliveIds: Set<string>) {
for (const id of hpBarStates.keys()) {
if (!aliveIds.has(id)) hpBarStates.delete(id);
}
}

// After
function drawHpBarShape(
ctx: CanvasRenderingContext2D, x: number, cy: number, w: number, h: number, redPct: number, greenPct: number,
) {
const r = h / 2;
const borderWidth = Math.max(2, h * 0.15);
ctx.fillStyle = "#3F3E3A";
ctx.beginPath(); ctx.roundRect(x, cy, w, h, r); ctx.fill();
ctx.strokeStyle = "#0D2205"; ctx.lineWidth = borderWidth;
ctx.beginPath(); ctx.roundRect(x, cy, w, h, r); ctx.stroke();
if (redPct > 0) {
ctx.fillStyle = "#e0453f";
ctx.beginPath(); ctx.roundRect(x, cy, w * redPct, h, r); ctx.fill();
}
if (greenPct > 0) {
ctx.fillStyle = "#89DC50";
ctx.beginPath(); ctx.roundRect(x, cy, w * greenPct, h, r); ctx.fill();
}
}

function drawMobHpBar(
ctx: CanvasRenderingContext2D, x: number, cy: number, w: number, h: number, mob: Mob, dt: number,
) {
const state = updateHpBarState(mob, dt);
const redPct = Math.max(0, Math.min(1, state.redHealth / mob.maxHealth));
const greenPct = Math.max(0, Math.min(1, state.greenHealth / mob.maxHealth));
drawHpBarShape(ctx, x, cy, w, h, redPct, greenPct);
}


// ── Player ───────────────────────────────────────────────────────────────────
export function drawPlayer(
ctx: CanvasRenderingContext2D,
x: number,
y: number,
radius: number,
angle: number,
_isMoving: boolean,
muteki: boolean,
ghost: boolean,
time: number,
look?: { x: number; y: number }, thirdEye?: boolean
) {
const r = radius;
const playerAlpha = ghost ? 0.35 : 1.0;
  

  

  

if (muteki) {
ctx.save();
const pulse = 0.6 + Math.sin(time * 8) * 0.4;
ctx.globalAlpha = playerAlpha;
ctx.beginPath();
ctx.arc(x, y, r + 4, 0, Math.PI * 2);
ctx.strokeStyle = `rgba(0,255,255,${pulse * 0.9})`;
ctx.lineWidth = 3 + pulse * 2; // ブラーの代わりに太さで存在感を出す
ctx.stroke();
ctx.restore();
}

if (ghost) {
ctx.save();
ctx.globalAlpha = 0.4;
ctx.strokeStyle = "#aaddff";
ctx.lineWidth = 2;
ctx.setLineDash([5, 5]);
ctx.beginPath();
ctx.arc(x, y, r + 6, 0, Math.PI * 2);
ctx.stroke();
ctx.setLineDash([]);
ctx.restore();
}

const body = playerImg("flower-body.svg");
const mouth = playerImg("flower-mouth.svg");
const size = r * 2.15;



// The flower body and mouth remain upright. Only the eye layer rotates,
// so the face follows the last movement direction without spinning the body.
if (body?.complete && body.naturalWidth > 0) {
ctx.save();
ctx.globalAlpha = playerAlpha;
ctx.drawImage(body, x - size / 2, y - size / 2, size, size);
ctx.restore();
} else {
ctx.save();
ctx.globalAlpha = playerAlpha;
ctx.fillStyle = "#ffe763";
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}

  // 目: flower-eye.svg の寸法で描く。瞳(白い楕円)は、入力の向きへ動き、目の枠の中だけに見える
  ctx.save();
  ctx.globalAlpha = playerAlpha;
  const u = r * EYE_UNIT;
  const eyeY = y - r * 0.2;
  const eyes: [number, number][] = [[x - EYE_SPACING * u / 2, eyeY], [x + EYE_SPACING * u / 2, eyeY]];
  const lookX = look ? look.x : Math.cos(angle);
  const lookY = look ? look.y : Math.sin(angle);
  for (const [ex, ey] of eyes) {
    ctx.beginPath();
    ctx.ellipse(ex, ey, EYE_SOCKET_RX * u, EYE_SOCKET_RY * u, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#111111";
    ctx.fill();
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 0.5 * u;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, ey, EYE_SOCKET_RX * u, EYE_SOCKET_RY * u, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(ex + lookX * EYE_PUPIL_TRAVEL * u, ey + lookY * EYE_PUPIL_TRAVEL * u, EYE_PUPIL_RX * u, EYE_PUPIL_RY * u, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#eeeeee";
    ctx.fill();
    ctx.restore();
  }
  if (thirdEye) {
    const u3 = u * THIRD_EYE_SCALE;
    const cx = x, cy = eyeY - r * THIRD_EYE_RISE;
    ctx.beginPath();
    ctx.arc(cx, cy, 13.69 * u3, 0, Math.PI * 2);
    ctx.fillStyle = "#000000";
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14.286 * u3);
    ctx.bezierCurveTo(cx + 7.619 * u3, cy - 4.762 * u3, cx + 7.619 * u3, cy + 4.762 * u3, cx, cy + 14.286 * u3);
    ctx.bezierCurveTo(cx - 7.619 * u3, cy + 4.762 * u3, cx - 7.619 * u3, cy - 4.762 * u3, cx, cy - 14.286 * u3);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(cx + lookX * THIRD_EYE_PUPIL_TRAVEL * u3, cy + lookY * THIRD_EYE_PUPIL_TRAVEL * u3, 7.143 * u3, 0, Math.PI * 2);
    ctx.fillStyle = "#eeeeee";
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

if (mouth?.complete && mouth.naturalWidth > 0) {
const mouthW = r * 0.52;
const mouthH = mouthW * (mouth.naturalHeight / mouth.naturalWidth);
ctx.save();
ctx.globalAlpha = playerAlpha;
ctx.drawImage(mouth, x - mouthW / 2, y + r * 0.28, mouthW, mouthH);
ctx.restore();
}
}

/** WebGL 用: 花を、瞳の向き k(0〜n-1)の1枚の絵にして返す(256px)。絵がまだ読み込み前なら null */
export function bakeFlowerFrame(k: number, n: number): HTMLCanvasElement | null {
  const body = playerImg("flower-body.svg");
  const mouth = playerImg("flower-mouth.svg");
  if (!(body?.complete && body.naturalWidth > 0)) return null;
  if (!(mouth?.complete && mouth.naturalWidth > 0)) return null;
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d");
  if (!g) return null;
  drawPlayer(g, S / 2, S / 2, S / 2.15, (k / n) * Math.PI * 2, false, false, false, 0);
  return c;
}

// ── Debug hitboxes ────────────────────────────────────────────────────────────
function drawHitboxes(ctx: CanvasRenderingContext2D, state: GameState) {
const { player, mobs } = state;

// Wall boundary
ctx.save();
ctx.strokeStyle = "rgba(255,0,0,0.6)";
ctx.lineWidth = 3;
ctx.setLineDash([10, 6]);
ctx.strokeRect(0, 0, WORLD_W, WORLD_H);
ctx.setLineDash([]);
ctx.restore();

// Player hitbox
ctx.save();
ctx.strokeStyle = "rgba(0,255,0,0.85)";
ctx.lineWidth = 1.5;
ctx.beginPath();
ctx.arc(
player.x,
player.y,
player.radius * PLAYER_HITBOX_SCALE,
0,
Math.PI * 2,
);
ctx.stroke();
ctx.restore();

// Petal collect radius
ctx.save();
ctx.strokeStyle = "rgba(255,215,0,0.85)";
ctx.lineWidth = 1.5;
ctx.setLineDash([6, 4]);
ctx.beginPath();
ctx.arc(player.x, player.y, player.radius * PLAYER_COLLECT_RADIUS_MULT, 0, Math.PI * 2);
ctx.stroke();
ctx.setLineDash([]);
ctx.restore();


// Mob hitboxes
ctx.save();
ctx.strokeStyle = "rgba(255,80,80,0.85)";
ctx.lineWidth = 1.5;
for (const mob of mobs) {
if (mob.dead) continue;
ctx.beginPath();
ctx.arc(mob.x, mob.y, mobHitR(mob), 0, Math.PI * 2);
ctx.stroke();
}
ctx.restore();

// Petal hitboxes
ctx.save();
ctx.strokeStyle = "rgba(80,180,255,0.85)";
ctx.lineWidth = 1.5;
    for (const petal of player.petals) {
      if (!petal.active || petal.spawnAnim < 0.5) continue;
ctx.beginPath();
ctx.arc(petal.x, petal.y, petal.radius, 0, Math.PI * 2);
ctx.stroke();
}
ctx.restore();
}

// ── Background ────────────────────────────────────────────────────────────────
function drawBackground(
ctx: CanvasRenderingContext2D,
selectedBiome: string,
camX: number,
camY: number,
visW: number,
visH: number,
) {
const img = bgImg(selectedBiome);
const bc = BIOME_COLORS[selectedBiome as keyof typeof BIOME_COLORS];

if (img && img.complete && img.naturalWidth > 0) {
const iw = img.naturalWidth;
const ih = img.naturalHeight;
const startX = Math.floor((camX - visW / 2) / iw) * iw;
const startY = Math.floor((camY - visH / 2) / ih) * ih;
const endX = camX + visW / 2 + iw;
const endY = camY + visH / 2 + ih;

for (let bx = startX; bx < endX; bx += iw) {
for (let by = startY; by < endY; by += ih) {
if (bx < WORLD_W && by < WORLD_H && bx + iw > 0 && by + ih > 0) {
ctx.drawImage(img, bx, by);
}
}
}
} else if (bc) {
ctx.fillStyle = bc.base;
ctx.fillRect(0, 0, WORLD_W, WORLD_H);
}
}

// ── Outer border (solid wall outside world) ───────────────────────────────────
function drawOuterBorder(ctx: CanvasRenderingContext2D) {
const ext = TILE_SIZE * 60;
ctx.fillStyle = WALL_COLOR;
ctx.fillRect(-ext, -ext, ext, WORLD_H + ext * 2);
ctx.fillRect(WORLD_W, -ext, ext, WORLD_H + ext * 2);
ctx.fillRect(-ext, -ext, WORLD_W + ext * 2, ext);
ctx.fillRect(-ext, WORLD_H, WORLD_W + ext * 2, ext);
}

// ── Walls (non-garden biomes: dirt tiles outside world boundary) ───────────────
function drawWalls(
ctx: CanvasRenderingContext2D,
camX: number,
camY: number,
visW: number,
visH: number,
) {
drawOuterBorder(ctx);

ctx.fillStyle = "rgba(0,0,0,0.3)";
const bdr = 10;
ctx.fillRect(-bdr, -bdr, WORLD_W + bdr * 2, bdr);
ctx.fillRect(-bdr, WORLD_H, WORLD_W + bdr * 2, bdr);
ctx.fillRect(-bdr, -bdr, bdr, WORLD_H + bdr * 2);
ctx.fillRect(WORLD_W, -bdr, bdr, WORLD_H + bdr * 2);

const dirtImg = wallImg("dirt_c");
if (dirtImg && dirtImg.complete && dirtImg.naturalWidth > 0) {
// The source texture is 256px, but one world tile is always 512px.
// Scale the texture to the coordinate-system tile size instead of using
// the source bitmap dimensions as a second tile unit.
const ts = TILE_SIZE;
const minX = Math.floor((camX - visW / 2 - ts) / ts) * ts;
const maxX = Math.ceil((camX + visW / 2 + ts) / ts) * ts;
const minY = Math.floor((camY - visH / 2 - ts) / ts) * ts;
const maxY = Math.ceil((camY + visH / 2 + ts) / ts) * ts;

for (let bx = minX; bx < maxX; bx += ts) {
for (let by = minY; by < maxY; by += ts) {
if (!(bx >= 0 && by >= 0 && bx < WORLD_W && by < WORLD_H)) {
ctx.drawImage(dirtImg, bx, by, ts, ts);
}
}
}
}
}

// ── Garden map tile-based wall rendering ──────────────────────────────────────
// Wall overlay rotation logic:
// dirt_l (1 path side): 0=path_R, π/2=path_B, π=path_L, -π/2=path_T
// dirt_tl (2 adj sides, diagonal is path - inner corner):
// R+B=0, B+L=π/2, L+T=π, T+R=-π/2
// dirt_tri (2 adj sides, diagonal is wall - outer corner):
// T+R=0, R+B=π/2, B+L=π, L+T=-π/2
function drawGardenMapWallsRange(
ctx: CanvasRenderingContext2D,
tx0: number,
tx1: number,
ty0: number,
ty1: number,
) {
const ts = TILE_SIZE;
const c = wallImg("dirt_c");
const l = wallImg("dirt_l");
const tl = wallImg("dirt_tl");
const tri = wallImg("dirt_tri");

function drawOverlay(
img: HTMLImageElement | null,
wx: number,
wy: number,
rot: number,
) {
if (!img || !img.complete || img.naturalWidth === 0) return;
if (rot === 0) {
ctx.drawImage(img, wx, wy, ts, ts);
} else {
ctx.save();
ctx.translate(wx + ts / 2, wy + ts / 2);
ctx.rotate(rot);
ctx.drawImage(img, -ts / 2, -ts / 2, ts, ts);
ctx.restore();
}
}

for (let ty = ty0; ty <= ty1; ty++) {
for (let tx = tx0; tx <= tx1; tx++) {
if (gardenPassable(tx, ty)) continue; // path tile — skip

const wx = tx * ts;
const wy = ty * ts;

// Base wall
if (c && c.complete && c.naturalWidth > 0) {
ctx.drawImage(c, wx, wy, ts, ts);
} else {
ctx.fillStyle = WALL_COLOR;
ctx.fillRect(wx, wy, ts, ts);
}

// Neighbour analysis
const { up, down, left, right } = pathNeighbors(tx, ty);
const pathCount =
(up ? 1 : 0) + (down ? 1 : 0) + (left ? 1 : 0) + (right ? 1 : 0);
if (pathCount === 0) continue; // inner wall — base only

if (pathCount === 1) {
// Straight boundary: 0=R, π/2=B, π=L, -π/2=T
let rot = 0;
if (right) rot = 0;
else if (down) rot = Math.PI / 2;
else if (left) rot = Math.PI;
else rot = -Math.PI / 2;
drawOverlay(l, wx, wy, rot);
continue;
}

if (pathCount === 2) {
const diag = (dx: number, dy: number) =>
gardenPassable(tx + dx, ty + dy);

if (right && down) {
drawOverlay(
diag(1, 1) ? tl : tri,
wx,
wy,
diag(1, 1) ? 0 : Math.PI / 2,
);
} else if (down && left) {
drawOverlay(
diag(-1, 1) ? tl : tri,
wx,
wy,
diag(-1, 1) ? Math.PI / 2 : Math.PI,
);
} else if (left && up) {
drawOverlay(
diag(-1, -1) ? tl : tri,
wx,
wy,
diag(-1, -1) ? Math.PI : -Math.PI / 2,
);
} else if (up && right) {
drawOverlay(
diag(1, -1) ? tl : tri,
wx,
wy,
diag(1, -1) ? -Math.PI / 2 : 0,
);
}
// Opposite sides (left+right or up+down): inner wall, skip overlay
continue;
}

if (pathCount === 3) {
// T-junction wall: decorate the one wall-facing side with dirt_l
let rot = 0;
if (!right) rot = 0;
else if (!down) rot = Math.PI / 2;
else if (!left) rot = Math.PI;
else rot = -Math.PI / 2;
drawOverlay(l, wx, wy, rot);
// Also draw the opposite side
const oppRot = rot + Math.PI;
drawOverlay(l, wx, wy, oppRot);
}
// 4 path neighbors (isolated wall block): base only
}
}
}

// 新規追加(wallChunkCacheの定義の直後に追加)
function touchChunkLRU(key: string, canvas: HTMLCanvasElement) {
  wallChunkCache.delete(key);
  wallChunkCache.set(key, canvas); // delete+setでMapの末尾(最新扱い)に移動
}

  // ── Garden壁のチャンク事前ベイク(低負荷化) ──────────────────────────────────
  const CHUNK_TILES = 2;    // 1024px四方(約4MB相当/枚)
  const CHUNK_PX = CHUNK_TILES * TILE_SIZE;
  const MAX_WALL_CHUNKS = 96;
  const MAX_BAKES_PER_FRAME = 12; // 1フレームで新規に焼けるチャンク数の上限
  const wallChunkCache = new Map<string, HTMLCanvasElement>();

 

  function bakeGardenWallChunk(cx: number, cy: number, protectedKeys: Set<string>): HTMLCanvasElement {
    const key = `${cx},${cy}`;
    const hit = wallChunkCache.get(key);
    if (hit) { touchChunkLRU(key, hit); return hit; }

    const canvas = document.createElement("canvas");
    canvas.width = CHUNK_PX;
    canvas.height = CHUNK_PX;
    const cctx = canvas.getContext("2d")!;
    cctx.translate(-cx * CHUNK_PX, -cy * CHUNK_PX);

    const tx0 = cx * CHUNK_TILES;
    const tx1 = Math.min(GARDEN_MAP_COLS - 1, tx0 + CHUNK_TILES - 1);
    const ty0 = cy * CHUNK_TILES;
    const ty1 = Math.min(GARDEN_MAP_ROWS - 1, ty0 + CHUNK_TILES - 1);
    drawGardenMapWallsRange(cctx, tx0, tx1, ty0, ty1);

    if (wallChunkCache.size >= MAX_WALL_CHUNKS) {
      for (const existingKey of wallChunkCache.keys()) {
        if (!protectedKeys.has(existingKey)) { wallChunkCache.delete(existingKey); break; }
      }
    }
    wallChunkCache.set(key, canvas);
    return canvas;
  }

  // 毎フレーム呼ばれる側: 画面に映るチャンクだけdrawImageで並べる(タイルループ無し)
// ── Garden map tile-based wall rendering (シンプル直接描画版) ─────────────
function drawGardenMapWalls(
ctx: CanvasRenderingContext2D,
camX: number,
camY: number,
visW: number,
visH: number,
) {
const ts = TILE_SIZE;
const c = wallImg("dirt_c");
const l = wallImg("dirt_l");
const tl = wallImg("dirt_tl");
const tri = wallImg("dirt_tri");

// 【重要】画面に見えているタイル範囲だけを計算 (これにより無限ループや過剰描画を防ぐ)
const tx0 = Math.max(0, Math.floor((camX - visW / 2) / ts) - 1);
const tx1 = Math.min(GARDEN_MAP_COLS - 1, Math.ceil((camX + visW / 2) / ts) + 1);
const ty0 = Math.max(0, Math.floor((camY - visH / 2) / ts) - 1);
const ty1 = Math.min(GARDEN_MAP_ROWS - 1, Math.ceil((camY + visH / 2) / ts) + 1);

// 既存のオーバーレイ描画ヘルパー
function drawOverlay(img: HTMLImageElement | null, wx: number, wy: number, rot: number) {
if (!img || !img.complete || img.naturalWidth === 0) return;
if (rot === 0) {
ctx.drawImage(img, wx, wy, ts, ts);
} else {
ctx.save();
ctx.translate(wx + ts / 2, wy + ts / 2);
ctx.rotate(rot);
ctx.drawImage(img, -ts / 2, -ts / 2, ts, ts);
ctx.restore();
}
}

for (let ty = ty0; ty <= ty1; ty++) {
for (let tx = tx0; tx <= tx1; tx++) {
if (gardenPassable(tx, ty)) continue; // 通路はスキップ
const wx = tx * ts;
const wy = ty * ts;

// Base wall (地の色)
if (c && c.complete && c.naturalWidth > 0) {
ctx.drawImage(c, wx, wy, ts, ts);
} else {
ctx.fillStyle = WALL_COLOR;
ctx.fillRect(wx, wy, ts, ts);
}

// Neighbour analysis (既存のロジック)
const { up, down, left, right } = pathNeighbors(tx, ty);
const pathCount = (up ? 1 : 0) + (down ? 1 : 0) + (left ? 1 : 0) + (right ? 1 : 0);
if (pathCount === 0) continue;
if (pathCount === 1) {
let rot = 0;
if (right) rot = 0;
else if (down) rot = Math.PI / 2;
else if (left) rot = Math.PI;
else rot = -Math.PI / 2;
drawOverlay(l, wx, wy, rot);
continue;
}
if (pathCount === 2) {
const diag = (dx: number, dy: number) => gardenPassable(tx + dx, ty + dy);
if (right && down) {
drawOverlay(diag(1, 1) ? tl : tri, wx, wy, diag(1, 1) ? 0 : Math.PI / 2);
} else if (down && left) {
drawOverlay(diag(-1, 1) ? tl : tri, wx, wy, diag(-1, 1) ? Math.PI / 2 : Math.PI);
} else if (left && up) {
drawOverlay(diag(-1, -1) ? tl : tri, wx, wy, diag(-1, -1) ? Math.PI : -Math.PI / 2);
} else if (up && right) {
drawOverlay(diag(1, -1) ? tl : tri, wx, wy, diag(1, -1) ? -Math.PI / 2 : 0);
}
continue;
}
if (pathCount === 3) {
let rot = 0;
if (!right) rot = 0;
else if (!down) rot = Math.PI / 2;
else if (!left) rot = Math.PI;
else rot = -Math.PI / 2;
drawOverlay(l, wx, wy, rot);
drawOverlay(l, wx, wy, rot + Math.PI);
}
}
}
}


// ── Mob label ─────────────────────────────────────────────────────────────────
const HP_LABEL_GAP = 5;
const HP_BAR_HEIGHT = 10;
const HP_LABEL_MARGIN = 10; // モブ本体の端からの固定マージン(位置自体はradius連動)
const HP_BAR_BASE_WIDTH = 60; // common時のバー幅(仮、調整可)

function rarityBarWidth(rarity: Rarity): number {
const scale = RARITY_SIZE_MULT[rarity] / RARITY_SIZE_MULT.common;
return HP_BAR_BASE_WIDTH * Math.sqrt(scale); // 伸びを緩やかにするためsqrt
}

// ── 名前・レア文字のキャッシュ(strokeText/fillText を毎フレーム呼ばないため) ──
const LABEL_TEX_SCALE = 2;
interface LabelTex { c: HTMLCanvasElement; ox: number; oy: number; w: number; h: number; }
const labelTexCache = new Map<string, LabelTex>();
let labelFontsReady = false;
if (typeof document !== "undefined" && document.fonts) {
void document.fonts.ready.then(() => { labelTexCache.clear(); labelFontsReady = true; });
}

function strokeFillText(g: CanvasRenderingContext2D, text: string, px: number, lw: number, color: string, x: number, y: number) {
g.font = `bold ${px}px ${FONT}`;
g.strokeStyle = "rgba(0,0,0,0.9)"; g.lineWidth = lw;
g.strokeText(text, x, y);
g.fillStyle = color;
g.fillText(text, x, y);
}

/** 名前 → HPバー(満タン) → レアリティ を、まとめた1枚。座標の基準は、(blockLeftX, baseY) */
function fullLabelTex(name: string, rarity: string, rarLabel: string, rc: string, bw: number): LabelTex {
const key = `${name}|${rarity}|${bw}`;
let e = labelTexCache.get(key);
if (e) return e;
const S = LABEL_TEX_SCALE;
const pad = 6; // ワールド単位の余白(縁取りが、はみ出す分)
const m = document.createElement("canvas").getContext("2d")!;
m.font = `bold ${11 * S}px ${FONT}`; const nw = m.measureText(name).width / S;
m.font = `bold ${10 * S}px ${FONT}`; const rw = m.measureText(rarLabel).width / S;
const barY = HP_LABEL_GAP, rarityY = barY + HP_BAR_HEIGHT + HP_LABEL_GAP + 9; // baseY を 0 としたときの位置
const top = 11 + pad, bottom = rarityY + 4 + pad; // 名前の上端 〜 レアリティの下端
const W = Math.ceil(Math.max(bw, nw, rw) + pad * 2), H = Math.ceil(top + bottom);
const c = document.createElement("canvas");
c.width = W * S; c.height = H * S;
const g = c.getContext("2d")!;
g.scale(S, S);
g.textAlign = "left";
const x0 = pad, base = top; // この絵の中での、(blockLeftX, baseY)
strokeFillText(g, name, 11, 3, "#ffffff", x0, base);
drawHpBarShape(g, x0, base + barY, bw, HP_BAR_HEIGHT, 1, 1);
strokeFillText(g, rarLabel, 10, 2.5, rc, x0, base + rarityY);
e = { c, ox: x0, oy: base, w: W, h: H };
labelTexCache.set(key, e);
return e;
}

// 文字だけのキャッシュ(HPが減っているモブ用)
function drawLabelText(
  ctx: CanvasRenderingContext2D, text: string, px: number, lw: number, color: string, x: number, baseY: number, center = false,
) {
  const key = `T|${text}|${px}|${color}`;
  let e = labelTexCache.get(key);
  if (!e) {
    const S = LABEL_TEX_SCALE;
    const pad = (Math.ceil(lw) + 1) * S;
    const asc = Math.ceil(px * S), desc = Math.ceil(px * S * 0.3);
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    g.font = `bold ${px * S}px ${FONT}`;
    const tw = Math.ceil(g.measureText(text).width);
    c.width = tw + pad * 2; c.height = pad + asc + desc + pad;
    g.textAlign = "left";
    strokeFillText(g, text, px * S, lw * S, color, pad, pad + asc);
    e = { c, ox: pad / S, oy: (pad + asc) / S, w: c.width / S, h: c.height / S };
    labelTexCache.set(key, e);
  }
  const left = center ? x - (e.w - 2 * e.ox) / 2 : x;
  ctx.drawImage(e.c, left - e.ox, baseY - e.oy, e.w, e.h);
}

function drawMobLabel(ctx: CanvasRenderingContext2D, mob: Mob, dt: number) {
if (mob.dead) return;
const { x, y, name, rarity } = mob;
const rc = RARITY_COLOR[rarity];
const baseY = y + mob.radius + HP_LABEL_MARGIN;
const bw = rarityBarWidth(rarity);
const blockLeftX = x - bw / 2;
const barY = baseY + HP_LABEL_GAP;
const rarLabel = rarity.charAt(0).toUpperCase() + rarity.slice(1);
const rarityY = barY + HP_BAR_HEIGHT + HP_LABEL_GAP + 9;

ctx.textAlign = "left";
if (labelFontsReady) {
const st = updateHpBarState(mob, dt);
// 満タンで、動きも止まっているなら、名前・バー・レアリティを、1枚で描く
if (mob.health >= mob.maxHealth && st.greenHealth === mob.health && st.redHealth === mob.health) {
const e = fullLabelTex(name, rarity, rarLabel, rc, bw);
ctx.drawImage(e.c, blockLeftX - e.ox, baseY - e.oy, e.w, e.h);
return;
}
drawLabelText(ctx, name, 11, 3, "#ffffff", blockLeftX, baseY);
drawMobHpBar(ctx, blockLeftX, barY, bw, HP_BAR_HEIGHT, mob, dt);
drawLabelText(ctx, rarLabel, 10, 2.5, rc, blockLeftX, rarityY);
return;
}
// フォント読み込み前: 従来どおり直接描く
ctx.font = `bold 11px ${FONT}`;
ctx.strokeStyle = "rgba(0,0,0,0.9)";
ctx.lineWidth = 3;
ctx.strokeText(name, blockLeftX, baseY);
ctx.fillStyle = "#ffffff";
ctx.fillText(name, blockLeftX, baseY);
drawMobHpBar(ctx, blockLeftX, barY, bw, HP_BAR_HEIGHT, mob, dt);
ctx.font = `bold 10px ${FONT}`;
ctx.strokeStyle = "rgba(0,0,0,0.9)";
ctx.lineWidth = 2.5;
ctx.strokeText(rarLabel, blockLeftX, rarityY);
ctx.fillStyle = rc;
ctx.fillText(rarLabel, blockLeftX, rarityY);
}

function drawBotPetal2D(ctx: CanvasRenderingContext2D, p: BotPetal) {
  const sa = Math.max(0, p.spawnAnim);
  if (sa <= 0) return;
  ctx.save();
  ctx.globalAlpha = sa;
  ctx.fillStyle = (RARITY_COLOR[p.rarity] ?? "#ffffff") + "22";
  ctx.beginPath(); ctx.arc(p.x, p.y, (p.radius + 2) * sa, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const sz = p.radius * 2.2 * sa;
  const ing = ingameImg(p.file, p.rarity);
  if (ing) drawImgCentered(ctx, ing, p.x, p.y, sz * INGAME_PETAL_SCALE, 0, sa, ing.width / ing.height);
  else {
    const cv = p.rendererId !== undefined ? getPetalCanvas(p.rendererId) : null;
    if (cv) { ctx.save(); ctx.globalAlpha = sa; ctx.drawImage(cv, p.x - sz / 2, p.y - sz / 2, sz, sz); ctx.restore(); }
    else drawImgCentered(ctx, petalImg(p.file), p.x, p.y, sz, 0, sa);
  }
}

const BOT_NAME_MAX = 100; // 名前を描くボットの上限(画面内)
function drawBotName(ctx: CanvasRenderingContext2D, b: Bot) {
  if (!labelFontsReady) return;
  drawLabelText(ctx, b.name, 22, 5, "#ffffff", b.x, b.y - b.radius - 22, true);
}

// ── Ground Petals (ドロップアイテム) ─────────────────────────────────────────
const DROP_CARD_SIZE = 76; // ドロップのカードの大きさ(全ペタル共通) 仮
function drawGroundPetals(
ctx: CanvasRenderingContext2D,
groundPetals: GroundPetal[],
inView: (x: number, y: number, radius?: number) => boolean,
) {
for (const gp of groundPetals) {
if (!inView(gp.x, gp.y, gp.radius)) continue;
const rc = RARITY_COLOR[gp.rarity];
const spawnScale = gp.spawnAnim;
const collectScale = gp.collecting ? Math.max(0.1, 1 - gp.collectProgress * 0.9) : 1;
const scale = spawnScale * collectScale;
  const sz = DROP_CARD_SIZE * scale;
if (sz <= 0.5) continue;

// レアリティ色の角丸カード背景 + 黒枠
ctx.save();
ctx.globalAlpha = spawnScale;
ctx.translate(gp.x, gp.y);
ctx.rotate(gp.angle);
ctx.beginPath();
ctx.roundRect(-sz / 2, -sz / 2, sz, sz, sz * 0.05);
ctx.fillStyle = rc;
ctx.fill();
ctx.strokeStyle = "rgba(0,0,0,0.15)";
ctx.lineWidth = Math.max(0.7, sz * 0.175);
ctx.stroke();
ctx.restore();

// アイコン本体(カードより少し内側に収める)
const iconSz = sz * 0.90;
  const cCanvas = gp.rendererId !== undefined ? getPetalCanvas(gp.rendererId) : null;
  const uiDrop = uiImg(gp.file, gp.rarity); // ドロップは、UI用の画像を使う
  const ingDrop = uiDrop === null ? ingameImg(gp.file, gp.rarity) : uiDrop; // UI版が無いときだけ、ゲーム内用
  if (ingDrop === undefined) {
    // 読み込み中: 今フレームは描かない
  } else if (ingDrop) {
    drawImgCentered(ctx, ingDrop, gp.x, gp.y, iconSz, gp.angle, spawnScale, ingDrop.width / ingDrop.height);
  } else if (cCanvas) {
ctx.save();
ctx.globalAlpha = spawnScale;
ctx.translate(gp.x, gp.y);
ctx.rotate(gp.angle);
ctx.drawImage(cCanvas, -iconSz / 2, -iconSz / 2, iconSz, iconSz);
ctx.restore();
} else {
drawImgCentered(ctx, petalImg(gp.file), gp.x, gp.y, iconSz, gp.angle, spawnScale);
}
}
}


// ── Boss HP bars ──────────────────────────────────────────────────────────────
// After
function drawBossHpBars(
ctx: CanvasRenderingContext2D,
mobs: Mob[],
bossHpRarity: Rarity | null,
W: number,
dt: number,
) {
if (!bossHpRarity) return;
const rarIdx = RARITY_LIST.indexOf(bossHpRarity);
const bosses = mobs
.filter((m) => !m.dead && RARITY_LIST.indexOf(m.rarity) >= rarIdx)
.slice(0, 8);
if (bosses.length === 0) return;

const barW = Math.min(480, W - 40);
const barH = 40; // (20→28)　太くなります
const centerX = W / 2;
const barX = centerX - barW / 2;
const startY = 80;
const spacing = 100;

for (let i = 0; i < bosses.length; i++) {
const mob = bosses[i];
const rc = RARITY_COLOR[mob.rarity];
const by = startY + i * spacing;



// HPバー(通常モブと共通の3層バー: 黒枠+緑固定+赤の遅延追従)
drawMobHpBar(ctx, barX, by, barW, barH, mob, dt);

// モブ名(中央上)
ctx.textAlign = "center";
ctx.font = `bold 26px ${FONT}`;
ctx.strokeStyle = "rgba(0,0,0,0.9)";
ctx.lineWidth = 3;
ctx.strokeText(mob.name, centerX, by + 3); //-6→-8、文字が大きくなった　尾錠土王 10
ctx.fillStyle = "#ffffff";
ctx.fillText(mob.name, centerX, by + 3); //10

// レアリティ(中央下)
ctx.font = `bold 22px ${FONT}`;
ctx.strokeStyle = "rgba(0,0,0,0.9)";
ctx.lineWidth = 2.5;
const rarLabel = mob.rarity.charAt(0).toUpperCase() + mob.rarity.slice(1);
ctx.strokeText(rarLabel, centerX, by + barH + 9); //16
ctx.fillStyle = rc;
ctx.fillText(rarLabel, centerX, by + barH + 9); //16
}
}

// ── Minimap ───────────────────────────────────────────────────────────────────
function renderMinimap(
ctx: CanvasRenderingContext2D,
state: GameState,
W: number,
H: number,
) {
const ms = 120; // square
const mx = W - ms - 12,
my = 12;

ctx.fillStyle = "rgba(0,0,0,0.65)";
ctx.beginPath();
ctx.roundRect(mx, my, ms, ms, 6);
ctx.fill();

const bc = BIOME_COLORS[state.selectedBiome as keyof typeof BIOME_COLORS];
if (bc) {
ctx.fillStyle = bc.base;
ctx.beginPath();
ctx.roundRect(mx + 1, my + 1, ms - 2, ms - 2, 5);
ctx.fill();
}

const scale = ms / WORLD_W; // WORLD_W === WORLD_H, so one scale for both axes

const ppx = mx + state.player.x * scale;
const ppy = my + state.player.y * scale;
ctx.fillStyle = "#ffff00";
ctx.beginPath();
ctx.arc(ppx, ppy, 3.5, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = "#000";
ctx.lineWidth = 1;
ctx.beginPath();
ctx.arc(ppx, ppy, 3.5, 0, Math.PI * 2);
ctx.stroke();

ctx.strokeStyle = "rgba(255,255,255,0.2)";
ctx.lineWidth = 1;
ctx.beginPath();
ctx.roundRect(mx, my, ms, ms, 6);
ctx.stroke();
}

// ── Coordinate grid (G key debug) ─────────────────────────────────────────────
function drawGrid(
ctx: CanvasRenderingContext2D,
camX: number,
camY: number,
visW: number,
visH: number,
) {
const ts = TILE_SIZE;
const tx0 = Math.max(0, Math.floor((camX - visW / 2) / ts));
const tx1 = Math.min(GARDEN_MAP_COLS - 1, Math.ceil((camX + visW / 2) / ts));
const ty0 = Math.max(0, Math.floor((camY - visH / 2) / ts));
const ty1 = Math.min(GARDEN_MAP_ROWS - 1, Math.ceil((camY + visH / 2) / ts));

ctx.save();

// Grid lines
ctx.strokeStyle = "rgba(255,255,255,0.20)";
ctx.lineWidth = 0.5;
ctx.beginPath();
for (let tx = tx0; tx <= tx1 + 1; tx++) {
ctx.moveTo(tx * ts, ty0 * ts);
ctx.lineTo(tx * ts, (ty1 + 1) * ts);
}
for (let ty = ty0; ty <= ty1 + 1; ty++) {
ctx.moveTo(tx0 * ts, ty * ts);
ctx.lineTo((tx1 + 1) * ts, ty * ts);
}
ctx.stroke();

// Coordinate labels at top-left of each visible tile
ctx.font = "bold 9px monospace";
ctx.textAlign = "left";
for (let ty = ty0; ty <= ty1; ty++) {
for (let tx = tx0; tx <= tx1; tx++) {
const label = `${tx},${ty}`;
ctx.lineWidth = 2.5;
ctx.strokeStyle = "rgba(0,0,0,0.7)";
ctx.strokeText(label, tx * ts + 2, ty * ts + 10);
ctx.fillStyle = "rgba(255,255,255,0.85)";
ctx.fillText(label, tx * ts + 2, ty * ts + 10);
}
}

ctx.restore();
}

// ── Main render ───────────────────────────────────────────────────────────────
export function renderGame(
  ctxLow: CanvasRenderingContext2D,
  state: GameState,
W: number,
H: number,
zoom = 1.0,
showHitboxes = false,
  showGrid = false,
  skipTiles = false, // true: 背景・壁は WebGL 側が描く
  mobGL: MobRenderer | null = null,
  ctxHigh: CanvasRenderingContext2D | null = null, // モブより手前を描く 2D
  ): { visibleMobCount: number; culledMobCount: number; sections?: string } {
  let ctx = ctxLow;
  if (!ctxHigh) mobGL = null;
const {
player,
mobs,
floatingTexts,
particles,
camera,
time,
selectedBiome,
bossHpRarity,
} = state;
const camX = camera.x,
camY = camera.y;

  let rLap = performance.now();
  const rSec: string[] = [];
  const rlap = (name: string) => { const t = performance.now(); rSec.push(`${name} ${(t - rLap).toFixed(1)}`); rLap = t; };
  
ctx.clearRect(0, 0, W, H);
ctx.save();

ctx.translate(W / 2, H / 2);
ctx.scale(zoom, zoom);
ctx.translate(-camX, -camY);

const visW = W / zoom;
const visH = H / zoom;

// ── 画面外カリング用(半径込み、巨大モブが画面端で急に消えないように) ──
const CULL_MARGIN = 400;
const VX0 = camX - visW / 2 - CULL_MARGIN, VX1 = camX + visW / 2 + CULL_MARGIN;
const VY0 = camY - visH / 2 - CULL_MARGIN, VY1 = camY + visH / 2 + CULL_MARGIN;
const inView = (x: number, y: number, radius = 0) =>
x + radius >= VX0 && x - radius <= VX1 &&
y + radius >= VY0 && y - radius <= VY1;
const labelOn = zoom >= 0.3; // ワールド空間の11px文字が読める下限

  if (skipTiles) {
  // 背景・壁・外枠は、下の WebGL キャンバスが描く
  } else if (zoom <= OVERVIEW_ZOOM_MAX) {
  // 低zoom: 全ワールドをタイルループせず、ベイク済み概要図を1回だけ描画// 低zoom: 全ワールドをタイルループせず、ベイク済み概要図を1回だけ描画
ctx.drawImage(getWorldOverview(selectedBiome), 0, 0, OVERVIEW_SIZE, OVERVIEW_SIZE, 0, 0, WORLD_W, WORLD_H);
} else {
drawBackground(ctx, selectedBiome, camX, camY, visW, visH);
if (selectedBiome === "garden") {
drawOuterBorder(ctx);
drawGardenMapWalls(ctx, camX, camY, visW, visH);
} else {
drawWalls(ctx, camX, camY, visW, visH);
}
}

ctx.strokeStyle = "rgba(0,0,0,0.5)";
ctx.lineWidth = 4;
ctx.strokeRect(0, 0, WORLD_W, WORLD_H);

// Particles
for (const pt of particles) {
if (!inView(pt.x, pt.y)) continue;
const a = pt.life / pt.maxLife;
ctx.globalAlpha = a;
ctx.fillStyle = pt.color;
ctx.beginPath();
ctx.arc(pt.x, pt.y, pt.radius * a, 0, Math.PI * 2);
ctx.fill();
}
ctx.globalAlpha = 1;

drawGroundPetals(ctx, state.groundPetals, inView);
   rlap("ground");

// Mobs
// After
// dt計算(state.timeの差分。タブ切替等の巻き戻り・大ジャンプ対策でクランプ)
const dt = Math.max(0, Math.min(0.1, time - lastHpBarFrameTime));
lastHpBarFrameTime = time;

// 死亡していないモブIDの集合(状態Mapの間引き用)
  if (time - lastHpPruneTime > 1) { // 1秒に1回だけ掃除する(毎フレーム、一覧を作り直さない)
    lastHpPruneTime = time;
    pruneHpBarStates(new Set(mobs.filter((m) => !m.dead).map((m) => m.id)));
  }

// Pass 1: 全モブの名前+HPバーを先に描画(モブ本体より下のレイヤー)
if (labelOn) {
for (const mob of mobs) {
if (mob.dead) continue;
if (!inView(mob.x, mob.y, mob.radius)) continue;
if (mob.radius * zoom < 10) continue; // 画面上半径10px未満はラベル非表示
drawMobLabel(ctx, mob, dt);
}
}
rlap("labels");
  
// Pass 2: 全モブの本体をあとから描画(常にラベルより手前)
  let mobsGL = 0, mobs2D = 0, dotMobs = 0;
  mobGL?.begin(W, H);
let visibleMobCount = 0, culledMobCount = 0;
for (const mob of mobs) {
if (!inView(mob.x, mob.y, mob.radius)) { culledMobCount++; continue; }
  const deathT = mob.dead ? 1 - Math.max(0, mob.deathTimer / DEATH_FX.DURATION) : 0; // 0→1
  const alpha = 1 - deathT;if (alpha <= 0) continue;
  visibleMobCount++;
  ctx.globalAlpha = alpha;
  

  // 画面上で半径3px未満は、細かい絵が見えない。色つきの四角1つで代用する
  if (mob.radius * zoom < 3) {
    ctx.fillStyle = RARITY_COLOR[mob.rarity];
    const r = Math.max(mob.radius, 1.5 / zoom);
    
    ctx.fillRect(mob.x - r, mob.y - r, r * 2, r * 2);
    dotMobs++;

    ctx.globalAlpha = 1;
    continue;
  }

  const sz = mob.radius * 2 * (1 + (DEATH_FX.SCALE - 1) * deathT);
  // WebGL に積めるモブは、ここで積んで終わり(レアリティの輪だけ 2D で描く)
  mobsGL++;
  if (mobGL && mobGL.addMob(mob, sz, alpha, time)) {
    if (mob.rarity !== "common") {
      ctx.save();
      ctx.beginPath(); ctx.arc(mob.x, mob.y, mob.radius * 0.5 + 3, 0, Math.PI * 2);
      ctx.strokeStyle = RARITY_COLOR[mob.rarity] + "66"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    continue;
  }
  mobs2D++;
  const parts = partsFor(mobParts(mob.name), !!mob.summonerId);
  const img = mobBitmap(mob.file) ?? mobImg(mob.file);
  const compositeMeta =
mobCompositeMeta(mob.file) ??
(parts[0]
? {
width: parts[0].width,
height: parts[0].height,
originX: parts[0].originX,
originY: parts[0].originY,
}
: null);
const aspectRatio = compositeMeta
? compositeMeta.width / compositeMeta.height
  : img instanceof HTMLCanvasElement
  ? img.width / img.height
  : img && img.naturalWidth > 0 && img.naturalHeight > 0
  ? img.naturalWidth / img.naturalHeight
  : 1;
const rc = RARITY_COLOR[mob.rarity];

if (mob.rarity !== "common") {
ctx.save();
ctx.beginPath(); ctx.arc(mob.x, mob.y, mob.radius * 0.5 + 3, 0, Math.PI * 2);
ctx.strokeStyle = rc + "66"; ctx.lineWidth = 2.5; ctx.stroke(); // ブラー無しの分、少し濃く太く
ctx.lineWidth = 2;
ctx.stroke();
ctx.restore();
}

const hasLoadedParts = parts.some(
(part) => part.image.complete && part.image.naturalWidth > 0,
);
if (hasLoadedParts && compositeMeta) {
drawMobWithFlash(
ctx, mob,
c => drawMobParts(c, mob, parts, compositeMeta, sz, alpha, time),
sz,
c => drawMobParts(c, mob, parts, compositeMeta, sz, alpha, time, true), // bodyのみ
);
} else {
// パーツ分けされていないモブは、画像全体がbody扱いなので今まで通り全体を塗る
const mobAngle = mob.name === "ancient spider" ? 0 : mob.angle + MOB_FACING_OFFSET;
drawMobWithFlash(ctx, mob, c => drawImgCentered(c, img, mob.x, mob.y, sz, mobAngle, alpha, aspectRatio), sz);
}

ctx.globalAlpha = 1;
}
   rlap("mobs");
  // 装備ペタルを、モブの次に WebGL に積む(積めなかったものだけ、下の 2D で描く)
  // 他のプレイヤー(ボット)のペタルを先に、自分のペタルを後に積む(自分のペタルが、いちばん手前)
  const botPetalFallback: BotPetal[] = [];
  let botPetalsAll = 0;
  for (const b of state.bots) {
    if (!inView(b.x, b.y, b.radius + 500)) continue;
    for (const bp of b.petals) {
      botPetalsAll++;
      if (!(mobGL && mobGL.addPetal(bp, INGAME_PETAL_SCALE))) botPetalFallback.push(bp);
    }
  }
  const petalQueued: boolean[] = [];
  if (mobGL) {
    for (let i = 0; i < player.petals.length; i++) {
      const pt = player.petals[i];
      petalQueued[i] = pt.active ? mobGL.addPetal(pt, INGAME_PETAL_SCALE) : false;
    }
  }
  const petalsActive = player.petals.filter((p) => p.active).length;
  const petalsGL = petalQueued.filter(Boolean).length;
  // 触覚(antennae): 装備中なら、プレイヤーの花の前に、1枚の絵として積む。
  // 花(drawPlayer)は、WebGL より手前の 2D なので、触覚は、頭の後ろから出る形になる

  const botFlowerFallback: Bot[] = [];
  for (const b of state.bots) {
    if (!inView(b.x, b.y, b.radius + 100)) continue;
    if (!(mobGL && mobGL.addFlower(b.x, b.y, b.radius, b.angle))) botFlowerFallback.push(b);
  }
  if (ctxHigh) {
    mobGL?.flush(camX, camY, zoom);   // 積んだモブを、1回で描く
    rlap("flush");
    ctx.restore();                    // 下の層は、ここまで
    ctx = ctxHigh;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);
  }
  // 他のプレイヤー(ボット)の花を、自分のペタルのあとに積む(花が、すべてのペタルより手前)


// Petals — draw with spawnAnim scale effect
  for (const bp of botPetalFallback) drawBotPetal2D(ctx, bp);
    for (let pi = 0; pi < player.petals.length; pi++) {
    const petal = player.petals[pi];
    if (!petal.active) continue;
    if (petalQueued[pi]) continue; // WebGL で描いたものは、2D で描かない
    const rc = RARITY_COLOR[petal.rarity];
  //const petal = player.petals[pi];
  //if (!petal.active) continue;
  //if (petalQueued[pi]) continue; // WebGL で描いたものは、2D で描かない
  //const rc = RARITY_COLOR[petal.rarity];
  const sa = Math.max(0, petal.spawnAnim); // 念のため、マイナスにならないように
const sz = petal.radius * 2.2 * sa;



// Draw: canvas renderer (preferred) → SVG image fallback
  const cCanvas =
  petal.rendererId !== undefined ? getPetalCanvas(petal.rendererId) : null;
  const ing = ingameImg(petal.file, petal.rarity);
  if (ing === undefined) {
    // 読み込み中: 今フレームは描かない
  } else if (ing) {
  drawImgCentered(ctx, ing, petal.x, petal.y, sz * INGAME_PETAL_SCALE, petal.spinAngle ?? 0, sa, ing.width / ing.height);
  } else if (cCanvas) {

ctx.save();
ctx.globalAlpha = sa;
ctx.drawImage(cCanvas, petal.x - sz / 2, petal.y - sz / 2, sz, sz);
ctx.restore();
} else {
  drawImgCentered(ctx, petalImg(petal.file), petal.x, petal.y, sz, petal.spinAngle ?? 0, sa);
}
}

  // 設置されたmonsteraの回復エリア
  for (const z of state.zones) {
    const a = Math.min(1, z.life / 0.6, z.age / 0.25); // 出るときは0.25秒でフェードイン、最後の0.6秒でフェードアウト
    ctx.save();
    ctx.globalAlpha = 0.18 * a;
    ctx.beginPath();
    ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#7CFC7C";
    ctx.fill();
    ctx.globalAlpha = 0.5 * a;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#7CFC7C";
    ctx.stroke();
    ctx.restore();
    const zi = ingameImg(z.file, z.rarity);
    if (zi) drawImgCentered(ctx, zi, z.x, z.y, z.petalRadius * 2.2, 0, a, zi.width / zi.height);
  }
  

  // ペタルが壊れたときの演出(大きくなりながらフェードアウト)
  for (const fx of state.petalFx) {
    const t = Math.min(1, fx.age / DEATH_FX.DURATION);
    const k = 1 + (DEATH_FX.SCALE - 1) * t;
    const a = 1 - t;
    const sz = fx.radius * 2.2 * k;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(fx.x, fx.y, (fx.radius + 2) * k, 0, Math.PI * 2);
    ctx.fillStyle = RARITY_COLOR[fx.rarity] + "22";
    ctx.fill();
    ctx.restore();
    const ing = ingameImg(fx.file, fx.rarity);
    const cv = fx.rendererId !== undefined ? getPetalCanvas(fx.rendererId) : null;
    if (ing) drawImgCentered(ctx, ing, fx.x, fx.y, sz, 0, a, ing.width / ing.height);
    else if (cv) { ctx.save(); ctx.globalAlpha = a; ctx.drawImage(cv, fx.x - sz / 2, fx.y - sz / 2, sz, sz); ctx.restore(); }
    else drawImgCentered(ctx, petalImg(fx.file), fx.x, fx.y, sz, 0, a);
  }
  drawLightningFx(ctx, state.lightningFx, zoom, inView); // 電撃の線

  // 他のプレイヤー(ボット): WebGL に積めなかった花だけ 2D で描き、名前(キャッシュ済み)を描く
  for (const b of botFlowerFallback) drawPlayer(ctx, b.x, b.y, b.radius, b.angle, b.moving, false, false, time);
  if (zoom >= 0.3) {
    let shown = 0;
    for (const b of state.bots) {
      if (shown >= BOT_NAME_MAX) break;
      if (!inView(b.x, b.y, b.radius + 100)) continue;
      drawBotName(ctx, b);
      shown++;
    }
  }
// Player
const isMoving =
(player.vx ?? 0) * (player.vx ?? 0) + (player.vy ?? 0) * (player.vy ?? 0) >
1;
drawPlayer(
ctx,
player.x,
player.y,
player.radius,
player.angle,
isMoving,
state.muteki || state.player.invincibleTimer > 0.2,
state.ghost || state.player.dead,
time,
  { x: player.eyeX ?? Math.cos(player.angle), y: player.eyeY ?? Math.sin(player.angle) },
  !!state.thirdEye,
);
  if (state.disc && !state.player.dead) {
    const di = ingameImg("disc.svg", state.disc);
    if (di) drawImgCentered(ctx, di, player.x, player.y, player.radius * 2 * DISC_SIZE, 0, state.ghost ? 0.35 : 1, 1);
  }

  if (state.cutter && !state.player.dead) {
    const ci = ingameImg("cutter.svg", state.cutter);
    if (ci) drawImgCentered(ctx, ci, player.x, player.y, player.radius * 2.8 * CUTTER_SIZE,
      (state.time * CUTTER_SPIN_DEG * Math.PI) / 180, state.ghost ? 0.35 : 1, ci.width / ci.height);
  }

  
  if (state.antennae && !state.player.dead) {
    const ai = ingameImg("antennae.svg", state.antennae);
    if (ai) drawImgCentered(ctx, ai, player.x, player.y - player.radius * ANTENNAE_UP,
      player.radius * ANTENNAE_SIZE, ANTENNAE_ANGLE, state.ghost ? 0.35 : 1, ai.width / ai.height);
  }
// Debug hitboxes (F key toggle)
if (showHitboxes) drawHitboxes(ctx, state);

// Coordinate grid (G key toggle)
if (showGrid) drawGrid(ctx, camX, camY, visW, visH);

// Floating text

ctx.restore();

// ctx.restore() の直後に新規追加
function getDamageTextSize(value: number): number {
const v = Math.max(1, Math.abs(value));
const raw = DAMAGE_TEXT.REF_SIZE * Math.pow(v / DAMAGE_TEXT.REF_DAMAGE, DAMAGE_TEXT.SIZE_EXP);
return Math.min(DAMAGE_TEXT.MAX_SIZE, Math.max(DAMAGE_TEXT.MIN_SIZE, raw));
}

for (const ft of floatingTexts) {
const elapsed = time - ft.createdAt;
if (elapsed < 0 || elapsed >= DAMAGE_TEXT.LIFETIME) continue;

const driftProgress = elapsed / DAMAGE_TEXT.LIFETIME; // 0→1、左右ブレの進み具合
const screenX = (ft.x - camX) * zoom + W / 2
+ (DAMAGE_TEXT.CATEGORY_OFFSET_X[ft.category] ?? 0)
+ ft.driftX * driftProgress;
const arcY = DAMAGE_TEXT.INITIAL_RISE_SPEED * elapsed - 0.5 * DAMAGE_TEXT.GRAVITY * elapsed * elapsed;
const screenY = (ft.y - camY) * zoom + H / 2 - arcY;

const lifeRatio = elapsed / DAMAGE_TEXT.LIFETIME;
const alpha = lifeRatio < DAMAGE_TEXT.FADE_START
? 1
: 1 - (lifeRatio - DAMAGE_TEXT.FADE_START) / (1 - DAMAGE_TEXT.FADE_START);
  const size = (ft.category === "evasion" ? EVASION_TEXT_SIZE : getDamageTextSize(ft.value)) * (zoom / DAMAGE_TEXT.SIZE_REF_ZOOM);


ctx.save();
ctx.globalAlpha = Math.max(0, alpha);
ctx.font = `bold ${size}px ${FONT}`;
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.lineWidth = size * DAMAGE_TEXT.OUTLINE_WIDTH_RATIO;
ctx.strokeStyle = DAMAGE_TEXT.OUTLINE;
ctx.strokeText(ft.text, screenX, screenY);
ctx.fillStyle = ft.color;
ctx.fillText(ft.text, screenX, screenY);
ctx.restore();
}

// ── Screen-space UI ──
const bc = BIOME_COLORS[selectedBiome as keyof typeof BIOME_COLORS];
if (bc) {
ctx.font = `bold 13px ${FONT}`;
ctx.textAlign = "center";
const lw = ctx.measureText(bc.label).width + 24;
ctx.fillStyle = "rgba(0,0,0,0.5)";
ctx.beginPath();
ctx.roundRect(W / 2 - lw / 2, 10, lw, 26, 6);
ctx.fill();
ctx.fillStyle = "#ffffff";
ctx.fillText(bc.label, W / 2, 28);
}

// Ghost mode label
if (state.ghost) {
ctx.font = `bold 11px ${FONT}`;
ctx.textAlign = "center";
ctx.fillStyle = "rgba(100,200,255,0.7)";
ctx.fillText(" ", W / 2, 50);
}

drawBossHpBars(ctx, mobs, bossHpRarity, W, dt);
renderMinimap(ctx, state, W, H);
rSec.push(`描画: 壁 ${skipTiles ? "GL" : "2D"} / モブ ${mobGL ? (mobGL.ready ? "GL" : "ロスト") : `2D(${new URLSearchParams(window.location.search).get("mobgl") === "0" ? "URLが ?mobgl=0" : mobGLStatus.text}${ctxHigh ? "" : " / ctxHigh無し"})`} 
 ${mobsGL}GL ${mobs2D}:2D 点${dotMobs} / ペタル ${petalsGL}GL ${petalsActive - petalsGL}:2D / ボット${state.bots.length} ペタル ${botPetalsAll - botPetalFallback.length}/${botPetalsAll}GL 花2D ${botFlowerFallback.length} ${mobGL?.flowerFail ?? ""} 
`);

  
rlap("rest");
return { visibleMobCount, culledMobCount, sections: rSec.join("\n") };
}

