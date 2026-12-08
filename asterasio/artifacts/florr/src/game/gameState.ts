import type { GameState, Player, Mob, ActivePetal ,} from "./types";
import type { Rarity, Biome } from "./constants";
import {
WORLD_W, WORLD_H, PLAYER_RADIUS, PLAYER_BASE_HP,
MOB_DEFS, RARITY_HP_MULT, RARITY_DAMAGE_MULT, RARITY_SIZE_MULT, RARITY_LIST,
MOB_DROPS, YIELD_CURVES, PETAL_NAME_TO_KEY,
MOB_HITBOX_FACTOR, MOB_HITBOX_OVERRIDE, MOB_BASE_SIZE_SCALE, MOB_SIZE_SCALE,
} from "./constants";
import type { GroundPetal, } from "./types";
import { mobAssetDiameter ,mobBodyDiameter} from "./assets";
import { PETAL_DEFS, INCLUDED_PETALS } from "./petalStats";
import type { SlotItem } from "./slotTypes";
import { petalScale } from "./petalSize";

let _id = 0;
export function uid() { return `${++_id}`; }

export function calcMass(radius: number): number {
  return Math.pow(radius, 1.5) / 15;
}
const START_PETALS_RELOAD = true;

// ── Petal radius per type (world units, ×8 vs old TILE_SIZE=64 scale) ──────────
const PETAL_RADIUS: Record<string, number> = {
  basic: 80,     light: 72,     rock: 96,      stinger: 72,   wing: 80,
  sand: 80,      rice: 80,      corn: 80,      coin: 80,      fragment: 80,
  sawblade: 104, orange: 88,    heavy: 112,    card: 80,      claw: 88,
  bone: 88,      tomato: 96,    blood_stinger: 72, bur: 80,   dice: 80,
  battery: 80,   chip: 72,      glass: 80,     domino: 80,    laser: 72,
  triangle: 80,  iris: 80,      lightning: 72, pearl: 72,     privet: 72,
  bubble: 88,    clover: 80,    bulb: 80,      cog: 80,       dust: 80,
  poo: 80,       magnet: 96,    yin_yang: 80,  powder: 80,    faster: 80,
  cactus: 96,    jelly: 88,     compass: 80,   mjolnir: 120,  soil: 88,
  plank: 80,     talisman: 80,  amulet: 80,    salt: 80,      dandelion: 80,
  basil: 80,     pincer: 88,    moon: 80,      mimic: 80,     golden_leaf: 80,
  rose: 80,      shell: 96,     lotus: 80,     cotton: 80,    rubber: 88,
  nazar: 80,     leaf: 88,      yucca: 80,     starfish: 88,  dahlia: 80,
  fang: 88,      totem: 88,     yggdrasil: 96, monstera: 80,  peas: 80,
  grapes: 80,    carrot: 80,    missile: 80,   mecha_missile: 80, cutter: 96,
  air: 80,       disc: 96,      root: 80,      shovel: 80,    sponge: 80,
  relic: 80,     antennae: 80,  bandage: 80,   third_eye: 80, corruption: 80,
  ankh: 80,      web: 96,       pollen: 72,    honey: 80,     uranium: 80,
  wax: 80,       square: 80,    ant_egg: 80,   beetle_egg: 80, magic_egg: 80,
  magic_stick: 80, stick: 80,   pharaohs_crown: 80, splitter: 80, orb: 88,
  magic_leaf: 88, magic_bubble: 88, magic_compass: 80, magic_rubber: 88,
  magic_antennae: 80, magic_chromosome: 80, magic_cactus: 96, magic_dice: 80,
  opal: 80,      magic_opal: 80, relativity: 80, magic_relativity: 80,
};
const radiusOf = (name: string) => (PETAL_RADIUS[name] ?? 80) * petalScale(name);

// ── Player heal per petal hit (HP restored each hit) ──────────────────────────
const HEAL_PETALS: Record<string, number> = {}; 

// ── Petal factory ──────────────────────────────────────────────────────────────
export type PetalTemplate = SlotItem;

export function makePetal(template: PetalTemplate, _index: number, _total: number): ActivePetal {
  const hp = template.health > 0 ? template.health : 10;
  return {
    id: uid(),
    name:   template.name,
    file:   template.file,
    angle:  0,
    x: 0, y: 0,
    active: true,
    retractTimer: 0,
    spawnAnim: 1,
    hitEnemyIds: new Set<string>(),
    hitCooldowns: new Map<string, number>(),
    hitCounts: new Map<string, number>(),
    damage: template.damage,
    heal:   template.heal ?? 0,
    radius: template.radius,
    rarity: template.rarity ?? "common",
    currentHealth: hp,
    maxHealth:     hp,
    reload:  template.reload > 0 ? template.reload : 2.5,
    hitCount:  9999999,  // health-based deactivation is primary; hitCount is a fallback
    hitInterval: 0.1,
    attractOffX: 0,
    attractOffY: 0,
    rendererId:  template.rendererId,
    specialStats: template.specialStats,
  };
}

// ── Default starting loadout ───────────────────────────────────────────────────
const DEFAULT_PETAL_TEMPLATES: PetalTemplate[] = [
  { name: 'basic', file: 'basic.svg', damage: 10, heal: 0, health: 10, reload: 2.5, radius: 80, rarity: 'common', rendererId: 0 },
  { name: 'basic', file: 'basic.svg', damage: 10, heal: 0, health: 10, reload: 2.5, radius: 80, rarity: 'common', rendererId: 0 },
  { name: 'basic', file: 'basic.svg', damage: 10, heal: 0, health: 10, reload: 2.5, radius: 80, rarity: 'common', rendererId: 0 },
  { name: 'leaf',  file: 'leaf.svg',  damage: 8,  heal: 3, health: 20, reload: 2.5, radius: 88, rarity: 'common', rendererId: 22 },
  { name: 'leaf',  file: 'leaf.svg',  damage: 8,  heal: 3, health: 20, reload: 2.5, radius: 88, rarity: 'common', rendererId: 22 },
];

function makeStartingPetals(): ActivePetal[] {
  return DEFAULT_PETAL_TEMPLATES.map((t, i) =>
    makePetal(t, i, DEFAULT_PETAL_TEMPLATES.length)
  );
}

// ── Inventory generation — all included petals × rarities × 10 ────────────────
export function generateInventory(): SlotItem[] {
  const items: SlotItem[] = [];
  for (const petalName of INCLUDED_PETALS) {
    const def = PETAL_DEFS[petalName];
    if (!def) continue;
    const radius = radiusOf(petalName);

  const heal   = HEAL_PETALS[petalName]  ?? 0;
    for (const rarity of RARITY_LIST as Rarity[]) {
      const stats = def.statsByRarity[rarity];
      if (!stats) continue;
      items.push({
          name:   petalName,
          file:   def.file,
          count: 10,
          damage: stats.damage,
          heal,
          health: stats.health,
          reload: stats.reload,
          radius,
          rarity,
          rendererId:  def.rendererId,
          specialStats: stats.specialStats as Record<string, number | string | boolean> | undefined,
        });
    }
  }
  return items;
}

export function resizePetalSlots(petals: ActivePetal[], newCount: number): ActivePetal[] {
  const clamped = Math.max(1, Math.min(10, newCount));
  if (clamped === petals.length) return petals;

  let result: ActivePetal[];
  if (clamped < petals.length) {
    result = petals.slice(0, clamped);
  } else {
    result = [...petals];
    for (let i = petals.length; i < clamped; i++) {
      result.push(makePetal(DEFAULT_PETAL_TEMPLATES[0], i, clamped));
    }
  }
  const sharedAngle = petals.length > 0 ? petals[0].angle : 0;
  return result.map(p => ({ ...p, angle: sharedAngle }));
}


// gameState.ts に新規追加(generateInventory関数の近くに追加)
export function makeInventoryItem(petalName: string, rarity: Rarity, count = 1): SlotItem | null {
const def = PETAL_DEFS[petalName];
if (!def) return null;
const stats = def.statsByRarity[rarity];
if (!stats) return null;
return {
name: petalName, file: def.file, count,
damage: stats.damage,
heal: HEAL_PETALS[petalName] ?? 0,
health: stats.health,
reload: stats.reload,
  radius: radiusOf(petalName),
rarity,
rendererId: def.rendererId,
specialStats: stats.specialStats as Record<string, number | string | boolean> | undefined,
};
}

// ── Player ────────────────────────────────────────────────────────────────────
export function createPlayer(spawnX = WORLD_W / 2, spawnY = WORLD_H / 2): Player {
    return {
      x: spawnX, y: spawnY,
      vx: 0, vy: 0,
      knockbackVX: 0, knockbackVY: 0,
      health: PLAYER_BASE_HP, maxHealth: PLAYER_BASE_HP, shield: 0,
    radius: PLAYER_RADIUS,
    angle: 0,
      invincible: false, invincibleTimer: 0, dead: false, damageFlash: 0,
    xp: 0, level: 1, score: 0,
    petals: makeStartingPetals().map((pt) =>
      START_PETALS_RELOAD && pt.reload > 0
        ? { ...pt, active: false, retractTimer: pt.reload, spawnAnim: 0 }
        : pt),  };
}

// モブの種類ごとに、最初の1回だけ計算して覚える(レアリティによらず、同じ割合)
const hitScaleCache = new Map<string, number>();
function hitScaleOf(name: string, file: string): number | undefined {
  if (MOB_HITBOX_OVERRIDE[name] !== undefined) return MOB_HITBOX_OVERRIDE[name];
  const cached = hitScaleCache.get(name);
  if (cached !== undefined) return cached;
  const art = mobAssetDiameter(name, file), body = mobBodyDiameter(name);
  if (!art || !body) return undefined; // 読み込み前なら、覚えずに、次の機会に計算する
  const v = Math.min(1, (body / art) * MOB_HITBOX_FACTOR);
  hitScaleCache.set(name, v);
  return v;
}

// ── Mob spawn ─────────────────────────────────────────────────────────────────
export function spawnMob(
  name: string,
  rarity: Rarity,
  nearX: number,
  nearY: number,
  exactPosition = false,
): Mob | null {
  const def = MOB_DEFS[name];
  if (!def) return null;

  const hpMult  = RARITY_HP_MULT[rarity];
  const dmgMult = RARITY_DAMAGE_MULT[rarity];
  const szMult  = RARITY_SIZE_MULT[rarity];

  const margin = 400;
  const angle = Math.random() * Math.PI * 2;
  const d     = 1600 + Math.random() * 1600;  // ×8 vs old 200+200
  const x = exactPosition
    ? nearX
    : Math.max(margin, Math.min(WORLD_W - margin, nearX + Math.cos(angle) * d));
  const y = exactPosition
    ? nearY
    : Math.max(margin, Math.min(WORLD_H - margin, nearY + Math.sin(angle) * d));

  // Use the supplied SVG artboard as the common-rarity size. Rarity is the
  // only multiplier; baseRadius remains a fallback for assets not loaded yet.
  const artDiameter = mobAssetDiameter(name, def.file);
  const assetRadius = (artDiameter ?? def.baseRadius * 2) / 2;
  const bodyD = mobBodyDiameter(name);
  const hitScale = hitScaleOf(name, def.file);
  const radius = Math.max(1, Math.round(assetRadius * szMult * MOB_BASE_SIZE_SCALE * (MOB_SIZE_SCALE[name] ?? 1)));

  return {
    id: uid(),
    name,
    file: def.file,
    ...(hitScale !== undefined ? { hitScale } : {}),
    x, y, vx: 0, vy: 0,
    health:    Math.round(def.baseHp     * hpMult),
    maxHealth: Math.round(def.baseHp     * hpMult),
    radius,
    mass: calcMass(radius),
    speed:     def.baseSpeed,
    damage:    Math.round(def.baseDamage * dmgMult),
    detectionRadius: def.detectionRadius,
    xp:    Math.round(def.xpBase * hpMult),
    rarity,
    angle: 0, wanderAngle: Math.random() * Math.PI * 2,
    state: "wander",
    damageFlash: 0,
    dead: false, deathTimer: 0,
    canMove: def.baseSpeed > 0,
    knockbackVX: 0, knockbackVY: 0,
    seq: 0,
    targetId: null,
    targetLockedUntil: 0,
    behaviorPhase: "moving",
    nextBehaviorAt: 0, // 0にしておくと初回フレームで即座に行動パターンが決まる
    };
}

// 新規追加(spawnMob関数の下あたりに追加)
// ── Mob drops ───────────────────────────────────────────────────────────────

// 1つの確率カーブ(レアリティ→確率)から、どのレアリティが出るかを抽選する。
// 各レアリティの確率は合計でほぼ100%になるように作られているので、
// 「そのペタル自体が出るかどうか」ではなく「出たペタルのレアリティ」を決める抽選になる。
function rollDropRarity(curve: Partial<Record<Rarity, number>>): Rarity | null {
const r = Math.random();
let cum = 0;
for (const rarity of RARITY_LIST as Rarity[]) {
const p = curve[rarity];
if (!p) continue;
cum += p;
if (r < cum) return rarity;
}
return null;
}

export interface RolledDrop { key: string; file: string; rarity: Rarity; radius: number; rendererId?: number; }

// モブ名・モブ自身のレアリティから、実際にドロップするペタル一覧を抽選する
export function rollMobDrops(mobName: string, mobRarity: Rarity): RolledDrop[] {
const entries = MOB_DROPS[mobName];
if (!entries) return [];

const drops: RolledDrop[] = [];
for (const entry of entries) {
const curve = YIELD_CURVES[entry.yield]?.[mobRarity];
if (!curve) continue;
const dropRarity = rollDropRarity(curve);
if (!dropRarity) continue;

const key = PETAL_NAME_TO_KEY[entry.petal];
if (!key) continue; // まだpetalStats.tsに無いペタル(moon_rock等追加待ち)は自然にスキップされる
  const def = PETAL_DEFS[key];
  if (!def) continue;

  drops.push({
  key, file: def.file, rarity: dropRarity,
    radius: radiusOf(key),
  rendererId: def.rendererId,
  });

}
return drops;
}

// 地面に落ちるペタル1個ぶんのオブジェクトを生成する
export function makeGroundPetal(x: number, y: number, drop: RolledDrop): GroundPetal {
const baseDownAngle = Math.PI / 2; // 下向き(canvas座標系でy+方向)
const startAngle = baseDownAngle + (Math.random() - 0.5) * 0.6;
return {
id: uid(),
name: drop.key,
file: drop.file,
  rarity: drop.rarity,
  radius: drop.radius,
  rendererId: drop.rendererId,
  x, y,
  angle: startAngle,
spawnStartAngle: startAngle,
settleAngle: ((Math.random() * 30) - 15) * (Math.PI / 180),
spawnAnim: 0,
settled: false,
collecting: false,
collectProgress: 0,
};
}

// ── Initial state ─────────────────────────────────────────────────────────────
export function createInitialGameState(
  spawnX = WORLD_W / 2,
  spawnY = WORLD_H / 2,
  selectedBiome: Biome = "garden"
): GameState {
  return {
  player: createPlayer(spawnX, spawnY),
  mobs: [],
  groundPetals: [],
  pendingPickups: [],
  dotEffects: [],
    floatingTexts: [],
    particles: [],
    chatMessages: [],
    camera: { x: spawnX, y: spawnY },
    time: 0, kills: 0, petalFx: [], ringAngles: [], zones: [], totemStacks: [],
    muteki: false,
    ghost: false,
    selectedBiome,
    speedMult: 1,
    bossHpRarity: null,
    attackOrbitMult: 1.0,
    bots: [],
  };
}

