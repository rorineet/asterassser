import type { GameState, ActivePetal, Mob, InputState, UpdateStats, DoTEffect } from "./types";
import { PLAYER_SPEED, WORLD_W, WORLD_H, TILE_SIZE, PETAL_ORBIT_RADIUS, PETAL_ORBIT_SPEED, PETAL_RETRACT_TIME, WALL_COLLISION_RADIUS_RATIO, PLAYER_COLLECT_RADIUS_MULT, RARITY_COLOR, MOB_DEFS, RARITY_SIZE_MULT, RARITY_HP_MULT,PLAYER_RADIUS} from "./constants";
import { uid, calcMass, rollMobDrops, makeGroundPetal, spawnMob } from "./gameState";
import type { Rarity, } from "./constants"
import { gardenPassable } from "./gardenMap";
import { DAMAGE_TEXT } from "./constants";
import { bubbleBoost } from "./petalGeometry";
import type { DamageTextCategory } from "./types";
import { DEATH_FX } from "./constants";
import { pushOutOfWalls, limitVelocityIntoWalls, wallDebug } from "./wallCollision";
import { wallShapeStatus } from "./wallShape";
import { updateBots, getBot, forEachBotNear, nearestBotInRange, damageBot } from "./bots";
import {PETAL_SPIN_DEG} from "./petalSize"
import { computePassives, BASIL_PCT } from "./passives";



const KNOCKBACK_IMPULSE_SCALE = 3.0; // knockbackDist(距離の目安値)を初速に変換する係数
const KNOCKBACK_FRICTION_K = 0.05; // 1秒あたりに残る速度の割合(小さいほどキビキビ止まる)
const MAX_PARTICLES = 700;
const MAX_FLOAT_TEXTS = 300;

const LARGE_MOB_RADIUS_THRESHOLD = 400; // これ以上の半径を「大型」として集計(仮の閾値、調整可)


const PLAYER_BODY_DAMAGE_BASE = 0; // cutter なしの、花のボディダメージ(本家の値が分かれば、ここを変える)
const BODY_HIT_INTERVAL = 0.2;     // 同じモブへの、ボディダメージの間隔(秒)。ペタルと同じ
const bodyHitAt = new WeakMap<Mob, number>(); // モブごとの、次にボディダメージを与えられる時刻
const EYE_FOLLOW_RATE = 15; // 瞳が、入力の向きへ動く速さ(大きいほど、すぐ向く)
const ATTRACT_RANGE_GAIN = 0.35;    // 軌道の速さの倍率が1上がるごとに、吸い付く距離が +35% 伸びる
const ATTRACT_OFFSET_GAIN = 0.25;   // 同じく、吸い付いて寄る量が +25% 伸びる
const ATTRACT_RANGE_MAX_MULT = 7;   // 吸い付く距離の倍率の上限

const CLAW_HP_RATIO = 0.8; // claw の extraDamage が発動する、敵のHPの割合

// 召喚物の一覧。1フレームに1回だけ作り、各処理で使い回す(毎回、全モブを走査しない)
const frameSummons: Mob[] = [];
const frameSummonById = new Map<string, Mob>();
function refreshSummons(state: GameState) {
  frameSummons.length = 0;
  frameSummonById.clear();
  for (const m of state.mobs) {
    if (m.summonerId && !m.dead) { frameSummons.push(m); frameSummonById.set(m.id, m); }
  }
}
export function getSummon(id: string): Mob | undefined { return frameSummonById.get(id); }
// 召喚物ごとの、攻撃目標(id で全モブから探さないため)
const summonTarget = new WeakMap<Mob, Mob>();
function clamp(v: number, a: number, b: number) { return Math.max(a, Math.min(b, v)); }
function dist2(ax: number, ay: number, bx: number, by: number) {
const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy;
}
function dist(ax: number, ay: number, bx: number, by: number) {
return Math.sqrt(dist2(ax, ay, bx, by));
}




export const PLAYER_HITBOX_SCALE = 0.75;
export const MOB_HITBOX_SCALE = 0.55;
export function mobHitR(m: { radius: number; hitScale?: number }): number {
  return m.radius * (m.hitScale ?? MOB_HITBOX_SCALE);
}

// ↓ この下に貼り付け
// 新規追加
// 全モブ中、最大のヒットボックス半径(omegaレアリティ基準)を起動時に1回だけ計算しておく。
const MAX_MOB_HITBOX_RADIUS = Math.max(
...Object.values(MOB_DEFS).map(d => d.baseRadius)
) * (RARITY_SIZE_MULT.omega / RARITY_SIZE_MULT.common) * MOB_HITBOX_SCALE;




// 新規追加
// ── Mob targeting / wandering helpers ───────────────────────────────────────
const TARGET_LOCK_DURATION = 7; // 秒、targetLockingのロック時間
const TURN_SPEED = 3.0; // rad/s、facingRotation.turnSpeed
const WANDER_MOVE_DURATION = 1.7; // 秒、moveCycleの移動時間

const SWAY_MOBS = new Set(["hornet", "wasp", "bee", "mecha wasp", "hel wasp", "mantis"]);

function wanderPatternOf(name: string): "sway" | "cycle" {
return SWAY_MOBS.has(name) ? "sway" : "cycle";
}
function wanderCycleOf(name: string): number {
return (name.includes("ant") || name.includes("termite")) ? 5 : 4; // Ant型=7→5秒 / 標準型=4秒
}

function normalizeAngle(a: number): number {
while (a > Math.PI) a -= Math.PI * 2;
while (a < -Math.PI) a += Math.PI * 2;
return a;
}
function turnToward(mob: Mob, targetAngle: number, dt: number) {
const diff = normalizeAngle(targetAngle - mob.angle);
const maxTurn = TURN_SPEED * dt;
if (Math.abs(diff) <= maxTurn) mob.angle = targetAngle;
else mob.angle += Math.sign(diff) * maxTurn;
}

// Gardenのみ壁データがあるので、それ以外のバイオームは常に視線が通る扱い
function hasLineOfSight(state: GameState, fromX: number, fromY: number, toX: number, toY: number): boolean {
if (state.selectedBiome !== "garden") return true;
const d = dist(fromX, fromY, toX, toY);
if (d < 1) return true;
const steps = Math.ceil(d / (TILE_SIZE * 0.5));
for (let i = 1; i < steps; i++) {
const t = i / steps;
const tx = Math.floor((fromX + (toX - fromX) * t) / TILE_SIZE);
const ty = Math.floor((fromY + (toY - fromY) * t) / TILE_SIZE);
if (!gardenPassable(tx, ty)) return false;
}
return true;
}

// 徘徊(ターゲット無し時)の移動
function updateIdleWander(mob: Mob, state: GameState, dt: number) {
if (wanderPatternOf(mob.name) === "sway") {
if (state.time >= mob.nextBehaviorAt) {
mob.wanderAngle = Math.random() * Math.PI * 2;
mob.nextBehaviorAt = state.time + 5; // 揺れ型: 5秒毎に方向転換
}
// 常時cos波で蛇行させつつ、ベース方向へ滑らかに旋回(turnToward自体が"数百ms分の滑らかさ"を兼ねる)
const sway = Math.cos(state.time * 3 + mob.nextBehaviorAt) * 0.6;
turnToward(mob, mob.wanderAngle + sway, dt);
mob.vx = Math.cos(mob.angle) * mob.speed * 0.5;
mob.vy = Math.sin(mob.angle) * mob.speed * 0.5;
return;
}

// Ant型 / 標準型共通(周期だけ違う): 方向転換→1.7秒移動(加速→減速)→残り時間静止
const cycle = wanderCycleOf(mob.name);
if (state.time >= mob.nextBehaviorAt) {
mob.wanderAngle = Math.random() * Math.PI * 2;
mob.behaviorPhase = "moving";
mob.nextBehaviorAt = state.time + cycle;
}
const elapsed = state.time - (mob.nextBehaviorAt - cycle);
if (elapsed < WANDER_MOVE_DURATION) {
mob.behaviorPhase = "moving";
const speedFactor = Math.sin((Math.PI * elapsed) / WANDER_MOVE_DURATION); // 加速→減速
turnToward(mob, mob.wanderAngle, dt);
mob.vx = Math.cos(mob.angle) * mob.speed * speedFactor;
mob.vy = Math.sin(mob.angle) * mob.speed * speedFactor;
} else {
mob.behaviorPhase = "still";
mob.vx = 0;
mob.vy = 0;
}
}
const DAMAGE_VARIANCE = 0.05; // 毎ヒットの、ダメージの変動幅(±5%)
const FIXED_DAMAGE_TYPES = new Set(["glass", "lightning", "poison"]); // 変動しないダメージの種類

// ── モブの armor ──────────────────────────────────────────────
// 基本 armor(レアリティ別)。Super 以上は伸びない(ultra と同じ)。omega は Super と同じ扱い 仮
const MOB_ARMOR_BASE: Record<Rarity, number> = {
  common: 1, unusual: 2, rare: 7, epic: 22, legendary: 65, mythic: 194, ultra: 583, super: 583, omega: 583, unique: 583,
};
// 追加 armor(Common の値)。レアリティごとに、HPと同じく3倍ずつ増える
const MOB_ARMOR_EXTRA: Record<string, number> = { "leafbug": 10,"shell":10, "golden leafbug": 10, "bubble": 5 };
const BUR_DEBUFF_TIME = 3; // bur の armor 低下の秒数(notes)

function mobArmorNow(state: GameState, mob: Mob): number {
  const base = MOB_ARMOR_BASE[mob.rarity] + (MOB_ARMOR_EXTRA[mob.name] ?? 0) * RARITY_HP_MULT[mob.rarity];
  const deb = state.time < (mob.armorDebuffUntil ?? 0) ? (mob.armorDebuff ?? 0) : 0;
  return base - deb; // マイナスになることもある
}

// 物理ダメージ1回ごとに、armor を引く。0以下なら無効。armor がマイナスなら、ダメージが増える
function applyMobArmor(state: GameState, mob: Mob, dmg: number): number {
  return Math.max(0, dmg - mobArmorNow(state, mob));
}


// ── root: 花の armor(スタック式) ───────────────────────────────
const ROOT_INTERVAL = 2;    // スタックが1つ増える間隔(秒)(wiki)
const ROOT_MAX_STACKS = 10; // スタックの上限(wiki)

// 出ている root の flowerArmor の合計(1スタックあたり)。最初のリロード中は、数えない
function rootArmorPerStack(state: GameState): number {
  let a = 0;
  for (const pt of state.player.petals) {
    if (pt.name !== "root") continue;
    if (!pt.active && !pt.everSpawned) continue;
    a += Number(pt.specialStats?.flowerArmor ?? 0);
  }
  return a;
}

function updateRoot(state: GameState, dt: number) {
  if (state.player.dead || rootArmorPerStack(state) <= 0) { state.rootStacks = 0; state.rootTimer = 0; return; }
  if ((state.rootStacks ?? 0) >= ROOT_MAX_STACKS) { state.rootTimer = 0; return; }
  state.rootTimer = (state.rootTimer ?? 0) + dt;
  if (state.rootTimer >= ROOT_INTERVAL) { state.rootTimer -= ROOT_INTERVAL; state.rootStacks = (state.rootStacks ?? 0) + 1; }
}

// 被弾1回につき、スタックを1つ消費する。armor は、mob.damage に対する割合に換算して引く
function applyRootArmor(state: GameState, mob: Mob, dmg: number): number {
  const stacks = state.rootStacks ?? 0;
  if (stacks <= 0) return dmg;
  const armor = rootArmorPerStack(state) * stacks;
  state.rootStacks = stacks - 1;
  return mob.damage > 0 ? dmg * Math.max(0, 1 - armor / mob.damage) : dmg;
}
// ── lightning ─────────────────────────────────────────────────
const LIGHTNING_RANGE = 900;       // 跳ね先を探す距離(モブの縁と縁の間) 仮
// 跳ね回数は、notes(Unusual 3 〜 Unique 10)。omega は仮
const LIGHTNING_BOUNCES: Partial<Record<Rarity, number>> = {
  unusual: 3, rare: 4, epic: 5, legendary: 6, mythic: 7, ultra: 8, super: 9, omega: 10, unique: 20,
};
const LIGHTNING_FX_LIFE = 0.22;    // 線が残る秒数(renderer.ts と同じ値)
const LIGHTNING_FX_STAGGER = 0.03; // 連鎖が1段進むごとの、出るまでの遅れ(秒)

function addLightningBolt(state: GameState, x1: number, y1: number, x2: number, y2: number, depth: number) {
  (state.lightningFx ??= []).push(x1, y1, x2, y2, -depth * LIGHTNING_FX_STAGGER);
}

// 当たったモブ(first)から、近い順に連鎖する。1回の電撃で、1モブ1回まで。first は、跳ね回数に数えない
// opts: 電撃の出る場所(省略するとペタルの位置)と、跳ね回数(省略するとレアリティの表)
function lightningStrike(
  state: GameState, first: Mob, petal: ActivePetal, q: PetalQueryData,
  opts?: { fromX?: number; fromY?: number; bounces?: number },
) {
  const dmg = Number(petal.specialStats?.lightningDamage ?? 0); // armor 貫通・変動なし
  let left = opts?.bounces ?? LIGHTNING_BOUNCES[petal.rarity] ?? 0;
  const hit = new Set<string>([first.id]);
  const zap = (m: Mob) => {
    m.health -= dmg;
    m.damageFlash = 0.12;
    if (dmg > 0) addDamageText(state, "lightning", dmg, m.x, m.y, m.id);
    if (m.health <= 0 && !m.dead) killMob(state, m);
  };
  addLightningBolt(state, opts?.fromX ?? petal.x, opts?.fromY ?? petal.y, first.x, first.y, 0);
  zap(first);
  let frontier: Mob[] = [first];
  let depth = 0;
  while (left > 0 && frontier.length > 0) {
    depth++;
    const next: Mob[] = [];
    for (const src of frontier) {
      if (left <= 0) break;
      const srcR = mobHitR(src);
      const cand: { m: Mob; d: number }[] = [];
      const scan = (m: Mob) => {
        if (m.dead || m.summonerId || hit.has(m.id)) return;
        const gap = dist(src.x, src.y, m.x, m.y) - srcR - mobHitR(m); // 縁と縁の間
        if (gap <= LIGHTNING_RANGE) cand.push({ m, d: gap });
      };
      forEachNear(q.grid, src.x, src.y, LIGHTNING_RANGE + srcR + MAX_NORMAL_HITBOX_RADIUS, scan);
      for (const m of q.largeMobs) scan(m);
      cand.sort((a, b) => a.d - b.d); // 近いやつから
      for (const c of cand) {
        if (left <= 0) break;
        hit.add(c.m.id);
        left--;
        addLightningBolt(state, src.x, src.y, c.m.x, c.m.y, depth);
        zap(c.m);
        next.push(c.m);
      }
    }
    frontier = next;
  }
}

// ── battery ───────────────────────────────────────────────────
const BATTERY_CHARGES = 3; // 1回のリロードで放てる電撃の数(notes。全レアリティ共通)
const BATTERY_BOUNCES = 3; // 1回の電撃の、他のモブへの連鎖の最大数(全レアリティ共通)

// 花の体がモブに触れたとき: 準備のできている battery が、1つずつ電撃を放つ(1ヒット=1電撃)
function triggerBatteries(state: GameState, mob: Mob) {
  const p = state.player;
  let q: PetalQueryData | null = null;
  for (const pt of p.petals) {
    if (pt.name !== "battery" || !pt.active) continue;
    if (state.time < (pt.batteryReadyAt ?? 0)) continue;
    q ??= buildPetalQueryData(state.mobs);
    lightningStrike(state, mob, pt, q, { fromX: p.x, fromY: p.y, bounces: BATTERY_BOUNCES });
    pt.batteryCharges = (pt.batteryCharges ?? BATTERY_CHARGES) - 1;
    pt.batteryReadyAt = state.time + pt.reload / BATTERY_CHARGES; // 次の電撃までの間隔(リロードの1/3)
    if (pt.batteryCharges <= 0) {
      // 3回放ったら壊れて、リロードに入る
      spawnPetalFx(state, pt);
      pt.active = false;
      pt.currentHealth = 0;
      pt.retractTimer = pt.reload > 0 ? pt.reload : PETAL_RETRACT_TIME;
      pt.batteryCharges = undefined;
      pt.batteryReadyAt = 0;
    }
  }
}

function applyDamageVariance(base: number, type?: string): number {
  if (type && FIXED_DAMAGE_TYPES.has(type)) return base;
  return base * (1 + (Math.random() * 2 - 1) * DAMAGE_VARIANCE);
}

// ── FX ────────────────────────────────────────────────────────────────────────
function addDamageText(
state: GameState,
category: DamageTextCategory,
amount: number,
x: number, y: number,
mobId?: string, // 省略時はプレイヤー発生(回復)として扱う
) {
const ownerKey = mobId ?? "player";
const existing = state.floatingTexts.find(ft =>
ft.category === category &&
(ft.mobId ?? "player") === ownerKey &&
state.time - ft.createdAt < DAMAGE_TEXT.ACCUMULATE_WINDOW,
);
if (existing) {
existing.value += amount;
existing.text = `${Math.round(existing.value)}`;
return;
}
state.floatingTexts.push({
id: uid(), x, y,
value: amount,
text: `${Math.round(amount)}`,
category,
color: DAMAGE_TEXT.COLORS[category],
createdAt: state.time,
mobId,
driftX: (Math.random() * 2 - 1) * DAMAGE_TEXT.MAX_DRIFT_X,
});
if (state.floatingTexts.length > MAX_FLOAT_TEXTS) {
state.floatingTexts.splice(0, state.floatingTexts.length - MAX_FLOAT_TEXTS); // 古いものから消す
}
}


function burst(state: GameState, x: number, y: number, color: string, n: number, sizeMult = 1) {
for (let i = 0; i < n; i++) {
const a = Math.random() * Math.PI * 2;
const sp = 40 + Math.random() * 100;
state.particles.push({
id: uid(), x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
radius: (2 + Math.random() * 4) * sizeMult, color, life: 0.5 + Math.random() * 0.4, maxLife: 0.9,

});
}
if (state.particles.length > MAX_PARTICLES) {
state.particles.splice(0, state.particles.length - MAX_PARTICLES);
}
}


// 16進カラー("#33FF33"等)を、任意の透明度つきrgba文字列に変換する
function hexToRgba(hex: string, alpha: number): string {
const h = hex.replace("#", "");
const r = parseInt(h.substring(0, 2), 16);
const g = parseInt(h.substring(2, 4), 16);
const b = parseInt(h.substring(4, 6), 16);
return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ── Multi-hit API ─────────────────────────────────────────────────────────────
export function canPetalHit(petal: ActivePetal, enemyId: string): boolean {
if (petal.hitCount <= 1) return !petal.hitEnemyIds.has(enemyId);
if (petal.hitCooldowns.has(enemyId)) return false;
return (petal.hitCounts.get(enemyId) ?? petal.hitCount) > 0;
}

export function recordPetalHit(petal: ActivePetal, enemyId: string): boolean {
if (petal.hitCount <= 1) {
petal.hitEnemyIds.add(enemyId);
return true;
}
petal.hitCooldowns.set(enemyId, petal.hitInterval);
const remaining = (petal.hitCounts.get(enemyId) ?? petal.hitCount) - 1;
petal.hitCounts.set(enemyId, remaining);
return false;
}

// ── Attack / Defend orbit ─────────────────────────────────────────────────────
// Space/click: expand to 2× (attack)
// Shift: shrink to 0.5× (defend)
// Default: 1×
const ORBIT_SPRING_K = 170;       // 軌道の広がりの速さ(大きいほど速い)
const ORBIT_DAMPING_RATIO = 0.75; // 1.0 で行き過ぎなし。小さいほど、少し行き過ぎてから落ち着く
const ORBIT_KICK = 10;            // 押した・離した瞬間の、目標へ向かう初速(距離の何倍/秒か)。大きいほど、連打でも広がる 仮

function updateAttackOrbit(state: GameState, input: InputState, dt: number) {
  let target: number;
  if (input.attack) target = 2.0 * (1 + (state.thirdEyeRange ?? 0) / 100);
  else if (input.defend) target = 0.5;
  else target = 1.0;
  const h = Math.min(dt, 0.05);
  const c = 2 * ORBIT_DAMPING_RATIO * Math.sqrt(ORBIT_SPRING_K);
  let v = state.attackOrbitVel ?? 0;
  const d = target - state.attackOrbitMult;
  // 目標が変わった瞬間: 目標へ向かう初速を与える(いまの速さが、それより遅い・逆向きなら、置き換える)
  if (state.attackOrbitPrevTarget !== undefined && state.attackOrbitPrevTarget !== target) {
    const kick = d * ORBIT_KICK;
    if (v * Math.sign(d) < Math.abs(kick)) v = kick;
  }
  state.attackOrbitPrevTarget = target;
  v += (ORBIT_SPRING_K * d - c * v) * h;
  state.attackOrbitMult += v * h;
  state.attackOrbitMult = Math.max(0.35, Math.min(Math.max(2.4, target * 1.25), state.attackOrbitMult));
  state.attackOrbitVel = v;
}


// ── Player movement ───────────────────────────────────────────────────────────
// Smooth acceleration: velocity lerps toward target in ~0.15 s time-constant
// (reaches ~95% of max speed in about 0.45 s — subtle, purely visual feel)
const PLAYER_MOVE_ACCEL = 14; // 動き出しの速さ(大きいほど、すぐ最高速)
const PLAYER_MOVE_DECEL = 18; // (旧方式の定数。いまは使わない)
const PLAYER_MOVE_SMOOTH_W = 11; // 加減速のなめらかさ(大きいほど、きびきび。小さいほど、ゆったり) 仮

function updatePlayer(state: GameState, input: InputState, dt: number) {
wallDebug.playerPush = 0; wallDebug.clip = 0;
const p = state.player;
let dx = 0, dy = 0;
if (input.left) dx -= 1;
if (input.right) dx += 1;
if (input.up) dy -= 1;
if (input.down) dy += 1;
  let len = Math.sqrt(dx * dx + dy * dy);
  if (len > 0) { dx /= len; dy /= len; p.angle = Math.atan2(dy, dx); }
  // スティック: 倒した量で、速さが変わる(キーのときは、常に1)
  let power = 1;
  const mx = input.moveX ?? 0, my = input.moveY ?? 0, mlen = Math.hypot(mx, my);
  if (mlen > 0.001) {
    dx = mx / mlen; dy = my / mlen; len = 1;
    power = Math.min(1, mlen);
    p.angle = Math.atan2(dy, dx);
  }

    const speed = PLAYER_SPEED * (state.speedMult ?? 1) * (state.passives?.moveSpeedMult ?? 1);
  const targetVx = dx * speed * power;
  const targetVy = dy * speed * power;

// Exponential lerp for smooth acceleration and deceleration
  // 2次追従(臨界減衰): 加速度が、0からなめらかに立ち上がって、最高速で、なめらかに収まる
  const sdt = Math.min(dt, 0.05), w = PLAYER_MOVE_SMOOTH_W;
  p.moveAccX = (p.moveAccX ?? 0) + (w * w * (targetVx - p.vx) - 2 * w * (p.moveAccX ?? 0)) * sdt;
  p.moveAccY = (p.moveAccY ?? 0) + (w * w * (targetVy - p.vy) - 2 * w * (p.moveAccY ?? 0)) * sdt;
  p.vx += p.moveAccX * sdt; p.vy += p.moveAccY * sdt;
  // 壁に止められても続く、進もうとしている速度(加減速は、プレイヤーの速度と同じ)
  const ivx = p.intentVx ?? 0, ivy = p.intentVy ?? 0;
  p.intentAccX = (p.intentAccX ?? 0) + (w * w * (targetVx - ivx) - 2 * w * (p.intentAccX ?? 0)) * sdt;
  p.intentAccY = (p.intentAccY ?? 0) + (w * w * (targetVy - ivy) - 2 * w * (p.intentAccY ?? 0)) * sdt;
  p.intentVx = ivx + p.intentAccX * sdt; p.intentVy = ivy + p.intentAccY * sdt;
  // 瞳の向き: 入力(キー・ジョイスティック)の向きへ、なめらかに動く。入力が無い間は、最後の向きのまま
  const lx = input.lookX ?? 0, ly = input.lookY ?? 0;
  const hasLook = Math.hypot(lx, ly) > 0.01;
  if (hasLook || len > 0) {
    const tx = hasLook ? lx : dx, ty = hasLook ? ly : dy;
    const ke = 1 - Math.exp(-EYE_FOLLOW_RATE * dt);
    p.eyeX = (p.eyeX ?? tx) + (tx - (p.eyeX ?? tx)) * ke;
    p.eyeY = (p.eyeY ?? ty) + (ty - (p.eyeY ?? ty)) * ke;
  }
// 動く前に、壁に向かう速度を、壁に届くところまでに制限する(壁の手前で、きれいに止まる・滑る)
if (state.selectedBiome === "garden" && !state.ghost) limitVelocityIntoWalls(p, p.radius, PLAYER_WALL_SMOOTH, dt);

p.x = clamp(p.x + (p.vx + p.knockbackVX) * dt, p.radius, WORLD_W - p.radius);
p.y = clamp(p.y + (p.vy + p.knockbackVY) * dt, p.radius, WORLD_H - p.radius);

const pkFriction = Math.pow(KNOCKBACK_FRICTION_K, dt); // モブと同じ減衰方式
p.knockbackVX *= pkFriction;
p.knockbackVY *= pkFriction;

if (p.invincibleTimer > 0) p.invincibleTimer -= dt;
if (p.damageFlash > 0) p.damageFlash -= dt;
for (const pt of p.petals) if (pt.damageFlash && pt.damageFlash > 0) pt.damageFlash = Math.max(0, pt.damageFlash - dt);

}

// ── Petals ────────────────────────────────────────────────────────────────────
// Key design: petal.angle ALWAYS advances (even during retract) so all petals
// maintain equal angular spacing regardless of active state.
// spawnAnim (0→1) drives the pop-out from center when a petal reactivates.

const SPAWN_ANIM_SPEED = 3.5; // pop-out speed (slow emergence from center)

// 指示②: attraction constants
// Range = petal.radius + mob.hitboxRadius * 1.5 (computed per petal/mob pair)
const ATTRACT_PULL = 9000; // 吸い付く力(モブに近いほど強い。加速度)。大きいほど、強く寄る 仮


// 指示②(spring): petal position follows target with smooth lag.
// Lower = more lag/rubber-band feel; 12 ≈ ~6 frames lag at 60fps.
const PETAL_FOLLOW_SPEED = 12.0;
const PETAL_SPRING_RADIAL = 40;   // 軌道の半径方向のばねの強さ(小さいほど、前後に大きく遅れる) 仮(30〜50で調整)
const PETAL_SPRING_TANGENT = 80;  // 接線方向のばねの強さ 仮(60〜90で調整)
const PETAL_DAMPING = 12;          // ダンパー(大きいほど、揺れが早く収まる) 仮(8〜10で調整)
const POP_SPRING_K = 300;         // 出てくる動きのばね
const POP_DAMPING_RATIO = 0.6;   // 小さいほど、大きく行き過ぎる(0.55で約13%)
const YINYANG_RING_STEP = 0.2; // 内側の輪ごとに、半径を何割ずつ小さくするか(外側の輪に対する割合)

const SUPPORT_PETALS = new Set(["monstera","rose","dahlia","shell","bubble","ant_egg","beetle_egg","amulet","ankh","compass","battery","orb","lotus","powder","plank","shovel","yggdrasil","sponge","cotton","root","rubber","uranium","stick","magic_stick","mysterious_powder",]); // 攻撃・防御を押しても、軌道の広がりが変わらない補助系ペタル(増やすときは、ここに名前を足す)

const YINYANG_MIN_SCALE = 0.25; // 半径の下限
const CONSUMABLE_PETALS = new Set(["rose", "dahlia", "shell"]);
const SECOND_RELOAD_TIME = 1.5; // 仮: 本家の秒数に差し替え(petalStatsに値が無いため共通値)
const SECOND_RELOAD_BY_NAME: Record<string, number> = { shell: 1.0, monstera: 0.5 }; // 原文(petal_stat_2)のセカンドリロード。petalStats に値が無いもの
const CLUSTER_VISUAL_RATIO = 2.2 * 0.45 / 2; // 描かれる半径 ÷ 当たり判定の半径(renderer の 2.2 と INGAME_PETAL_SCALE 0.45 から)
const CLUSTER_SPACING = 1.0;                 // 1.0 で、描かれた粒どうしが、ちょうど接する。大きくすると離れる
const CLUSTER_SPACING_BY: Record<string, number> = {}; // 例: { orange: 1.2 } で、orange だけ間隔を広げる
const CLUSTER_UPRIGHT = new Set<string>(["beetle_egg","ant_egg","bubble","stick","magic_stick","compass","bulb","poo","powder",""]); // ここに名前を入れると、その固まりは軌道と一緒に回らず、常に同じ向き(例: "sand")
const CONSUME_MOVE_TIME = 0.35; // 中心へ吸い込まれる時間(秒)
const CONSUME_FOLLOW_SPEED = 10; // 中心への追従速度(大きいほど速い)
const CONSUME_ONLY_WHEN_DAMAGED = true; // trueならHP満タン時は摂取せず待機
const BUBBLE_BOOST_DIST = 450; // 仮: 1x推進の距離目安。KNOCKBACK_IMPULSE_SCALEで初速に変換。実機で調整
const PLAYER_WALL_BOUNCE = 0.6; // 壁での、ノックバック・バブル推進の跳ね返り(0〜1)。大きいほどよく跳ねる
const PETAL_FLASH_TIME = 0.2; // ペタルが被弾したときのフラッシュの長さ(秒)

const PLAYER_WALL_SMOOTH = 30; // プレイヤーの壁の判定で、輪郭のでこぼこをならす幅。大きいほど滑らかだが、輪郭から浮く・食い込む


function spawnPetalFx(state: GameState, petal: ActivePetal) {
state.petalFx.push({
x: petal.x, y: petal.y, file: petal.file, rarity: petal.rarity,
rendererId: petal.rendererId, radius: petal.radius, age: 0,
});
}
function updatePetalFx(state: GameState, dt: number) {
for (const fx of state.petalFx) fx.age += dt;
state.petalFx = state.petalFx.filter((fx) => fx.age < DEATH_FX.DURATION);
// 電撃の線: 経過秒を進めて、寿命が来たものを、配列の中で詰める(新しい物は作らない)
const a = state.lightningFx;
if (a && a.length > 0) {
  let w = 0;
  for (let i = 0; i < a.length; i += 5) {
    const t = a[i + 4] + dt;
    if (t >= LIGHTNING_FX_LIFE) continue;
    if (w !== i) { a[w] = a[i]; a[w + 1] = a[i + 1]; a[w + 2] = a[i + 2]; a[w + 3] = a[i + 3]; }
    a[w + 4] = t;
    w += 5;
  }
  a.length = w;
}
}

// ── monstera: 設置型の回復エリア ──
const MONSTERA_LIFETIME = 10; // 置いてから消えるまで(秒)
const MONSTERA_PLACE_SEC = 0.3; // 押してから、置かれるまでの時間(そのあいだ、軌道に沿って動き続ける)
const MONSTERA_AREA_RATIO = 10; // 回復エリアの半径 = ペタルの半径 × この数
const MONSTERA_DRIFT_DECAY = 3; // 置いたあと、勢いが減る速さ(大きいほど早く止まる。止まるまでの距離 ≒ 速度 ÷ この値)
const monsteraPrev = new WeakMap<object, { x: number; y: number }>(); // 前フレームの位置(軌道の速度を知るため)

function updateMonstera(state: GameState, input: InputState, dt: number) {
const p = state.player;
const pressed = !p.dead && (input.attack || input.defend);
for (const pt of p.petals) {
if (pt.name !== "monstera" || !pt.active || pt.spawnAnim < 1) continue;
  const prev = monsteraPrev.get(pt);
  const vx = prev && dt > 0 ? (pt.x - prev.x) / dt : 0;
  const vy = prev && dt > 0 ? (pt.y - prev.y) / dt : 0;
  monsteraPrev.set(pt, { x: pt.x, y: pt.y });
  if (!pt.consuming) {
  // セカンドリロード: 出てから0.5秒たつまでは、設置できない(出し直すと、自動でやり直し)
  pt.consumeTimer = Math.max(0, (pt.consumeTimer ?? SECOND_RELOAD_BY_NAME.monstera) - dt);
  if (pressed && pt.consumeTimer <= 0) { pt.consuming = true; pt.consumeProgress = 0; } // 設置を始める
  continue;
  }
pt.consumeProgress = Math.min(1, (pt.consumeProgress ?? 0) + dt / MONSTERA_PLACE_SEC);
if (pt.consumeProgress < 1) continue;
const hps = pt.specialStats?.healPerSecond;
if (typeof hps === "number") {
state.zones.push({
x: pt.x, y: pt.y, radius: pt.radius * MONSTERA_AREA_RATIO, hps, life: MONSTERA_LIFETIME, age: 0,
file: pt.file, rarity: pt.rarity, petalRadius: pt.radius, vx, vy,
});
}
pt.consuming = false;
pt.active = false;
pt.currentHealth = 0;
pt.retractTimer = pt.reload > 0 ? pt.reload : PETAL_RETRACT_TIME; // 置いたら、リロードに入る(2.5秒)
}
// 回復と寿命
for (const z of state.zones) {
z.life -= dt;
z.age += dt;
if (z.life <= 0) continue;
  if (z.vx || z.vy) {
    z.x += (z.vx ?? 0) * dt;
    z.y += (z.vy ?? 0) * dt;
    const k = Math.exp(-MONSTERA_DRIFT_DECAY * dt);
    z.vx = (z.vx ?? 0) * k;
    z.vy = (z.vy ?? 0) * k;
  }
if (!p.dead && dist2(p.x, p.y, z.x, z.y) <= z.radius * z.radius) healPlayer(state, z.hps * dt, true);
}
state.zones = state.zones.filter((z) => z.life > 0);
}

function updateBubbles(state: GameState, input: InputState) {
if (!input.defend) return; // 防御状態のときだけ破裂
const p = state.player;
const popped = p.petals.filter(
(pt) => pt.name === "bubble" && pt.active && pt.spawnAnim >= 1 && (pt.consumeTimer ?? 0) <= 0 && pt.orbitDir !== undefined,
);
if (popped.length === 0) return;
const B = bubbleBoost(popped.map((pt) => pt.orbitDir as number));
p.knockbackVX += B.x * BUBBLE_BOOST_DIST * KNOCKBACK_IMPULSE_SCALE;
p.knockbackVY += B.y * BUBBLE_BOOST_DIST * KNOCKBACK_IMPULSE_SCALE;
for (const pt of popped) {
burst(state, pt.x, pt.y, "#ffffff", 6);
spawnPetalFx(state, pt); // ← 追加
pt.active = false;
pt.currentHealth = 0;
pt.retractTimer = pt.reload > 0 ? pt.reload : PETAL_RETRACT_TIME; //うんちについて。
}
}

function updatePetals(state: GameState, dt: number, queryData: PetalQueryData) {
const { player: p } = state;
const { grid, largeMobs } = queryData;
const orbitR = PETAL_ORBIT_RADIUS * state.attackOrbitMult;
  // 固まり(cluster)は、周回の位置を1つ分だけ使う。位置の番号は、固まりごとに数える
  const unitIdx: number[] = [];
  const clusterUnit = new Map<number, number>();
  let total = 0;
  for (let i = 0; i < p.petals.length; i++) {
    const pt = p.petals[i];
    if ((pt.cluster ?? 1) > 1 && pt.slot !== undefined) {
      let u = clusterUnit.get(pt.slot);
      if (u === undefined) { u = total++; clusterUnit.set(pt.slot, u); }
      unitIdx.push(u);
    } else unitIdx.push(total++);
  }// yin yang: 装備数が輪の数。奇数なら外側の輪が反時計回り。隣り合う輪は逆向きに回る
const yinYang = p.petals.filter((pt) => pt.name === "yin_yang").length;
const rings = Math.max(1, yinYang);
const baseDir = yinYang % 2 === 1 ? -1 : 1;
const ra = state.ringAngles;
if (ra.length > rings) ra.length = rings;
while (ra.length < rings) ra.push(ra[0] ?? 0); // 新しい!!!!!!!
const orbitSpeed = PETAL_ORBIT_SPEED + (state.passives?.orbitSpeedAdd ?? 0);
for (let r = 0; r < rings; r++) ra[r] += (r % 2 === 0 ? 1 : -1) * baseDir * orbitSpeed * dt;






p.petals.forEach((petal, idx) => {
const petalSpeed = Math.hypot(petal.pvx ?? 0, petal.pvy ?? 0);
const speedRatio = Math.max(1, petalSpeed / (PETAL_ORBIT_SPEED * PETAL_ORBIT_RADIUS));
// Always advance shared angle for equal spacing
// 作られたばかりの子供の数を数えてみてその数だけランニングで歩くっていう企画を次の二十四時間テレビでやるらし
if (petal.x === 0 && petal.y === 0) { petal.x = p.x; petal.y = p.y; petal.spawnAnim = 0; }
  petal.angle += orbitSpeed * dt;
  const spinDeg = PETAL_SPIN_DEG[petal.name];
  if (spinDeg) petal.spinAngle = (petal.spinAngle ?? 0) + (spinDeg * Math.PI / 180) * dt;
  const u = unitIdx[idx];
  const ring = u % rings;
  const inRing = Math.floor(u / rings);
  const ringN = Math.ceil((total - ring) / rings);
const orbitA = ra[ring] + (inRing / ringN) * Math.PI * 2;
petal.orbitDir = orbitA; // bubble の推進方向用 // 補助系は、攻撃で広がらない(防御で縮むのは、ほかのペタルと同じ)
const baseR = SUPPORT_PETALS.has(petal.name) ? PETAL_ORBIT_RADIUS * Math.min(1, state.attackOrbitMult) : orbitR; const ringR = baseR * Math.max(YINYANG_MIN_SCALE, 1 - ring * YINYANG_RING_STEP);

  if (p.dead) {
  petal.everSpawned = false; // 死んだら、リロードからやり直し
  if (petal.active) {
spawnPetalFx(state, petal); // ③の演出(壊れるときと同じ)
petal.active = false;
petal.retractTimer = petal.reload > 0 ? petal.reload : PETAL_RETRACT_TIME;
petal.consuming = false;
petal.consumeTimer = undefined;
}
petal.x = p.x; petal.y = p.y; petal.spawnAnim = 0;
return;
}

  if (!petal.active) {
  if (petal.summonId) { petal.x = p.x; petal.y = p.y; return; } // 召喚物が居る間は、リロードを進めない
    petal.retractTimer -= dt / (state.passives?.reloadMult ?? 1);
if (petal.retractTimer <= 0) {
// Reactivate — start pop-out animation from center
petal.active = true;
  petal.spawnAnim = 0;
  petal.popPos = 0; petal.popVel = 0; petal.pvx = 0; petal.pvy = 0; // ← 追加petal.currentHealth = petal.maxHealth; // restore durability
petal.consumeTimer = undefined; petal.consuming = false; petal.consumeProgress = 0;
petal.hitEnemyIds.clear();
petal.hitCooldowns.clear();
petal.hitCounts.clear();
} else {
// While retracted: sit at player center (not drawn)
petal.x = p.x;
petal.y = p.y;
petal.spawnAnim = 0;
return;
}
}




// ── 摂取型: セカンドリロード後 → 中心へ移動 → 摂取して回復 ──
if (CONSUMABLE_PETALS.has(petal.name)) {
const sr = petal.specialStats?.secondReload;
if (petal.consumeTimer === undefined) petal.consumeTimer = typeof sr === "number" ? sr : (SECOND_RELOAD_BY_NAME[petal.name] ?? SECOND_RELOAD_TIME); if (petal.consuming) {
petal.consumeProgress = Math.min(1, (petal.consumeProgress ?? 0) + dt / CONSUME_MOVE_TIME);
const f = Math.min(1, CONSUME_FOLLOW_SPEED * dt);
petal.x += (p.x - petal.x) * f;
petal.y += (p.y - petal.y) * f;
petal.spawnAnim = 1 - petal.consumeProgress; // 縮みながら吸い込まれる
if (petal.consumeProgress >= 1) {
if (petal.name === "shell") {
const sh = petal.specialStats?.shield;
if (typeof sh === "number") addShield(state, sh); // 数字は出さない(HUDのバーで見る)
} else {
const heal = petal.specialStats?.heal;
if (typeof heal === "number") healPlayer(state, heal, true); // 数値表示あり
}
petal.active = false;
petal.consuming = false;
petal.consumeTimer = undefined;
petal.currentHealth = 0;
petal.retractTimer = petal.reload > 0 ? petal.reload : PETAL_RETRACT_TIME;
}
return;
}
}





// Advance spawnAnim (0→1)
if (petal.spawnAnim < 1) {
petal.spawnAnim = Math.max(0, Math.min(1, petal.spawnAnim + SPAWN_ANIM_SPEED * dt));
}

// bubble: 出てから、セカンドリロードが終わるまでは破裂できない
if (petal.name === "bubble") {
if (petal.consumeTimer === undefined) {
const sr = petal.specialStats?.secondReload;
petal.consumeTimer = typeof sr === "number" ? sr : 0;
}
if (petal.spawnAnim >= 1 && petal.consumeTimer > 0) {
petal.consumeTimer = Math.max(0, petal.consumeTimer - dt);
}
}

// 摂取型: セカンドリロードを進める(ペタルが完全に出てから)。終わったら、必要なときだけ中心へ向かう
if (CONSUMABLE_PETALS.has(petal.name) && petal.spawnAnim >= 1 && petal.consumeTimer !== undefined) {
petal.consumeTimer = Math.max(0, petal.consumeTimer - dt);
const needs = petal.name === "shell" ? p.shield < p.maxHealth * SHIELD_MAX_RATIO : p.health < p.maxHealth;
if (petal.consumeTimer <= 0 && !p.dead && (!CONSUME_ONLY_WHEN_DAMAGED || needs)) {
petal.consuming = true;
petal.consumeProgress = 0;
}
}


// Orbit position
  let clusterOffX = 0, clusterOffY = 0, clusterR = 0;
  if ((petal.cluster ?? 1) > 1) { // 固まりの粒: 固まりの中心の周りに並ぶ。0番目が外向きで、並びは軌道と一緒に回る
    const cn = petal.cluster as number;
    clusterR = petal.radius * CLUSTER_VISUAL_RATIO / Math.sin(Math.PI / cn) * (CLUSTER_SPACING_BY[petal.name] ?? CLUSTER_SPACING);
    const base = CLUSTER_UPRIGHT.has(petal.name) ? -Math.PI / 2 : orbitA; // 上向きが、0番目の粒
    const rot = cn === 2 ? Math.PI / 2 : 0; // 2粒は、軌道の接線方向に並べる(同じ軌道上でくっつく)
  const ca = base + rot + ((petal.clusterIndex ?? 0) / cn) * Math.PI * 2;
  clusterOffX = Math.cos(ca) * clusterR; clusterOffY = Math.sin(ca) * clusterR; // ← 抜けていた行
    }
  const targetX = p.x + Math.cos(orbitA) * ringR + clusterOffX;
  const targetY = p.y + Math.sin(orbitA) * ringR + clusterOffY;

// 指示②: attraction — find nearest mob within range, compute target offset
// Range per pair: petal.radius + mobHitR(mob) * 1.5
// Max offset: petal.radius * 0.4
// Stored per petal as attractOffX/Y with smooth lerp (no teleport)
  // 吸い付き: 位置のずれではなく、ばねの系にかかる力(モブの中心へ向かう加速度)。速度を持ったまま、寄っていく
  let pullAx = 0, pullAy = 0;
  const rangeMult = Math.min(ATTRACT_RANGE_MAX_MULT, 1 + ATTRACT_RANGE_GAIN * (speedRatio - 1));
  const pullMult = 1 + ATTRACT_OFFSET_GAIN * (speedRatio - 1);

  if (petal.spawnAnim >= 1) {
    const nearest = { mob: null as Mob | null, dist: Infinity };
    // 距離は、いまのペタルの位置から測る(寄っていくほど、強く引かれる)
    const checkAttract = (mob: Mob) => {
      const d = dist(petal.x, petal.y, mob.x, mob.y);
      const range = petal.radius + mobHitR(mob) * 1.5 * rangeMult;
      if (d < range && d < nearest.dist) { nearest.mob = mob; nearest.dist = d; }
    };
    forEachNear(grid, petal.x, petal.y, petal.radius + MAX_NORMAL_HITBOX_RADIUS * 1.5 * rangeMult, checkAttract);
    for (const mob of largeMobs) checkAttract(mob);
    if (nearest.mob && nearest.dist > 0.001) {
      const range = petal.radius + mobHitR(nearest.mob) * 1.5 * rangeMult;
      const t = 1 - nearest.dist / range;
      const a = ATTRACT_PULL * t * pullMult;
      pullAx = ((nearest.mob.x - petal.x) / nearest.dist) * a;
      pullAy = ((nearest.mob.y - petal.y) / nearest.dist) * a;
    }
  }
  // 旧方式の「位置のずれ」は、使わない
  petal.attractOffX = 0; petal.attractOffY = 0;

  // 出てくる動き: ばね+ダンパー(少し行き過ぎてから、落ち着く)
  const hDt = Math.min(dt, 0.05);
  if (petal.popPos === undefined) { petal.popPos = petal.spawnAnim; petal.popVel = 0; }
  const popC = 2 * POP_DAMPING_RATIO * Math.sqrt(POP_SPRING_K);
  petal.popVel = (petal.popVel ?? 0) + (POP_SPRING_K * (1 - petal.popPos) - popC * (petal.popVel ?? 0)) * hDt;
  petal.popPos += petal.popVel * hDt;
  const pop = petal.popPos;

  // 目標の位置(軌道の位置 + 吸い付き)。出てくる間は、中心から、popPos の割合で外へ
  const sx = p.x + (targetX + petal.attractOffX - p.x) * pop;
  const sy = p.y + (targetY + petal.attractOffY - p.y) * pop;

  // 追従: ばね+ダンパー。軌道の半径方向と接線方向で、ばねの強さを変える
  const ux = Math.cos(orbitA), uy = Math.sin(orbitA); // 半径方向(プレイヤー→軌道の位置)
  const tgx = -uy, tgy = ux;                           // 接線方向
  let pvx = petal.pvx ?? 0, pvy = petal.pvy ?? 0;
  const steps = Math.max(1, Math.ceil(hDt / 0.008));
  const h = hDt / steps;
  for (let i = 0; i < steps; i++) {
    const ex = sx - petal.x, ey = sy - petal.y;
    const er = ex * ux + ey * uy;   // 半径方向のずれ
    const et = ex * tgx + ey * tgy; // 接線方向のずれ
    pvx += (PETAL_SPRING_RADIAL * er * ux + PETAL_SPRING_TANGENT * et * tgx - PETAL_DAMPING * pvx + pullAx) * h;
    pvy += (PETAL_SPRING_RADIAL * er * uy + PETAL_SPRING_TANGENT * et * tgy - PETAL_DAMPING * pvy + pullAy) * h;
    petal.x += pvx * h; petal.y += pvy * h;
  }
  petal.pvx = pvx; petal.pvy = pvy;

// Surface collision: push petal out of mob circles so it doesn't clip through
// Petal stays near orbit — if pushed too far, clamp back to 1.6× orbit radius
if (petal.spawnAnim >= 1) {
const checkPush = (mob: Mob) => {
const cdx = petal.x - mob.x;
const cdy = petal.y - mob.y;
const cd = Math.sqrt(cdx * cdx + cdy * cdy);
  const minCD = (petal.radius + mobHitR(mob)) * 0.98; // 当たり判定より2%内側で止める(縁に触れたペタルが、必ず当たるように)
  if (cd < minCD && cd > 0.1) {
  const nx = cdx / cd, ny = cdy / cd;
  petal.x = mob.x + nx * minCD;
  petal.y = mob.y + ny * minCD;
  // 円の中へ向かう速さを消す(縁に沿って、滑るように)
  const vn = (petal.pvx ?? 0) * nx + (petal.pvy ?? 0) * ny;
  if (vn < 0) { petal.pvx = (petal.pvx ?? 0) - vn * nx; petal.pvy = (petal.pvy ?? 0) - vn * ny; }
  }
};
forEachNear(grid, petal.x, petal.y, petal.radius + MAX_NORMAL_HITBOX_RADIUS, checkPush);
for (const mob of largeMobs) checkPush(mob);
// Safety clamp: don't stray more than 1.6× orbit radius from player
const fromP = Math.sqrt((petal.x - p.x) ** 2 + (petal.y - p.y) ** 2);
  const maxR = (ringR + clusterR) * 5; // 軌道の約5倍まで、取り残されてよい(本家寄せ) 仮
if (fromP > maxR) {
const s = maxR / fromP;
petal.x = p.x + (petal.x - p.x) * s;
petal.y = p.y + (petal.y - p.y) * s;
}
}

// Tick multi-hit cooldowns
for (const [id, timer] of petal.hitCooldowns) {
const t = timer - dt;
if (t <= 0) petal.hitCooldowns.delete(id);
else petal.hitCooldowns.set(id, t);
}
});
}

// ── Mobs ──────────────────────────────────────────────────────────────────────

export const COLLISION_CORRECTION_PERCENT = 0.2;
export const COLLISION_RESTITUTION = 0.1;
export const COLLISION_ITERATIONS = 4;



interface PhysicsBody {
x: number; y: number; vx: number; vy: number;
}

function resolveCirclePair(
a: PhysicsBody, radiusA: number, massA: number,
b: PhysicsBody, radiusB: number, massB: number,
) {
const dx = a.x - b.x;
const dy = a.y - b.y;
const distance = Math.sqrt(dx * dx + dy * dy);
const combinedRadius = radiusA + radiusB;
if (distance >= combinedRadius) return false;

// Deterministic fallback for exact overlap avoids NaN and jitter.
const nx = distance > 0.001 ? dx / distance : 1;
const ny = distance > 0.001 ? dy / distance : 0;
const overlap = combinedRadius - distance;
const totalMass = massA + massB;
const pushA = massB / totalMass;
const pushB = massA / totalMass;
const correction = overlap * COLLISION_CORRECTION_PERCENT;

a.x += nx * correction * pushA;
a.y += ny * correction * pushA;
b.x -= nx * correction * pushB;
b.y -= ny * correction * pushB;

// Remove only the velocity component that drives the bodies into each other.
const relativeVx = a.vx - b.vx;
const relativeVy = a.vy - b.vy;
const velocityAlongNormal = relativeVx * nx + relativeVy * ny;
if (velocityAlongNormal < 0) {
const impulse = -velocityAlongNormal * (1 + COLLISION_RESTITUTION)
/ (1 / massA + 1 / massB);
a.vx += nx * impulse / massA;
a.vy += ny * impulse / massA;
b.vx -= nx * impulse / massB;
b.vy -= ny * impulse / massB;
}
return true;
}

function updateMobs(state: GameState, dt: number) {
const { player: p } = state;
  const summons = frameSummons;
for (const mob of state.mobs) {
if (mob.dead) { mob.deathTimer -= dt; continue; }
if (mob.damageFlash > 0) mob.damageFlash -= dt;
  if (mob.summonerId) continue; // 召喚物は updateSummons が動かす
if (!mob.canMove) continue;

const effR = mob.radius * WALL_COLLISION_RADIUS_RATIO;
const distToPlayer = dist(mob.x, mob.y, p.x, p.y);
const aggroRange = mob.detectionRadius; // Poo等の倍率は未実装(将来ここに掛け算で追加)
const playerHidden = state.ghost || state.player.dead;

// いま狙っている相手(プレイヤー or ボット)。いなくなった・視線が切れたら解除
let tgtX = 0, tgtY = 0, hasTgt = false;
if (mob.targetId === "player") {
if (!playerHidden) { tgtX = p.x; tgtY = p.y; hasTgt = true; }
} else if (mob.targetId) {
  const tb = getBot(mob.targetId);
  if (tb && !tb.dead) { tgtX = tb.x; tgtY = tb.y; hasTgt = true; }
  else {
    const ts = frameSummonById.get(mob.targetId);
  if (ts) { tgtX = ts.x; tgtY = ts.y; hasTgt = true; }
  }
}
if (hasTgt && !hasLineOfSight(state, mob.x, mob.y, tgtX, tgtY)) hasTgt = false;
if (!hasTgt) mob.targetId = null;

// 新規ロック、または7秒経過後の再判定(プレイヤーと、近くのボットのうち、近いほうを狙う)
  if ((!hasTgt || state.time >= mob.targetLockedUntil) && state.time >= (mob.nextScanAt ?? 0)) {
    mob.nextScanAt = state.time + 0.15 + Math.random() * 0.1; // 探索は、約0.2秒に1回で十分(視線の計算が重いため)
    let bestId: string | null = null, bestD = Infinity, bx = 0, by = 0;
if (!playerHidden && distToPlayer <= aggroRange && hasLineOfSight(state, mob.x, mob.y, p.x, p.y)) {
bestId = "player"; bestD = distToPlayer; bx = p.x; by = p.y;
}
if (state.bots.length > 0) {
const nb = nearestBotInRange(mob.x, mob.y, Math.min(aggroRange, bestD));
if (nb) {
const d = dist(mob.x, mob.y, nb.x, nb.y);
if (d < bestD && hasLineOfSight(state, mob.x, mob.y, nb.x, nb.y)) { bestId = nb.id; bestD = d; bx = nb.x; by = nb.y; }
}
}
  if (summons.length > 0) {
  let ns: Mob | null = null, nd = Math.min(aggroRange, bestD);
  for (const s of summons) {
  const d = dist(mob.x, mob.y, s.x, s.y);
  if (d < nd) { ns = s; nd = d; }
  }
  if (ns && hasLineOfSight(state, mob.x, mob.y, ns.x, ns.y)) { bestId = ns.id; bestD = nd; bx = ns.x; by = ns.y; }
  }
  
if (bestId) {
mob.targetId = bestId;
mob.targetLockedUntil = state.time + TARGET_LOCK_DURATION;
tgtX = bx; tgtY = by; hasTgt = true;
} else if (hasTgt) {
// 期限切れで、ほかに候補が無い: 範囲外なら解除、範囲内なら、そのまま延長
if (dist(mob.x, mob.y, tgtX, tgtY) > aggroRange) { mob.targetId = null; hasTgt = false; }
else mob.targetLockedUntil = state.time + TARGET_LOCK_DURATION;
}
}

if (hasTgt) {
mob.state = "chase";
const targetAngle = Math.atan2(tgtY - mob.y, tgtX - mob.x);
turnToward(mob, targetAngle, dt);
mob.vx = Math.cos(mob.angle) * mob.speed;
mob.vy = Math.sin(mob.angle) * mob.speed;
} else {
mob.state = "wander";
updateIdleWander(mob, state, dt);
}

mob.x = clamp(mob.x + (mob.vx + mob.knockbackVX) * dt, effR, WORLD_W - effR);
mob.y = clamp(mob.y + (mob.vy + mob.knockbackVY) * dt, effR, WORLD_H - effR);

const kFriction = Math.pow(KNOCKBACK_FRICTION_K, dt); // フレームレートに依存しない減衰(パーティクルと同じ方式)
mob.knockbackVX *= kFriction;
mob.knockbackVY *= kFriction;
}
// ── Player-mob physical collision (skip in ghost mode) ──
if (!state.ghost && !state.player.dead) {
const playerMass = calcMass(p.radius);

// 装備中のペタル全部から、自己ノックバック上乗せ分を合計しておく(rubber等、複数装備なら加算)
let selfKnockbackBonus = 0;
for (const petal of p.petals) {
// flower knockback(自分の跳ね返り)はrubber専用。jelly等は対象外
if (petal.name === "rubber" && typeof petal.specialStats?.knockback === "number") {
selfKnockbackBonus += petal.specialStats.knockback;
}
}

  for (const mob of state.mobs) {
  if (mob.dead || mob.summonerId) continue; // akakkakakkkkkkkkkkkkkkkkkkkkkkk
  const overlapped = resolveCirclePair(

  p, p.radius * PLAYER_HITBOX_SCALE, playerMass,
mob, mobHitR(mob), mob.mass,
);
    if (overlapped) {
      const bd = PLAYER_BODY_DAMAGE_BASE + (state.cutterDamage ?? 0); 
      if (bd > 0 && state.time >= (bodyHitAt.get(mob) ?? 0)) {
        bodyHitAt.set(mob, state.time + BODY_HIT_INTERVAL);
        const bdv = applyMobArmor(state, mob, applyDamageVariance(bd));
        mob.health -= bdv; if (bdv > 0) mob.damageFlash = 0.12;
        if (bdv > 0) addDamageText(state, "normal", bdv, mob.x, mob.y, mob.id);
        if (mob.health <= 0 && !mob.dead) killMob(state, mob);
      }
    }
    
// おちんちんだろうか＿＿＿＿いや、おちんちんではないだろう
if (overlapped && p.invincibleTimer <= 0 && !state.muteki) {
const selfKnockbackDist = PLAYER_BASE_SELF_KNOCKBACK + selfKnockbackBonus;
const a = Math.atan2(p.y - mob.y, p.x - mob.x);
p.knockbackVX += Math.cos(a) * selfKnockbackDist * KNOCKBACK_IMPULSE_SCALE;
p.knockbackVY += Math.sin(a) * selfKnockbackDist * KNOCKBACK_IMPULSE_SCALE;

  triggerBatteries(state, mob); 
  const avoided = applyPlayerHit(state, mob, mob.damage * dt * 2 * (1 - (state.discReduce ?? 0)));
  p.invincibleTimer = 0.12;
  if (!avoided) p.damageFlash = 0.12;
if (p.health <= 0) { p.health = 0; p.dead = true; } }
}
}

// ── ボッ
if (state.bots.length > 0) {
  for (const mob of state.mobs) {
  if (mob.dead || mob.summonerId) continue;
  const mobHitRadius = mobHitR(mob);
forEachBotNear(mob.x, mob.y, mobHitRadius + 150, (bot) => {
if (bot.dead) return;
const overlapped = resolveCirclePair(
bot, bot.radius * PLAYER_HITBOX_SCALE, calcMass(bot.radius),
mob, mobHitRadius, mob.mass,
);
if (overlapped && bot.invincibleTimer <= 0) {
const a = Math.atan2(bot.y - mob.y, bot.x - mob.x);
bot.knockbackVX += Math.cos(a) * PLAYER_BASE_SELF_KNOCKBACK * KNOCKBACK_IMPULSE_SCALE;
bot.knockbackVY += Math.sin(a) * PLAYER_BASE_SELF_KNOCKBACK * KNOCKBACK_IMPULSE_SCALE;
damageBot(bot, mob.damage * dt * 2);
bot.invincibleTimer = 0.12;
bot.damageFlash = 0.12;
}
});
}
}

state.mobs = state.mobs.filter(m => !m.dead || m.deathTimer > 0);
}

// 新規追加
const PLAYER_BASE_SELF_KNOCKBACK = 12; // プレイヤーがモブに触れた時の標準ノックバック(微弱、仮の値)


// ── Mob-to-mob iterative separation ────────────────────────────────────────────
// ── 空間ハッシュ設定(サイズ別バケツ分離) ─────────────────────
const GRID_CELL = 768;
const MAX_NORMAL_HITBOX_RADIUS = 600; // これ以下のヒットボックス半径を「通常」として扱う(仮、HUDの実測を見て調整可)
type MobGrid = Map<string, Mob[]>;
const gridKey = (cx: number, cy: number) => `${cx},${cy}`;

function buildMobGrid(mobs: Mob[]): MobGrid {
const g: MobGrid = new Map();
let seq = 0;
for (const m of mobs) {
if (m.dead) continue;
m.seq = seq++;
const cx = Math.floor(m.x / GRID_CELL);
const cy = Math.floor(m.y / GRID_CELL);
const k = gridKey(cx, cy);
const arr = g.get(k);
if (arr) arr.push(m); else g.set(k, [m]);
}
return g;
}

function forEachNear(g: MobGrid, x: number, y: number, r: number, fn: (m: Mob) => void) {
const cx0 = Math.floor((x - r) / GRID_CELL), cx1 = Math.floor((x + r) / GRID_CELL);
const cy0 = Math.floor((y - r) / GRID_CELL), cy1 = Math.floor((y + r) / GRID_CELL);
for (let cy = cy0; cy <= cy1; cy++)
for (let cx = cx0; cx <= cx1; cx++) {
const arr = g.get(gridKey(cx, cy));
if (arr) for (const m of arr) fn(m);
}
}

function separateMobs(state: GameState) {
for (let iteration = 0; iteration < COLLISION_ITERATIONS; iteration++) {
// ① 通常/大型に分類
const normalMobs: Mob[] = [];
const largeMobs: Mob[] = [];
let maxNormalHitR = 0; // いる通常モブの最大ヒット半径(定数600でなく、実際の値で探す)
for (const mob of state.mobs) {
if (mob.dead) continue;
  
const hitR = mobHitR(mob);
if (hitR <= MAX_NORMAL_HITBOX_RADIUS) {
normalMobs.push(mob);
  
if (hitR > maxNormalHitR) maxNormalHitR = hitR;
} else largeMobs.push(mob);
}



// ② 通常モブ同士(空間ハッシュ)
const grid = buildMobGrid(normalMobs);
for (const a of normalMobs) {
const aHitR = mobHitR(a);
forEachNear(grid, a.x, a.y, aHitR + maxNormalHitR, (b) => {
  if (b.seq <= a.seq) return;
resolveCirclePair(a, aHitR, a.mass, b, mobHitR(b), b.mass);
});
}

// ③ 大型モブ同士(数が少ない前提の総当たり)

  
for (let i = 0; i < largeMobs.length; i++) {
const a = largeMobs[i];
const aHitR = mobHitR(a);
for (let j = i + 1; j < largeMobs.length; j++) {
const b = largeMobs[j];
resolveCirclePair(a, aHitR, a.mass, b, mobHitR(b), b.mass);
}
}

// ④ 大型 vs 通常(大型側から、通常モブの空間ハッシュを検索)
for (const large of largeMobs) {
const largeHitR = mobHitR(large);
forEachNear(grid, large.x, large.y, largeHitR + maxNormalHitR, (normal) => {
resolveCirclePair(large, largeHitR, large.mass, normal, mobHitR(normal), normal.mass);
});
}
}
}

// 新規追加
interface PetalQueryData {
grid: MobGrid;
largeMobs: Mob[];
}

function buildPetalQueryData(mobs: Mob[]): PetalQueryData {
const grid: MobGrid = new Map();
const largeMobs: Mob[] = [];
let seq = 0;

for (const m of mobs) {
  if (m.dead || m.summonerId) continue;
  
m.seq = seq++;

const hitR = mobHitR(m);
if (hitR > MAX_NORMAL_HITBOX_RADIUS) {
largeMobs.push(m);
continue; // 大型はGridに入れず別配列へ
}

const cx = Math.floor(m.x / GRID_CELL);
const cy = Math.floor(m.y / GRID_CELL);
const k = gridKey(cx, cy);
const arr = grid.get(k);
if (arr) arr.push(m); else grid.set(k, [m]);
}
return { grid, largeMobs };
}

// ── Mob tile-wall collision (Garden map) ──────────────────────────────────────
// Uses WALL_COLLISION_RADIUS_RATIO × mob.radius as effective radius so large mobs
// can visually overlap wall tiles while still being blocked by narrow passages.
function pushMobOutOfWalls(mob: Mob) {
pushOutOfWalls(mob, mob.radius * WALL_COLLISION_RADIUS_RATIO);
}

function pushPlayerOutOfWalls(state: GameState) {
if (state.selectedBiome !== "garden") return;
const p = state.player;
pushOutOfWalls(p, p.radius, PLAYER_WALL_BOUNCE, PLAYER_WALL_SMOOTH, true);
}







// ── Healing ───────────────────────────────────────────────────────────────────
// basil等のhealBonus(%)は展開中のものを加算スタックし、全ての回復に乗せる
function getHealBonusMult(state: GameState): number {
let bonus = 0;
for (const pt of state.player.petals) {
  if (!pt.active && !pt.everSpawned) continue;
  if (pt.name === "basil") bonus += BASIL_PCT[pt.rarity] ?? 0;
}
return 1 + bonus / 100;
}

// ── シールド(第2のHP) ──
const SHIELD_MAX_RATIO = 1.0; // シールドの上限(最大HPに対する倍率)
const SHIELD_DECAY_PCT = 0.75; // 1秒あたりの減衰(%)
const SHIELD_DECAY_OF: "current" | "max" = "current"; // 0.75%を「今のシールド量」と「最大HP」のどちらに掛けるか

function addShield(state: GameState, amount: number): number {
const p = state.player;
if (amount <= 0 || p.dead) return 0;
const before = p.shield;
p.shield = Math.min(p.maxHealth * SHIELD_MAX_RATIO, p.shield + amount);
return p.shield - before; // 実際に増えた量
}

function updateShield(state: GameState, dt: number) {
const p = state.player;
if (p.shield <= 0) return;
const base = SHIELD_DECAY_OF === "max" ? p.maxHealth : p.shield;
p.shield = Math.max(0, p.shield - base * (SHIELD_DECAY_PCT / 100) * dt);
}
const EVASION_TEXT = "evasion";
function addEvasionText(state: GameState, x: number, y: number) {
  state.floatingTexts.push({
    id: uid(), x, y, value: 0, text: EVASION_TEXT, category: "evasion", color: "#ffffff",
    createdAt: state.time, driftX: (Math.random() * 2 - 1) * DAMAGE_TEXT.MAX_DRIFT_X,
  });
  if (state.floatingTexts.length > MAX_FLOAT_TEXTS) state.floatingTexts.splice(0, state.floatingTexts.length - MAX_FLOAT_TEXTS);
}
// nazar: 出ているものが、ダメージを無効化する。回数がなくなると壊れて、再リロード
function absorbWithNazar(state: GameState): boolean {
  for (const pt of state.player.petals) {
    if (pt.name !== "nazar" || !pt.active) continue;
    const max = Number(pt.specialStats?.disableDamageCount ?? 0);
    if (max <= 0) continue;
    if (pt.nazarLeft === undefined) pt.nazarLeft = max;
    pt.nazarLeft -= 1;
    if (pt.nazarLeft <= 0) {
      pt.nazarLeft = undefined; pt.currentHealth = 0; pt.active = false;
      pt.retractTimer = pt.reload > 0 ? pt.reload : PETAL_RETRACT_TIME;
      spawnPetalFx(state, pt);
    }
    return true;
  }
  return false;
}

// モブの接触を受けたときの処理: 回避(talisman) → 反射(salt) → 無効化(nazar) → ダメージ。戻り値 true は、ダメージを受けなかった
function applyPlayerHit(state: GameState, mob: Mob, dmg: number): boolean {
  const p = state.player, ps = state.passives;
  if (ps && Math.random() < ps.evadeChance) {            // 回避したときは、反射もしない
    const k = p.radius / (p.radius + mob.radius);
    addEvasionText(state, p.x + (mob.x - p.x) * k, p.y + (mob.y - p.y) * k);
    return true;
  }
  if (ps && ps.reflect > 0) {                            // 受けたダメージの一部を、モブへ返す(nazar で無効のときも返す)
    const r = dmg * ps.reflect;
    mob.health -= r; mob.damageFlash = 0.12;
    addDamageText(state, "normal", r, mob.x, mob.y, mob.id);
    if (mob.health <= 0 && !mob.dead) killMob(state, mob);
  }
  if (absorbWithNazar(state)) return true;
  damagePlayer(state, applyRootArmor(state, mob, dmg));
  return false;
}

/** プレイヤーへのダメージ。シールドが先に受けて、余りがHPに行く。cotton・sponge は、あとでここに足す */
function damagePlayer(state: GameState, amount: number) {
const p = state.player;
if (amount <= 0) return;
const absorbed = Math.min(p.shield, amount);
p.shield -= absorbed;
p.health -= amount - absorbed;
if (p.health <= 0) { p.health = 0; p.dead = true; }
}
// amulet: 出ているamuletの変換率の合計(0〜1)
function getOverhealConversion(state: GameState): number {
let pct = 0;
for (const pt of state.player.petals) {
if (!pt.active) continue;
const c = pt.specialStats?.overhealConversion;
if (typeof c === "number") pct += c;
}
return Math.min(1, pct / 100);
}
// 戻り値=最大HP超過分(amuletのシールド変換用)。数値表示は showText=true の時だけ
function healPlayer(state: GameState, amount: number, showText: boolean): number {
const p = state.player;
if (amount <= 0 || p.dead) return 0;
const total = amount * getHealBonusMult(state);
const before = p.health;
p.health = Math.min(p.maxHealth, p.health + total);
const healed = p.health - before;
if (showText && healed > 0) addDamageText(state, "heal", healed, p.x, p.y);
const overheal = total - healed;
if (overheal > 0) {
const conv = getOverhealConversion(state);
if (conv > 0) addShield(state, overheal * conv); // 最大HPを超えた回復を、シールドに変える
}
return overheal;}

// ── totem: モブを倒すごとに、10秒間の回復が1つ積み重なる(古いものから消える) ──
const TOTEM_STACK_SEC = 10;

function addTotemStack(state: GameState) {
if (state.player.petals.some((pt) => pt.name === "totem" && pt.active)) state.totemStacks.push(TOTEM_STACK_SEC);
}

function updateTotem(state: GameState, dt: number) {
const st = state.totemStacks;
for (let i = st.length - 1; i >= 0; i--) { st[i] -= dt; if (st[i] <= 0) st.splice(i, 1); }
if (st.length === 0 || state.player.dead) return;
let hps = 0;
for (const pt of state.player.petals) {
if (pt.name !== "totem" || !pt.active) continue;
const v = pt.specialStats?.healPerSecond;
if (typeof v === "number") hps += v;
}
if (hps > 0) healPlayer(state, hps * st.length * dt, false); // 数字は出さない
}

// 継続回復(数値表示なし): leaf=常時 / yucca=防御中のみ / starfish=HP75%以下のみ
function updateHealing(state: GameState, input: InputState, dt: number) {
const p = state.player;
if (p.dead) return;
if (p.health >= p.maxHealth && getOverhealConversion(state) <= 0) return; const defending = input.defend && !input.attack; // updateAttackOrbitの防御判定と同じ
let hps = 0;
for (const petal of p.petals) {
if (!petal.active) continue;
const v = petal.specialStats?.healPerSecond;
if (typeof v !== "number") continue;
if (petal.name === "leaf") hps += v;
else if (petal.name === "yucca" && defending) hps += v;
else if (petal.name === "starfish" && p.health <= p.maxHealth * 0.75) hps += v;
}
if (hps > 0) healPlayer(state, hps * dt, false);
}




// ── Petal–mob collisions ──────────────────────────────────────────────────────
//petal-mob collisions
//petalmob collisions
function updateCollisions(state: GameState, stats: UpdateStats, queryData: PetalQueryData) {
const { player: p } = state;
  const summons: Mob[] = [];
  for (const m of state.mobs) if (m.summonerId && !m.dead) summons.push(m);
const { grid, largeMobs } = queryData;

// 装備中のcloverのluckを集計(本家仕様で1人1つのみ有効なので、複数所持時は最大値を採用)
let luckBonus = 0;
for (const pt of p.petals) {
if (typeof pt.specialStats?.luck === "number") {
luckBonus = Math.max(luckBonus, pt.specialStats.luck);
}
}

for (const petal of p.petals) {
if (!petal.active || petal.consuming || petal.spawnAnim < 0.5) continue;

const checkHit = (mob: Mob) => {
  if (mob.dead || !petal.active || mob.summonerId || petal.name === "stick" || petal.name === "nazar") return; // stick と nazar は接触ダメージを与えない
stats.collisionChecks++;

const d = dist(petal.x, petal.y, mob.x, mob.y);
if (d >= petal.radius + mobHitR(mob)) return;
  // lightning: モブ本体に触れた瞬間に電撃を出して、壊れる(多段なし)
  if (petal.name === "lightning") {
    lightningStrike(state, mob, petal, queryData);
    spawnPetalFx(state, petal);
    petal.active = false;
    petal.currentHealth = 0;
    petal.retractTimer = petal.reload > 0 ? petal.reload : PETAL_RETRACT_TIME;
    return;
  }
// 会心判定(今のところdiceのみ。クローバーのluckで確率を底上げ)
let critMultiplier = 1;
if (petal.name === "dice" && typeof petal.specialStats?.criticalChance === "number") {
const critChance = Math.min(100, petal.specialStats.criticalChance + luckBonus);
if (Math.random() * 100 < critChance) critMultiplier = 35; // diceのnotes通り、ダメージ35倍
}

  // claw: 敵のHPが80%以上のときだけ、extraDamage を上乗せ(notes)
  let clawExtra = 0;
  if (petal.name === "claw" && mob.health >= mob.maxHealth * CLAW_HP_RATIO) {
    clawExtra = Number(petal.specialStats?.extraDamage ?? 0);
  }
  //const dealt = applyDamageVariance((petal.damage + clawExtra) * critMultiplier, petal.name === "glass" ? "glass" : undefined);
  const dealt = applyMobArmor(state, mob, applyDamageVariance((petal.damage + clawExtra) * critMultiplier, petal.name === "glass" ? "glass" : undefined));
  const burDeb = petal.name === "bur" ? Number(petal.specialStats?.armorDebuff ?? 0) : 0;
  if (burDeb > 0 && (state.time >= (mob.armorDebuffUntil ?? 0) || burDeb >= (mob.armorDebuff ?? 0))) {
    mob.armorDebuff = burDeb;
    mob.armorDebuffUntil = state.time + BUR_DEBUFF_TIME;
  }
  mob.health -= dealt;
  if (dealt > 0) mob.damageFlash = 0.12; // armor で0になったときは、光らせない

const baseKnockback = Math.max(4, 160 / Math.sqrt(mob.mass)); // ×8 scale、全ペタル共通の基礎分
// jelly等の上乗せ分は、モブのレアリティ由来の"重さ"(RARITY_HP_MULT)で割って、
// どのレアリティ帯でも相対的な吹っ飛び具合が揃うようにする
const rawBonusKnockback = typeof petal.specialStats?.knockback === "number" ? petal.specialStats.knockback : 0;
const bonusKnockback = rawBonusKnockback / RARITY_HP_MULT[mob.rarity];
const knockbackDist = baseKnockback + bonusKnockback;
const a = Math.atan2(mob.y - petal.y, mob.x - petal.x);
mob.knockbackVX += Math.cos(a) * knockbackDist * KNOCKBACK_IMPULSE_SCALE;
mob.knockbackVY += Math.sin(a) * knockbackDist * KNOCKBACK_IMPULSE_SCALE;


  if (dealt > 0) addDamageText(state, "normal", dealt, mob.x, mob.y, mob.id); 
if (petal.name === "fang" && typeof petal.specialStats?.damageToHeal === "number") {
healPlayer(state, dealt * petal.specialStats.damageToHeal / 100, true);
}

// Deplete petal durability
  if (!(petal.name === "chip" && Math.random() * 100 < Number(petal.specialStats?.evasion ?? 0))) {
    petal.currentHealth -= mob.damage;
  }petal.damageFlash = PETAL_FLASH_TIME;
wallDebug.petalHits++;
const shouldDeactivate = recordPetalHit(petal, mob.id);
if (shouldDeactivate || petal.currentHealth <= 0) {
spawnPetalFx(state, petal); // ← 追加
petal.active = false;
petal.currentHealth = 0;
petal.retractTimer = petal.reload > 0 ? petal.reload : PETAL_RETRACT_TIME;
}

if (mob.health <= 0 && !mob.dead) killMob(state, mob);


};

forEachNear(grid, petal.x, petal.y, petal.radius + MAX_NORMAL_HITBOX_RADIUS, checkHit);
for (const mob of largeMobs) checkHit(mob);
}
}

// ── DoT effects (指示①) ──────────────────────────────────────────────────────
// Generic tick-based damage-over-time.
// No setTimeout/setInterval. Called every frame from the main game loop.
// Auto-stops when target mob is dead or duration expires.

export function createDoT(
config: Omit<DoTEffect, 'id' | 'tickTimer' | 'elapsed'>
): DoTEffect {
return { ...config, id: uid(), tickTimer: 0, elapsed: 0 };
}

function updateDoTs(state: GameState, dt: number) {
if (state.dotEffects.length === 0) return;
const { player: p } = state;
const mobMap = new Map(state.mobs.filter(m => !m.dead).map(m => [m.id, m]));

state.dotEffects = state.dotEffects.filter(effect => {
// Auto-stop when target mob is gone
const mob = mobMap.get(effect.targetId);
if (!mob) return false;

effect.elapsed += dt;
if (effect.elapsed >= effect.duration) return false;

effect.tickTimer -= dt;
if (effect.tickTimer <= 0) {
effect.tickTimer += effect.interval;
mob.health -= effect.damage;
mob.damageFlash = 0.08;
addDamageText(state, effect.category, effect.damage, mob.x, mob.y, mob.id);
burst(state, mob.x, mob.y, effect.color, 2);

if (mob.health <= 0 && !mob.dead) killMob(state, mob);

if (state.floatingTexts.length > MAX_FLOAT_TEXTS) {
state.floatingTexts.shift();
}
}

return true;
});
}
// 新規追加
const GROUND_PETAL_SPAWN_DURATION = 0.35; // 秒、出現→回転して収まるまで
const GROUND_PETAL_COLLECT_DURATION = 0.25; // 秒、吸い込まれてインベントリに入るまで

const HIGH_RARITY_SPARKLE = new Set<Rarity>(["ultra", "super", "omega", "unique"]);
const SPARKLE_INTERVAL = 0.18; // 秒、高レアドロップの飛び散り間隔

function updateGroundPetals(state: GameState, dt: number) {
const { player: p } = state;
  const collectRadius = p.radius * PLAYER_COLLECT_RADIUS_MULT + (state.passives?.pickupRange ?? 0);

// 高レアリティのペタルは、地面に置かれている間ずっと一定間隔で飛び散りを繰り返す
const sparkleTick =
Math.floor(state.time / SPARKLE_INTERVAL) !== Math.floor((state.time - dt) / SPARKLE_INTERVAL);

state.groundPetals = state.groundPetals.filter(gp => {
// ── 出現演出: 初期角度→settleAngleへ滑らかに回転しながら収まる ──
if (!gp.settled) {
gp.spawnAnim = Math.min(1, gp.spawnAnim + dt / GROUND_PETAL_SPAWN_DURATION);
const ease = 1 - Math.pow(1 - gp.spawnAnim, 3); // ease-out
gp.angle = gp.spawnStartAngle + (gp.settleAngle - gp.spawnStartAngle) * ease;
if (gp.spawnAnim >= 1) { gp.settled = true; gp.angle = gp.settleAngle; }
return true;
}

if (sparkleTick && HIGH_RARITY_SPARKLE.has(gp.rarity)) {
burst(state, gp.x, gp.y, hexToRgba(RARITY_COLOR[gp.rarity], 0.2), 10, 7.4);
}


// ── 収集範囲判定 ──
if (!gp.collecting) {
if (dist(gp.x, gp.y, p.x, p.y) <= collectRadius) gp.collecting = true;
else return true;
}

// ── 吸い込み中: プレイヤー中心へ向けて移動しながら回転(拡大縮小は描画側でspawnAnim/collectProgressから計算) ──
gp.collectProgress = Math.min(1, gp.collectProgress + dt / GROUND_PETAL_COLLECT_DURATION);
gp.x += (p.x - gp.x) * gp.collectProgress * 0.4;
gp.y += (p.y - gp.y) * gp.collectProgress * 0.4;
gp.angle += dt * 12;

if (gp.collectProgress >= 1) {
state.pendingPickups.push({ key: gp.name, rarity: gp.rarity });
return false; // 配列から除去
}
return true;
});
}



// ── 召喚ペタル(ant_egg / beetle_egg)と召喚物 ────────────────────────────
const EGG_HATCH_TIME = 1.0; // 卵が出てから孵化するまで(セカンドリロード)
const EGG_SUMMON: Record<string, { mob: string; rarity: Record<string, string> }> = {
  ant_egg: { mob: "soldier ant", rarity: { common: "common", unusual: "unusual", rare: "unusual", epic: "rare", legendary: "epic", mythic: "legendary", ultra: "mythic", super: "ultra", unique: "ultra" } },
  beetle_egg: { mob: "beetle", rarity: { common: "common", unusual: "unusual", rare: "rare", epic: "epic", legendary: "epic", mythic: "legendary", ultra: "mythic", super: "ultra", unique: "ultra" } },
};const SUMMON_NO_TARGET_TIME = 0.15;          // ターゲットなしがこれだけ続いたら、追従に入る(仕様書)
const SUMMON_IDLE_SPEED = 0.15; // 近くで待っているときの、うろつく速さ(通常の速さに対する割合)
const SUMMON_FOLLOW_DIST = TILE_SIZE * 1.5;  // 召喚者からこれ以上離れていたら、追従する(仕様書)
const SUMMON_RETARGET = 0.3;                           // 敵の再探索の間隔(秒)

function updateEggs(state: GameState, dt: number) {
  const { player: p } = state;
  for (const pt of p.petals) {
    const egg = EGG_SUMMON[pt.name];
    if (!egg) continue;

    // ① 召喚物が居る間: 死んだ(消えた)ら、最初のリロードからやり直す
    if (pt.summonId) {
      const sm = frameSummonById.get(pt.summonId);
      if (sm && !sm.dead && !p.dead) continue;
      pt.summonId = undefined;
      pt.retractTimer = pt.reload > 0 ? pt.reload : PETAL_RETRACT_TIME;
      pt.spawnAnim = 0;
      continue;
    }

    // ② 卵が軌道に出ている間: セカンドリロード(孵化待ち)
    if (!pt.active || pt.spawnAnim < 1 || p.dead) { pt.hatchTimer = undefined; continue; }
    pt.hatchTimer = (pt.hatchTimer ?? EGG_HATCH_TIME) - dt;
    if (pt.hatchTimer > 0) continue;

    // ③ 孵化: 卵は消えて、召喚物が出る
    pt.hatchTimer = undefined;
    const s = spawnMob(egg.mob, (egg.rarity[pt.rarity] ?? pt.rarity) as Rarity, pt.x, pt.y, true);
    if (!s) continue;
    s.summonerId = "player";
    state.mobs.push(s);
    pt.summonId = s.id;
    spawnPetalFx(state, pt);
    pt.active = false;
  }
}
// ── stick(Mysterious Stick): 砂嵐を最大2体、同時に出す。stick 自体は消えず、体力もダメージも無い ──
const STICK_MAX = 2;
const STICK_LIFETIME = 45; // 砂嵐は、死ななければ45秒で消えて、すぐ出し直す
const STICK_SECOND_RELOAD: Record<string, number> = { epic: 2.5, legendary: 5.5, mythic: 8.5, ultra: 12.0, super: 36.0, unique: 15.5 };
const STICK_RARITY: Record<string, Rarity> = { epic: "rare", legendary: "epic", mythic: "legendary", ultra: "mythic", super: "ultra", unique: "ultra" };
const SANDSTORM_WANDER = 0.1; // 砂嵐チンチンなmしーたん
const SANDSTORM_PLAYER_FOLLOW = 0.6; // プレイヤーの移動と同じ向きに進む割合

function spawnSandstorm(state: GameState, pt: ActivePetal): Mob | null {
  const r = STICK_RARITY[pt.rarity];
  if (!r) return null;
  const s = spawnMob("sandstorm", r, pt.x, pt.y, true);
  if (!s) return null;
  s.summonerId = "player";
  s.summonKind = "drifter";
  s.expireAt = state.time + STICK_LIFETIME;
  state.mobs.push(s);
  return s;
}

function updateSticks(state: GameState, dt: number) {
  const { player: p } = state;
  for (const pt of p.petals) {
    if (pt.name !== "stick") continue;
    if (!pt.summonIds) pt.summonIds = [];
    if (p.dead || !pt.active) { pt.summonIds = []; pt.hatchTimer = undefined; continue; } // 砂嵐は、次の処理で消える
    // 倒された砂嵐は外す。45秒たった砂嵐は消して、すぐ出し直す
    const next: string[] = [];
    for (const id of pt.summonIds) {
      const m = frameSummonById.get(id);
      if (!m) continue;
      if (m.expireAt !== undefined && state.time >= m.expireAt) {
        m.dead = true; m.deathTimer = 0;
        const n = spawnSandstorm(state, pt);
        if (n) next.push(n.id);
        continue;
      }
      next.push(id);
    }
    pt.summonIds = next;

    // 足りない分は、セカンドリロードのあとに、まとめて出す
    if (pt.summonIds.length >= STICK_MAX) { pt.hatchTimer = undefined; continue; }
    const second = STICK_SECOND_RELOAD[pt.rarity];
    if (second === undefined || pt.spawnAnim < 1) continue;
    pt.hatchTimer = (pt.hatchTimer ?? second) - dt;
    if (pt.hatchTimer > 0) continue;
    pt.hatchTimer = undefined;
    while (pt.summonIds.length < STICK_MAX) {
      const n = spawnSandstorm(state, pt);
      if (!n) break;
      pt.summonIds.push(n.id);
    }
  }
}


function killSummon(state: GameState, s: Mob) {
  s.dead = true; s.deathTimer = DEATH_FX.DURATION; // XP・ドロップなし
  burst(state, s.x, s.y, "#ffffff", 8);
}

function updateSummons(state: GameState, dt: number) {
  const { player: p } = state;
  const summons = frameSummons;
  if (summons.length === 0) return;
  const owned = new Set<string>();
  for (const pt of p.petals) {
    if (pt.summonId) owned.add(pt.summonId);
    if (pt.summonIds) for (const id of pt.summonIds) owned.add(id);
  }


  for (const s of summons) {
    // 持ち主の卵が無い(装備を外した等)、またはプレイヤーが死んだら、静かに消す
    if (p.dead || !owned.has(s.id)) { s.dead = true; s.deathTimer = 0; continue; }
    if (s.summonKind === "drifter") {
      // 砂嵐: ターゲットを取らず、ハエのようになめらかにランダムに動く(角度は変えない)
      const t = state.time, k = (Number(s.id) || 0) * 1.7; // 個体ごとに、位相をずらす
      const w = s.speed * SANDSTORM_WANDER;
      // 周期の違うサイン波を重ねる(ゆっくりした大きな揺れ + 細かい震え)
      const ax = Math.sin(t * 0.9 + k) * 0.6 + Math.sin(t * 2.3 + k * 2.1) * 0.4 + Math.sin(t * 6.7 + k * 3.3) * 0.15;
      const ay = Math.cos(t * 1.1 + k * 1.3) * 0.6 + Math.sin(t * 2.9 + k * 2.7) * 0.4 + Math.cos(t * 7.9 + k * 3.9) * 0.15;
      s.state = "wander"; s.targetId = null;
      s.vx = ax * w + (p.intentVx ?? 0) * SANDSTORM_PLAYER_FOLLOW;
      s.vy = ay * w + (p.intentVy ?? 0) * SANDSTORM_PLAYER_FOLLOW;
      const er = s.radius * WALL_COLLISION_RADIUS_RATIO;
      s.x = clamp(s.x + (s.vx + s.knockbackVX) * dt, er, WORLD_W - er);
      s.y = clamp(s.y + (s.vy + s.knockbackVY) * dt, er, WORLD_H - er);
      const kd = Math.pow(KNOCKBACK_FRICTION_K, dt);
      s.knockbackVX *= kd; s.knockbackVY *= kd;
      continue;
    }
    

    const effR = s.radius * WALL_COLLISION_RADIUS_RATIO;
    const range = s.detectionRadius; // 索敵の範囲(中心は、召喚物ではなくプレイヤー)
    const dOwner = dist(s.x, s.y, p.x, p.y);

    // 敵の探索(プレイヤー中心の範囲で、間隔を空けて)
    let tgt = summonTarget.get(s);
    if (tgt && (tgt.dead || tgt.summonerId || dist(tgt.x, tgt.y, p.x, p.y) > range)) tgt = undefined;
    if (state.time >= s.targetLockedUntil) {
      let best: Mob | undefined, bestD = Infinity;
      for (const m of state.mobs) {
        if (m.dead || m.summonerId) continue;
        if (dist(m.x, m.y, p.x, p.y) > range) continue; // プレイヤー中心の範囲
        const d = dist(s.x, s.y, m.x, m.y);             // その中で、召喚物にいちばん近い敵
        if (d < bestD) { best = m; bestD = d; }
      }
      s.targetLockedUntil = state.time + SUMMON_RETARGET;
      if (best && hasLineOfSight(state, s.x, s.y, best.x, best.y)) tgt = best;
    }
    if (tgt) summonTarget.set(s, tgt); else summonTarget.delete(s);
    s.targetId = tgt ? tgt.id : null;
    // ノータゲ時間(0.15秒判定用)
    if (tgt || s.lastTargetSeenAt === undefined) s.lastTargetSeenAt = state.time;
    const follow = !tgt && state.time - s.lastTargetSeenAt >= SUMMON_NO_TARGET_TIME || dOwner >= SUMMON_FOLLOW_DIST;

    if (tgt) {            // ターゲットがいる間は、追従しない
      s.state = "chase";
      turnToward(s, Math.atan2(tgt.y - s.y, tgt.x - s.x), dt);
      s.vx = Math.cos(s.angle) * s.speed; s.vy = Math.sin(s.angle) * s.speed;
    } else if (follow) {  // 召喚者の方向へ近づく(途中で敵を見つけたら、上のターゲット処理が優先)
      s.state = "wander";
      turnToward(s, Math.atan2(p.y - s.y, p.x - s.x), dt);
      s.vx = Math.cos(s.angle) * s.speed; s.vy = Math.sin(s.angle) * s.speed;
    } else {              // 近くにいて、敵もいない: ゆっくりうろつく(止まらない)
      s.state = "wander";
      if (state.time >= s.nextBehaviorAt) {
        s.wanderAngle += (Math.random() - 0.5) * 2.4;          // 向きを少し変える
        s.nextBehaviorAt = state.time + 0.8 + Math.random() * 1.2;
      }
      const pull = Math.min(1, dOwner / SUMMON_FOLLOW_DIST);   // 離れるほど、プレイヤーの方へ寄る
      const toP = Math.atan2(p.y - s.y, p.x - s.x);
      const wx = Math.cos(s.wanderAngle) * (1 - pull) + Math.cos(toP) * pull;
      const wy = Math.sin(s.wanderAngle) * (1 - pull) + Math.sin(toP) * pull;
      turnToward(s, Math.atan2(wy, wx), dt);
      const v = s.speed * SUMMON_IDLE_SPEED;
      s.vx = Math.cos(s.angle) * v; s.vy = Math.sin(s.angle) * v;
    }
    s.x = clamp(s.x + (s.vx + s.knockbackVX) * dt, effR, WORLD_W - effR);
    s.y = clamp(s.y + (s.vy + s.knockbackVY) * dt, effR, WORLD_H - effR);
    const k = Math.pow(KNOCKBACK_FRICTION_K, dt);
    s.knockbackVX *= k; s.knockbackVY *= k;
    }
    }

// 召喚物と敵モブの接触(お互いに毎秒ダメージ。プレイヤーとモブの接触と同じ式)
const SUMMON_CONTACT_DPS = 0.3; // 接触ダメージの倍率(プレイヤーとモブの実効値に近い仮の値)
function updateSummonCombat(state: GameState, dt: number, q: PetalQueryData) {
  for (const s of state.mobs) {
    if (!s.summonerId || s.dead) continue;
    const sr = mobHitR(s);
    const hit = (m: Mob) => {
      if (m.dead || s.dead) return;
      if (dist(s.x, s.y, m.x, m.y) >= sr + mobHitR(m)) return;
      m.health -= s.damage * dt * SUMMON_CONTACT_DPS; m.damageFlash = 0.12;
      s.health -= m.damage * dt * SUMMON_CONTACT_DPS; s.damageFlash = 0.12;
      if (m.health <= 0) killMob(state, m); // XP とドロップは、持ち主のもの
      if (s.health <= 0) killSummon(state, s);
    };
    forEachNear(q.grid, s.x, s.y, sr + MAX_NORMAL_HITBOX_RADIUS, hit);
    for (const m of q.largeMobs) hit(m);
  }
}


// 新規追加
function killMob(state: GameState, mob: Mob) {
addTotemStack(state);
mob.dead = true; mob.deathTimer = DEATH_FX.DURATION;
state.kills++;
state.player.xp += mob.xp;
state.player.score += mob.xp;
burst(state, mob.x, mob.y, "#ffff88", 10);
// addText(state, mob.x, mob.y - 20, `+${mob.xp} XP`, "#ffdd00");

const drops = rollMobDrops(mob.name, mob.rarity);
const DROP_SPREAD_RADIUS = 50; // 複数ドロップ時に離す距離(仮、調整可)
drops.forEach((drop, i) => {
const angle = (i / drops.length) * Math.PI * 2 - Math.PI / 2; // 正N角形に配置(上から時計回り)
const ox = drops.length > 1 ? Math.cos(angle) * DROP_SPREAD_RADIUS : 0;
const oy = drops.length > 1 ? Math.sin(angle) * DROP_SPREAD_RADIUS : 0;
state.groundPetals.push(makeGroundPetal(mob.x + ox, mob.y + oy, drop));
burst(state, mob.x, mob.y, hexToRgba(RARITY_COLOR[drop.rarity], 0.85), 8, 7.5);
});
}

// ── Camera ────────────────────────────────────────────────────────────────────
function updateCamera(state: GameState, dt: number, visW: number, visH: number) {
const { player: p, camera: cam } = state;
cam.x = p.x; // カメラを花の位置にそのまま合わせる(壁の端のクランプは、下にそのまま残る)
cam.y = p.y;

// マップ境界でクランプ(ワールドの方が画面より広い場合のみ。狭ければ中央固定)
cam.x = WORLD_W > visW ? clamp(cam.x, visW / 2, WORLD_W - visW / 2) : WORLD_W / 2;
cam.y = WORLD_H > visH ? clamp(cam.y, visH / 2, WORLD_H - visH / 2) : WORLD_H / 2;
}

// ── FX ────────────────────────────────────────────────────────────────────────
function updateFx(state: GameState, dt: number) {
// 位置・不透明度は描画側(renderer.ts)でcreatedAtから都度計算するので、ここでは寿命切れの間引きだけ行う
state.floatingTexts = state.floatingTexts.filter(
ft => state.time - ft.createdAt < DAMAGE_TEXT.LIFETIME,
);
for (const pt of state.particles) {
pt.x += pt.vx * dt; pt.y += pt.vy * dt;
const friction = Math.pow(5.0, dt); // 1秒あたり速度35%まで減速(フレームレートに依存しない)
pt.vx *= friction; pt.vy *= friction;
pt.life -= dt;
}
state.particles = state.particles.filter(p => p.life > 0);
}

export const REVIVE_INVINCIBLE_SEC = 3;
export function revivePlayer(state: GameState): boolean {
const p = state.player;
if (!p.dead) return false;
p.dead = false;
p.health = p.maxHealth;
p.shield = 0;
state.totemStacks.length = 0;
p.invincibleTimer = REVIVE_INVINCIBLE_SEC;
for (const pt of p.petals) pt.retractTimer = Math.min(pt.retractTimer, 0.5);
return true;

}

// ── Main update ───────────────────────────────────────────────────────────────
export function updateGame(
state: GameState, input: InputState, dt: number,
viewW: number, viewH: number, zoom: number,
profile = false,
): UpdateStats {
const stats: UpdateStats = {
collisionChecks: 0, collisionTimeMs: 0, targetingTimeMs: 0,
mobCount: 0, normalMobCount: 0, largeMobCount: 0,
};

const tStart = profile ? performance.now() : 0;
let tLap = tStart;
const sec: string[] = [];
const lap = (name: string) => {
if (!profile) return;
const t = performance.now();
sec.push(`${name} ${(t - tLap).toFixed(1)}`);
tLap = t;
};

state.time += dt;
if (state.player.dead) {
// 死んでいる間は操作を受け付けない
input = { ...input, up: false, down: false, left: false, right: false, attack: false, defend: false };
}
  
updateAttackOrbit(state, input, dt);
  state.passives = computePassives(state.player.petals);
  updateRoot(state, dt);
  state.player.radius = PLAYER_RADIUS + (state.passives.soilRadiusAdd ?? 0); // soil: 花が大きくなる
updatePlayer(state, input, dt);
updateBots(state, dt);
lap("player");

// Petal用Grid①: モブ移動前の位置で構築(吸着・めり込み防止はこの時点の座標で十分)
const petalQuery = buildPetalQueryData(state.mobs);
updatePetals(state, dt, petalQuery);
updateBubbles(state, input);
updateMonstera(state, input, dt);
  updateEggs(state, dt);                       
  refreshSummons(state);
  updateSticks(state, dt);

updatePetalFx(state, dt);
lap("petals");


const tMobs0 = profile ? performance.now() : 0;
updateMobs(state, dt); // 索敵・視線判定・旋回・徘徊もここに含まれる(ここでモブが動く)
  updateSummons(state, dt);                    // ← 追加(壁の押し出しの前)

if (profile) stats.targetingTimeMs = performance.now() - tMobs0;
lap("mobs");

// Internal garden walls are static infinite-mass bodies.
for (let i = 0; i < COLLISION_ITERATIONS; i++) {
if (state.selectedBiome === "garden") {
for (const mob of state.mobs) {
if (!mob.dead) pushMobOutOfWalls(mob);
}
if (!state.ghost) pushPlayerOutOfWalls(state);
}
}

const tCol0 = profile ? performance.now() : 0;
lap("walls");
separateMobs(state);
if (state.selectedBiome === "garden") {
for (const mob of state.mobs) if (!mob.dead) pushMobOutOfWalls(mob);
if (!state.ghost) pushPlayerOutOfWalls(state);
}
// Petal用Grid②: モブ移動後・押し出し後の最新位置で作り直す(ダメージ判定は正確な位置が必要)
const collisionQuery = buildPetalQueryData(state.mobs);
updateCollisions(state, stats, collisionQuery);
  
  updateSummonCombat(state, dt, collisionQuery); // ← 追加

if (state.selectedBiome === "garden") {
for (const mob of state.mobs) if (!mob.dead) pushMobOutOfWalls(mob);
if (!state.ghost) pushPlayerOutOfWalls(state);
  
}
if (profile) stats.collisionTimeMs = performance.now() - tCol0;
lap("collision");
  


updateHealing(state, input, dt);
updateTotem(state, dt);

updateShield(state, dt);
updateDoTs(state, dt);
updateGroundPetals(state, dt);
updateCamera(state, dt, viewW / zoom, viewH / zoom);
updateFx(state, dt);
lap("misc");

if (profile) {
for (const m of state.mobs) {
if (m.dead) continue;
stats.mobCount++;
if (m.radius > LARGE_MOB_RADIUS_THRESHOLD) stats.largeMobCount++;
else stats.normalMobCount++;
}
}
if (profile) sec.push(`wall ${wallDebug.shape ? "輪郭" : "マス"}(${wallShapeStatus.text}) push ${wallDebug.playerPush.toFixed(1)} cut ${wallDebug.clip.toFixed(0)} petalHits ${wallDebug.petalHits}`);
if (profile) { sec.push(`total ${(performance.now() - tStart).toFixed(1)}`); stats.sections = sec.join("\n"); }

return stats;
}
  