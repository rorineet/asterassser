import { botBrains } from "./bots";
import type { Bot, BotBrain } from "./bots";
import type { GameState, InputState } from "./types";
import { gardenPassable } from "./gardenMap";

// ────────────────────────────────────────────────────────────
// 1. hunter (ハンター)
// 近くのモブを探し、安全距離(600〜800)を保ちつつ攻撃する。
// HPが30%以下なら逃走する。
// ────────────────────────────────────────────────────────────
botBrains.hunter = (): BotBrain => {
// 戻り値用オブジェクトを使い回す(GC対策)
const input: InputState = { up: false, down: false, left: false, right: false, attack: false, defend: false };

return {
think(bot: Bot, state: GameState, dt: number): InputState {
input.up = input.down = input.left = input.right = input.attack = input.defend = false;
const m = bot.memory;

// 0.3〜0.5秒ごとにターゲットを再探索
m.scanTimer = ((m.scanTimer as number) ?? 0) - dt;
if (m.scanTimer <= 0) {
m.scanTimer = 0.3 + Math.random() * 0.2;

let bestD2 = 3000 * 3000; // 探索半径3000
let tx = bot.x, ty = bot.y;
let found = false;

// HPが30%以下なら探索せず逃走モードへ
const isLowHp = bot.health < bot.maxHealth * 0.3;
m.flee = isLowHp;

if (!isLowHp) {
for (let i = 0; i < state.mobs.length; i++) {
const mob = state.mobs[i];
if (mob.dead) continue;
const dx = mob.x - bot.x;
const dy = mob.y - bot.y;
const d2 = dx * dx + dy * dy;
if (d2 < bestD2) {
bestD2 = d2;
tx = mob.x;
ty = mob.y;
found = true;
}
}
}
if (found || isLowHp) {
m.targetX = tx;
m.targetY = ty;
} else {
 delete m.targetX;
  delete m.targetY;
}
}

  const tx = "targetX" in m ? (m.targetX as number):undefined
  const ty = "targetY" in m ? (m.targetY as number):undefined
if (tx === undefined || ty === undefined) return input;

const dx = tx - bot.x;
const dy = ty - bot.y;
const dist = Math.sqrt(dx * dx + dy * dy);
if (dist < 1) return input;

let nx = dx / dist;
let ny = dy / dist;

if (m.flee) {
// 逃走: ターゲットと反対方向へ
nx = -nx;
ny = -ny;
} else {
// 戦闘: 距離500〜800を維持する
if (dist > 800) {
// 近づく
} else if (dist < 500) {
// 離れる
nx = -nx;
ny = -ny;
} else {
// 円を描くように横移動
nx = -ny;
ny = dx / dist;
}
// 距離900以内なら攻撃
if (dist < 900) input.attack = true;
}

// 壁の先読み (400, 800先)
const ahead1 = gardenPassable(Math.floor((bot.x + nx * 400) / 512), Math.floor((bot.y + ny * 400) / 512));
const ahead2 = gardenPassable(Math.floor((bot.x + nx * 800) / 512), Math.floor((bot.y + ny * 800) / 512));

if (!ahead1 || !ahead2) {
// 壁なら後退してやり過ごす
input.right = -nx > 0.3; input.left = -nx < -0.3;
input.down = -ny > 0.3; input.up = -ny < -0.3;
return input;
}

input.right = nx > 0.3; input.left = nx < -0.3;
input.down = ny > 0.3; input.up = ny < -0.3;
return input;
}
};
};

// ────────────────────────────────────────────────────────────
// 2. explorer (探索者)
// ランダムな方向へ2〜5秒歩き、たまに立ち止まる。
// ────────────────────────────────────────────────────────────
botBrains.explorer = (): BotBrain => {
const input: InputState = { up: false, down: false, left: false, right: false, attack: false, defend: false };

return {
think(bot: Bot, _state: GameState, dt: number): InputState {
input.up = input.down = input.left = input.right = input.attack = input.defend = false;
const m = bot.memory;

// 立ち止まり中
m.pauseTimer = ((m.pauseTimer as number) ?? 0) - dt;
if (m.pauseTimer > 0) return input;

// 方向転換のタイミング
m.dirTimer = ((m.dirTimer as number) ?? 0) - dt;
if (m.dirTimer <= 0) {
m.dirTimer = 2 + Math.random() * 3;
m.dirAngle = Math.random() * Math.PI * 2;

// 15%の確率で1〜3秒立ち止まる
if (Math.random() < 0.15) {
m.pauseTimer = 1 + Math.random() * 2;
return input;
}
}

const a = m.dirAngle as number;
let nx = Math.cos(a);
let ny = Math.sin(a);

// 壁の先読み
const ahead1 = gardenPassable(Math.floor((bot.x + nx * 400) / 512), Math.floor((bot.y + ny * 400) / 512));
const ahead2 = gardenPassable(Math.floor((bot.x + nx * 800) / 512), Math.floor((bot.y + ny * 800) / 512));

if (!ahead1 || !ahead2) {
// 壁に当たったらランダムに方向転換
m.dirTimer = 0;
const ra = Math.random() * Math.PI * 2;
nx = Math.cos(ra);
ny = Math.sin(ra);
}

input.right = nx > 0.3; input.left = nx < -0.3;
input.down = ny > 0.3; input.up = ny < -0.3;
return input;
}
};
};

// ────────────────────────────────────────────────────────────
// 3. follower (フォロワー)
// プレイヤーの周围(距離1500)をうろつく。
// ────────────────────────────────────────────────────────────
botBrains.follower = (): BotBrain => {
const input: InputState = { up: false, down: false, left: false, right: false, attack: false, defend: false };

return {
think(bot: Bot, state: GameState, _dt: number): InputState {
input.up = input.down = input.left = input.right = input.attack = input.defend = false;
const m = bot.memory;

if (m.offsetAngle === undefined) m.offsetAngle = Math.random() * Math.PI * 2;
const p = state.player;
if (p.dead) return input;

// プレイヤーの周り、距離1500の点を目標にする
const oa = m.offsetAngle as number;
const tx = p.x + Math.cos(oa) * 1500;
const ty = p.y + Math.sin(oa) * 1500;

const dx = tx - bot.x;
const dy = ty - bot.y;
const dist = Math.sqrt(dx * dx + dy * dy);

if (dist < 200) return input; // 十分近い

const nx = dx / dist;
const ny = dy / dist;

// 壁の先読み
const ahead1 = gardenPassable(Math.floor((bot.x + nx * 400) / 512), Math.floor((bot.y + ny * 400) / 512));
if (!ahead1) {
// 壁ならプレイヤーの方へ直接寄る
const pdx = p.x - bot.x;
const pdy = p.y - bot.y;
if (pdx * pdx + pdy * pdy > 10000) {
input.right = pdx > 0.3; input.left = pdx < -0.3;
input.down = pdy > 0.3; input.up = pdy < -0.3;
}
return input;
}

input.right = nx > 0.3; input.left = nx < -0.3;
input.down = ny > 0.3; input.up = ny < -0.3;
return input;
}
};
};

// ────────────────────────────────────────────────────────────
// 4. mixed (ミックス)
// 10〜20秒ごとに、上記3つのAIをランダムに切り替える。
// ────────────────────────────────────────────────────────────
botBrains.mixed = (): BotBrain => {
const input: InputState = { up: false, down: false, left: false, right: false, attack: false, defend: false };

// サブブレインのインスタンスを生成して保持
const subBrains = {
hunter: botBrains.hunter(),
explorer: botBrains.explorer(),
follower: botBrains.follower(),
};
const names: (keyof typeof subBrains)[] = ["hunter", "explorer", "follower"];

return {
think(bot: Bot, state: GameState, dt: number): InputState {
const m = bot.memory;
m.switchTimer = ((m.switchTimer as number) ?? 0) - dt;

if (m.switchTimer <= 0 || m.currentBrain === undefined) {
m.switchTimer = 10 + Math.random() * 15;
m.currentBrain = names[Math.floor(Math.random() * names.length)];
}

const brainName = m.currentBrain as keyof typeof subBrains;
const sub = subBrains[brainName];

if (sub) {
const res = sub.think(bot, state, dt);
// 結果をコピー(使い回しのinputに上書き)
input.up = res.up; input.down = res.down;
input.left = res.left; input.right = res.right;
input.attack = res.attack; input.defend = res.defend;
}
return input;
}
};
};