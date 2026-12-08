// プレイヤーボット(他のプレイヤーに見えるキャラクター)。
//
// いまの段階(フェーズ1):
// ・動く(プレイヤーと同じ加速・壁の判定)、ペタルが軌道を回る、花と名前とペタルが描かれる
// ・モブはボットを狙わない/ボットのペタルはモブに当たらない(ダメージの関わりは、フェーズ2)
//
// ボットの「頭」(AI)は、BotBrain を実装して、botBrains に登録するだけ(下の説明を参照)。
import type { GameState, InputState } from "./types";
import type { Rarity } from "./constants";
import {
WORLD_W, WORLD_H, PLAYER_SPEED, PLAYER_RADIUS, PETAL_ORBIT_RADIUS, PETAL_ORBIT_SPEED,
} from "./constants";
import { gardenPassable } from "./gardenMap";
import { limitVelocityIntoWalls, pushOutOfWalls } from "./wallCollision";
import { makeInventoryItem, uid } from "./gameState";
import { TILE_SIZE } from "./constants";

// ── 型 ───────────────────────────────────────────────────────────────

/** ボットのペタル1枚(描画に必要な情報だけ。MobRenderer.PetalView と同じ形) */
export interface BotPetal {
x: number; y: number;
radius: number;
rarity: Rarity;
file: string;
rendererId?: number;
spawnAnim: number; // 0→1(出現の拡大)
damageFlash?: number; // 被弾フラッシュ(フェーズ2で使う)
}

export interface Bot {
id: string;
name: string;
x: number; y: number;
vx: number; vy: number;
knockbackVX: number; knockbackVY: number;
angle: number; // 向き(rad)
radius: number;
health: number; maxHealth: number;
level: number;
dead: boolean; // 倒されている間は true(描かれず、モブにも狙われない)
deadTimer: number; // 復活までの残り秒数
invincibleTimer: number; // 復活直後・被弾直後の無敵の残り秒数
damageFlash: number; // 被弾の演出(残り秒数)
spawnX: number; spawnY: number; // 復活する場所
moving: boolean;
/** 今フレームの入力。brain が毎フレーム決める */
input: InputState;
attackMult: number; // 攻撃で2.0まで広がり、防御で0.5まで縮む(プレイヤーと同じ)
ringAngle: number; // ペタルの軌道の角度
petals: BotPetal[];
brainName: string;
brain: BotBrain;
/** brain が、自由に使える記憶(目標、タイマーなど) */
memory: Record<string, number | string | boolean>;
}

/**
* ボットの頭(AI)。毎フレーム、think が呼ばれて、入力を返す。
*
* 使える情報:
* bot 自分(位置・向き・HP・ペタルなど)。bot.memory に、好きな値を保存してよい
* state.player プレイヤー(x, y, radius, health ...)
* state.mobs モブ(x, y, radius, rarity, health, maxHealth, dead, name ...)
* state.bots ほかのボット
* gardenPassable(tx, ty) 壁のマス判定(マスの大きさ = TILE_SIZE = 512)
* してはいけないこと: state や bot の値を、書き換えること(bot.memory は、書き換えてよい)
*/
export interface BotBrain {
think(bot: Bot, state: GameState, dt: number): InputState;
}

export type BotBrainFactory = () => BotBrain;

const NO_INPUT = (): InputState => ({ up: false, down: false, left: false, right: false, attack: false, defend: false });

// ── 頭の登録所 ───────────────────────────────────────────────────────
// 新しい頭は、ここに足す: botBrains.hunter = () => ({ think(bot, state, dt) { ... return input; } });
// 使うとき: /spawn bot 10 hunter
export const botBrains: Record<string, BotBrainFactory> = {};

// 例1: wander — うろうろ歩き、ときどき攻撃・防御の状態にする(ペタルの広がりを見るため)
botBrains.wander = () => ({
think(bot, _state, dt) {
const m = bot.memory;
m.t = ((m.t as number) ?? 0) - dt;
if (m.t <= 0) {
m.t = 1 + Math.random() * 2.5;
m.dir = Math.floor(Math.random() * 8); // 0〜7: 8方向
m.mode = Math.random() < 0.15 ? "attack" : Math.random() < 0.1 ? "defend" : "none";
if (Math.random() < 0.15) m.dir = -1; // たまに立ち止まる
}
const input = NO_INPUT();
const dir = m.dir as number;
if (dir >= 0) {
const a = (dir / 8) * Math.PI * 2;
const dx = Math.cos(a), dy = Math.sin(a);
// 進む先が壁なら、向きを変える
  const ahead = (d: number) => gardenPassable(Math.floor((bot.x + dx * d) / TILE_SIZE), Math.floor((bot.y + dy * d) / TILE_SIZE));
if (!ahead(400) || !ahead(900)) { m.t = 0; return input; }
input.right = dx > 0.3; input.left = dx < -0.3; input.down = dy > 0.3; input.up = dy < -0.3;
}
input.attack = m.mode === "attack";
input.defend = m.mode === "defend";
return input;
},
});

// 例2: hunt — いちばん近いモブへ向かい、近づいたら攻撃(フェーズ1では、ダメージは入らない。AI の動きの確認用)
botBrains.hunt = () => ({
think(bot, state, dt) {
const input = NO_INPUT();
let best: { x: number; y: number; d: number } | null = null;
  for (const mob of state.mobs) {
    if (mob.dead || mob.summonerId) continue; // ← 味方の召喚物は狙わないif (mob.dead) continue;
const d = Math.hypot(mob.x - bot.x, mob.y - bot.y);
if (d < 3000 && (!best || d < best.d)) best = { x: mob.x, y: mob.y, d };
}
if (!best) return botBrains.wander().think(bot, state, dt);
const dx = (best.x - bot.x) / best.d, dy = (best.y - bot.y) / best.d;
if (best.d > 500) { input.right = dx > 0.3; input.left = dx < -0.3; input.down = dy > 0.3; input.up = dy < -0.3; }
input.attack = best.d < 900;
return input;
},
});

// ── ボットの作成 ─────────────────────────────────────────────────────

const LOADOUT_NAMES = ["basic", "light", "rock", "leaf", "wing", "iris", "rose", "cactus", "bone", "stinger", "rice", "corn"];
const LOADOUT_RARITIES: Rarity[] = ["common", "common", "unusual", "unusual", "rare", "epic"];

function randomPetals(): BotPetal[] {
const n = 5 + Math.floor(Math.random() * 6); // 5〜10枚
const list: BotPetal[] = [];
for (let i = 0; i < n; i++) {
const name = LOADOUT_NAMES[Math.floor(Math.random() * LOADOUT_NAMES.length)];
const rarity = LOADOUT_RARITIES[Math.floor(Math.random() * LOADOUT_RARITIES.length)];
const item = makeInventoryItem(name, rarity, 1);
if (!item) continue;
list.push({ x: 0, y: 0, radius: item.radius, rarity: item.rarity ?? rarity, file: item.file, rendererId: item.rendererId, spawnAnim: 0 });
}
return list;
}

/** プレイヤーの近くの、通路の上に、ボットを n 体出す。出せた数を返す。 */
export function spawnBots(state: GameState, n: number, brainName = "wander"): number {
const factory = botBrains[brainName] ?? botBrains.wander;
const garden = state.selectedBiome === "garden";
let made = 0;
for (let i = 0; i < n; i++) {
let x = state.player.x, y = state.player.y, ok = false;
for (let t = 0; t < 40 && !ok; t++) {
const a = Math.random() * Math.PI * 2, d = 500 + Math.random() * 2500;
x = Math.max(PLAYER_RADIUS, Math.min(WORLD_W - PLAYER_RADIUS, state.player.x + Math.cos(a) * d));
y = Math.max(PLAYER_RADIUS, Math.min(WORLD_H - PLAYER_RADIUS, state.player.y + Math.sin(a) * d));
ok = !garden || (
gardenPassable(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE)) &&
gardenPassable(Math.floor((x + 150) / TILE_SIZE), Math.floor(y / TILE_SIZE)) &&
gardenPassable(Math.floor(x / TILE_SIZE), Math.floor((y + 150) / TILE_SIZE)) &&
gardenPassable(Math.floor((x - 150) / TILE_SIZE), Math.floor(y/ TILE_SIZE)) &&
gardenPassable(Math.floor(x / TILE_SIZE), Math.floor((y - 150) / TILE_SIZE))
);
}
if (!ok) continue;
const serial = state.bots.length + 1;
state.bots.push({
id: uid(), name: `Bot ${serial}`,
x, y, vx: 0, vy: 0, knockbackVX: 0, knockbackVY: 0,
angle: Math.random() * Math.PI * 2, radius: PLAYER_RADIUS,
health: 100, maxHealth: 100, level: 1 + Math.floor(Math.random() * 30),
dead: false, deadTimer: 0, invincibleTimer: 0, damageFlash: 0, spawnX: x, spawnY: y,
moving: false, input: NO_INPUT(), attackMult: 1, ringAngle: Math.random() * Math.PI * 2,
petals: randomPetals(), brainName: botBrains[brainName] ? brainName : "wander", brain: factory(), memory: {},
});
made++;
}
return made;
}

// ── 検索用の索引(毎フレーム、updateBots の最初に作り直す) ───────────────
// モブが「近くのボット」を探すため。update.ts から使う。
const BOT_GRID_CELL = 1024;
const botById = new Map<string, Bot>();
const botGrid = new Map<number, Bot[]>();
const gkey = (cx: number, cy: number) => (cx + 4096) * 8192 + (cy + 4096);

function rebuildBotIndex(bots: Bot[]) {
botById.clear();
botGrid.clear();
for (const b of bots) {
botById.set(b.id, b);
if (b.dead) continue;
const k = gkey(Math.floor(b.x / BOT_GRID_CELL), Math.floor(b.y / BOT_GRID_CELL));
const arr = botGrid.get(k);
if (arr) arr.push(b); else botGrid.set(k, [b]);
}
}

export function getBot(id: string): Bot | undefined { return botById.get(id); }

/** (x, y) から半径 r 以内にいる、生きているボットに、fn を呼ぶ */
export function forEachBotNear(x: number, y: number, r: number, fn: (b: Bot) => void) {
const x0 = Math.floor((x - r) / BOT_GRID_CELL), x1 = Math.floor((x + r) / BOT_GRID_CELL);
const y0 = Math.floor((y - r) / BOT_GRID_CELL), y1 = Math.floor((y + r) / BOT_GRID_CELL);
for (let cy = y0; cy <= y1; cy++) {
for (let cx = x0; cx <= x1; cx++) {
const arr = botGrid.get(gkey(cx, cy));
if (arr) for (const b of arr) fn(b);
}
}
}

/** (x, y) から半径 r 以内で、いちばん近い、生きているボット(いなければ null) */
export function nearestBotInRange(x: number, y: number, r: number): Bot | null {
let best: Bot | null = null, bestD2 = r * r;
forEachBotNear(x, y, r, (b) => {
const dx = b.x - x, dy = b.y - y, d2 = dx * dx + dy * dy;
if (d2 <= bestD2) { bestD2 = d2; best = b; }
});
return best;
}

const BOT_RESPAWN_SEC = 3;
const BOT_REVIVE_INVINCIBLE_SEC = 3;

/** ボットにダメージ。HP が 0 になったら、倒れる(BOT_RESPAWN_SEC 秒後に、spawn 位置で復活) */
export function damageBot(b: Bot, amount: number) {
if (b.dead) return;
b.health -= amount;
if (b.health <= 0) {
b.health = 0; b.dead = true; b.deadTimer = BOT_RESPAWN_SEC;
b.vx = b.vy = b.knockbackVX = b.knockbackVY = 0;
}
}

// ── 毎フレームの更新 ─────────────────────────────────────────────────
const ACCEL_TAU = 0.15; // update.ts の PLAYER_ACCEL_TAU と同じ
const ATTACK_EXPAND_SPEED = 10; // update.ts と同じ
const BOT_WALL_SMOOTH = 30; // プレイヤーと同じ、壁の判定のならし幅

export function updateBots(state: GameState, dt: number) {
rebuildBotIndex(state.bots);
if (state.bots.length === 0) return;
const garden = state.selectedBiome === "garden";
const kFriction = Math.pow(0.05, dt); // update.ts の KNOCKBACK_FRICTION_K と同じ(フレームレートに依存しない減衰)
for (const b of state.bots) {
// 倒されている間は、復活を待つだけ
if (b.dead) {
b.deadTimer -= dt;
if (b.deadTimer <= 0) {
b.dead = false; b.health = b.maxHealth; b.invincibleTimer = BOT_REVIVE_INVINCIBLE_SEC;
b.x = b.spawnX; b.y = b.spawnY; b.vx = b.vy = 0;
for (const p of b.petals) p.spawnAnim = 0;
}
continue;
}
if (b.invincibleTimer > 0) b.invincibleTimer -= dt;
if (b.damageFlash > 0) b.damageFlash -= dt;
b.knockbackVX *= kFriction; b.knockbackVY *= kFriction;

// 頭が、入力を決める
let input: InputState;
try { input = b.brain.think(b, state, dt); } catch (e) { console.error("[bot brain]", b.brainName, e); input = NO_INPUT(); }
b.input = input;

// 移動(プレイヤーと同じ式)
let dx = 0, dy = 0;
if (input.left) dx -= 1;
if (input.right) dx += 1;
if (input.up) dy -= 1;
if (input.down) dy += 1;
const len = Math.hypot(dx, dy);
if (len > 0) { dx /= len; dy /= len; b.angle = Math.atan2(dy, dx); }
const speed = PLAYER_SPEED * (state.speedMult ?? 1);
const alpha = 1 - Math.exp(-dt / ACCEL_TAU);
b.vx += (dx * speed - b.vx) * alpha;
b.vy += (dy * speed - b.vy) * alpha;
if (garden) limitVelocityIntoWalls(b, b.radius, BOT_WALL_SMOOTH, dt);
b.x = Math.max(b.radius, Math.min(WORLD_W - b.radius, b.x + (b.vx + b.knockbackVX) * dt));
b.y = Math.max(b.radius, Math.min(WORLD_H - b.radius, b.y + (b.vy + b.knockbackVY) * dt));
if (garden) for (let i = 0; i < 2; i++) pushOutOfWalls(b, b.radius, 0.6, BOT_WALL_SMOOTH);
b.moving = len > 0;

// ペタルの軌道(攻撃で広がり、防御で縮む。プレイヤーと同じ速さ・半径)
const target = input.attack ? 2.0 : input.defend ? 0.5 : 1.0;
b.attackMult += (target - b.attackMult) * ATTACK_EXPAND_SPEED * dt;
b.attackMult = Math.max(0.5, Math.min(2.0, b.attackMult));
b.ringAngle += PETAL_ORBIT_SPEED * dt;
const n = b.petals.length;
const R = PETAL_ORBIT_RADIUS * b.attackMult;
for (let i = 0; i < n; i++) {
const p = b.petals[i];
const a = b.ringAngle + (i / n) * Math.PI * 2;
p.x = b.x + Math.cos(a) * R;
p.y = b.y + Math.sin(a) * R;
if (p.spawnAnim < 1) p.spawnAnim = Math.min(1, p.spawnAnim + dt * 3);
if (p.damageFlash && p.damageFlash > 0) p.damageFlash = Math.max(0, p.damageFlash - dt);
}
}
}
