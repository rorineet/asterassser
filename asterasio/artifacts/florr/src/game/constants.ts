export const TILE_SIZE = 936; //512
// Garden map is 120×120 tiles; world size matches exactly
export const GARDEN_MAP_COLS = 120;
export const GARDEN_MAP_ROWS = 120;
export const WORLD_W = GARDEN_MAP_COLS * TILE_SIZE; // 61440
export const WORLD_H = GARDEN_MAP_ROWS * TILE_SIZE; // 61440

export const PLAYER_SPEED_SCALE = 0.3; // 本家に合わせた、基本の移動速度の倍率。調整できる
export const PLAYER_SPEED = 220 * 8 * PLAYER_SPEED_SCALE; // The player sprite is drawn at radius × 2.15. Keep its actual visual
// diameter near 112px (about 1/4.6 of one 512px tile).
export const PLAYER_RADIUS = 52; //52
export const PLAYER_BASE_HP = 200;

// r1: player-centre to petal-centre distance. This remains 400px after
// setting the player visual diameter to ~112px. The current requested orbit
// is half the previous 400px distance.
export const PETAL_ORBIT_RADIUS = 200;
export const PETAL_ORBIT_SPEED  = 1.6;
export const PETAL_RETRACT_TIME = 1.0;  // default fallback only; per-petal uses petal.reload

// The artwork was still facing backwards after the first 90-degree correction.
// Add another 180 degrees, making the final visual offset +90 degrees.
export const MOB_FACING_OFFSET = Math.PI / 2;

export const BASE_ZOOM = 0.5;    // 触覚なしの基本のズーム(大きいほど近い)。広すぎるなら、0.2〜0.3 に上げる
export const ZOOM_OUT_SLACK = 1.0; // 引く側の余裕。1.0 は、触覚の視野より引けない。0.8 なら、20%だけ余分に引ける
export const ZOOM_IN_MAX = 2;    // 寄る側の上限(固定値)
export const ZOOM_FLOOR = 0.01;    // どんな場合でも、これ以下にはしない(安全のための下限)

export const FLORR_TILE_SIZE = 512;                         // 本家の1タイルの大きさ(本家の単位)
export const WORLD_SCALE = TILE_SIZE / FLORR_TILE_SIZE;     // 本家の距離(px)を、このゲームの距離に直す倍率(いま ≒ 1.83)

//はんて＾ー
export const MOB_HITBOX_FACTOR = 1.0; // 体の四角から出した円に掛ける倍率(全モブ共通)。小さくすると、当たり判定が小さくなる
export const MOB_HITBOX_OVERRIDE: Record<string, number> = {beetle:0.678,mantis:0.678,moth:0.678,bubble:1,soldier_termite:0.9,nazar_beetle:0.678,worker_termite:0.9,ancient_beetle:0.8,wasp:0.675,hornet:0.675,crab:0.475,shell:0.675,sandstorm:1.0,}; // モブごとの手動指定(描画の半径に対する割合)。例: { bee: 0.5 }
export const MOB_BASE_SIZE_SCALE = 0.8; // 全モブの、基本の大きさの倍率(レアリティの倍率とは別)。本家より小さいなら、1.3 などに上げる
export const MOB_SIZE_SCALE: Record<string, number> = {bubble:1.0,crab:1.33}; // モブごとの倍率(上の倍率に重なる)。例: { ladybug: 1.2 }

export type Biome =
  | "garden"
  | "desert"
  | "ocean"
  | "jungle"
  | "antHell"
  | "sewers"
  | "hel"
  | "factory";

export const BIOME_COLORS: Record<Biome, { base: string; alt: string; label: string; mapColor: string }> = {
  garden:  { base: "#5dac44", alt: "#65be4c", label: "Garden",   mapColor: "#4caf50" },
  desert:  { base: "#c8a96e", alt: "#d4b87a", label: "Desert",   mapColor: "#cddc39" },
  ocean:   { base: "#4a9fd4", alt: "#5aaee4", label: "Ocean",    mapColor: "#29b6f6" },
  jungle:  { base: "#2d6e25", alt: "#387a2e", label: "Jungle",   mapColor: "#388e3c" },
  antHell: { base: "#6b3520", alt: "#7a3e26", label: "Ant Hell", mapColor: "#8d6e63" },
  sewers:  { base: "#4a4a52", alt: "#5a5a62", label: "Sewers",   mapColor: "#78909c" },
  hel:     { base: "#8b1a2d", alt: "#a02038", label: "Hel",      mapColor: "#e53935" },
  factory: { base: "#5c5c6a", alt: "#6a6a7a", label: "Factory",  mapColor: "#90a4ae" },
};

// Biomes available to select on start screen
export const SELECTABLE_MAPS: Biome[] = ["garden", "desert", "ocean", "jungle", "hel"];

// Wall collision effective radius ratio for mobs.
export const WALL_COLLISION_RADIUS_RATIO = 1 / 3;

export type Rarity =
  | "common" | "unusual" | "rare" | "epic" | "legendary"
  | "mythic" | "ultra" | "super" | "omega" | "unique";

export const RARITY_COLOR: Record<Rarity, string> = {
common: "#7EEF6D",
unusual: "#FFE65D",
rare: "#4D52E3",
epic: "#861FDE",
legendary: "#DE1F1F",
mythic: "#1FDBDE",
ultra: "#F72A71",
super: "#2BFFA3",
omega: "#ff00ff", // ご提示リストに無かったため一旦維持。公式色が分かり次第差し替え
unique: "#555555",
};

export const RARITY_SIZE_MULT: Record<Rarity, number> = {
    common:    3, //3 
    unusual:   3.6, //3.6
    rare:      4.5, //4.5
    epic:      5.7, //5.7
    legendary: 9, //9
    mythic:    15, //15
    ultra:     24, //24 
    super:     42, //42
    omega:     72, //72
    unique:    129, //129
};

export const RARITY_HP_MULT: Record<Rarity, number> = {
  common:    1,
  unusual:   3,
  rare:      9,
  epic:      27,
  legendary: 81,
  mythic:    243,
  ultra:     729,
  super:     2187,
  omega:     6561,
  unique:    19683,
};

export const RARITY_DAMAGE_MULT: Record<Rarity, number> = {
  common:    1,
  unusual:   3,
  rare:      9,
  epic:      27,
  legendary: 81,
  mythic:    243,
  ultra:     729,
  super:     2187,
  omega:     6561,
  unique:    19683,
};

export const RARITY_LIST: Rarity[] = [
  "common","unusual","rare","epic","legendary","mythic","ultra","super","omega","unique"
];

export interface MobDef {
  file: string;
  baseHp: number;
  baseDamage: number;
  baseSpeed: number;       // scaled ×8 vs old tile size
  baseRadius: number;      // scaled ×8 vs old tile size
  detectionRadius: number; // scaled ×8 vs old tile size
  xpBase: number;
  biome: Biome[];
}

// All spatial values (baseRadius, baseSpeed, detectionRadius) are ×8 vs the tile-64 version
export const MOB_DEFS: Record<string, MobDef> = {
  "ladybug":          { file:"ladybug.svg",          baseHp:100000000,  baseDamage:0.1, baseSpeed:480,  baseRadius:160, detectionRadius:1600, xpBase:10,  biome:["garden"] },
  "dark ladybug":     { file:"dark ladybug.svg",     baseHp:160,  baseDamage:16, baseSpeed:520,  baseRadius:176, detectionRadius:1760, xpBase:18,  biome:["garden","jungle"] },
  "shiny ladybug":    { file:"shiny ladybug.svg",    baseHp:200,  baseDamage:20, baseSpeed:560,  baseRadius:176, detectionRadius:1760, xpBase:25,  biome:["garden"] },
  "bee":              { file:"bee.svg",               baseHp:60,   baseDamage:18, baseSpeed:960,  baseRadius:128, detectionRadius:2000, xpBase:15,  biome:["garden","jungle"] },
  "bumble bee":       { file:"bumble bee.svg",        baseHp:90,   baseDamage:22, baseSpeed:880,  baseRadius:144, detectionRadius:1840, xpBase:20,  biome:["garden"] },
  "hornet":           { file:"hornet.svg",            baseHp:150,  baseDamage:30, baseSpeed:1120, baseRadius:160, detectionRadius:2240, xpBase:40,  biome:["jungle","garden"] },
  "wasp":             { file:"wasp.svg",              baseHp:80,   baseDamage:25, baseSpeed:1040, baseRadius:144, detectionRadius:2080, xpBase:25,  biome:["jungle"] },
  "hel wasp":         { file:"hel wasp.svg",          baseHp:300,  baseDamage:50, baseSpeed:1200, baseRadius:176, detectionRadius:2400, xpBase:80,  biome:["hel"] },
  "spider":           { file:"spider.svg",            baseHp:200,  baseDamage:25, baseSpeed:800,  baseRadius:192, detectionRadius:1760, xpBase:35,  biome:["garden","jungle"] },
  "hel spider":       { file:"hel spider.svg",        baseHp:400,  baseDamage:45, baseSpeed:880,  baseRadius:224, detectionRadius:1920, xpBase:90,  biome:["hel"] },
  "centipede":        { file:"centipede.svg",         baseHp:500,  baseDamage:35, baseSpeed:400,  baseRadius:272, detectionRadius:1440, xpBase:80,  biome:["garden","antHell"] },
  "desert centipede": { file:"desert centipede.svg",  baseHp:600,  baseDamage:40, baseSpeed:440,  baseRadius:288, detectionRadius:1520, xpBase:100, biome:["desert"] },
  "evil centipede":   { file:"evil centipede.svg",    baseHp:800,  baseDamage:55, baseSpeed:480,  baseRadius:304, detectionRadius:1600, xpBase:130, biome:["antHell"] },
  "beetle":           { file:"beetle.svg",            baseHp:300,  baseDamage:28, baseSpeed:440,  baseRadius:240, detectionRadius:1440, xpBase:45,  biome:["desert","garden"] },
  "hel beetle":       { file:"hel beetle.svg",        baseHp:700,  baseDamage:60, baseSpeed:480,  baseRadius:272, detectionRadius:1520, xpBase:120, biome:["hel"] },
  "nazar beetle":     { file:"nazar beetle.svg",      baseHp:600,  baseDamage:45, baseSpeed:416,  baseRadius:272, detectionRadius:1480, xpBase:100, biome:["desert"] },
  "pharaoh beetle":   { file:"pharaoh beetle.svg",    baseHp:800,  baseDamage:55, baseSpeed:440,  baseRadius:288, detectionRadius:1520, xpBase:130, biome:["desert"] },
  "worker ant":       { file:"worker ant.svg",        baseHp:40,   baseDamage:8,  baseSpeed:640,  baseRadius:112, detectionRadius:1280, xpBase:6,   biome:["antHell","garden"] },
  "baby ant":         { file:"baby ant.svg",          baseHp:20,   baseDamage:5,  baseSpeed:560,  baseRadius:80,  detectionRadius:1120, xpBase:4,   biome:["antHell"] },
  "soldier ant":      { file:"soldier ant.svg",       baseHp:80,   baseDamage:15, baseSpeed:720,  baseRadius:144, detectionRadius:1440, xpBase:12,  biome:["antHell"] },
  "queen ant":        { file:"queen ant.svg",         baseHp:2000, baseDamage:80, baseSpeed:320,  baseRadius:400, detectionRadius:2400, xpBase:500, biome:["antHell"] },
  "fly":              { file:"fly.svg",               baseHp:30,   baseDamage:8,  baseSpeed:1200, baseRadius:96,  detectionRadius:1760, xpBase:8,   biome:["garden"] },
  "firefly":          { file:"firefly.svg",           baseHp:45,   baseDamage:12, baseSpeed:1120, baseRadius:112, detectionRadius:1600, xpBase:12,  biome:["jungle"] },
  "magic firefly":    { file:"magic firefly.svg",     baseHp:80,   baseDamage:18, baseSpeed:1160, baseRadius:128, detectionRadius:1680, xpBase:20,  biome:["jungle"] },
  "crab":             { file:"crab.svg",              baseHp:180,  baseDamage:22, baseSpeed:560,  baseRadius:192, detectionRadius:1360, xpBase:30,  biome:["ocean"] },
  "jellyfish":        { file:"jellyfish.svg",         baseHp:120,  baseDamage:15, baseSpeed:400,  baseRadius:176, detectionRadius:1200, xpBase:20,  biome:["ocean"] },
  "roach":            { file:"roach.svg",             baseHp:70,   baseDamage:10, baseSpeed:800,  baseRadius:128, detectionRadius:1280, xpBase:10,  biome:["sewers"] },
  "scorpion":         { file:"scorpion.svg",          baseHp:220,  baseDamage:35, baseSpeed:640,  baseRadius:192, detectionRadius:1600, xpBase:45,  biome:["desert"] },
  "mantis":           { file:"mantis.svg",            baseHp:280,  baseDamage:40, baseSpeed:960,  baseRadius:192, detectionRadius:2000, xpBase:60,  biome:["jungle"] },
  "leafbug":          { file:"leafbug.svg",           baseHp:80,   baseDamage:12, baseSpeed:680,  baseRadius:144, detectionRadius:1440, xpBase:14,  biome:["jungle","garden"] },
  "golden leafbug":   { file:"golden leafbug.svg",    baseHp:150,  baseDamage:20, baseSpeed:720,  baseRadius:160, detectionRadius:1520, xpBase:28,  biome:["jungle"] },
  "bush":             { file:"bush.svg",              baseHp:80,   baseDamage:0,  baseSpeed:0,    baseRadius:176, detectionRadius:0,    xpBase:8,   biome:["garden","jungle"] },
  "rock":             { file:"rock.svg",              baseHp:200,  baseDamage:0,  baseSpeed:0,    baseRadius:192, detectionRadius:0,    xpBase:15,  biome:["desert","garden"] },
  "cactus":           { file:"cactus.svg",            baseHp:120,  baseDamage:15, baseSpeed:0,    baseRadius:144, detectionRadius:0,    xpBase:12,  biome:["desert"] },
  "starfish":         { file:"starfish.svg",          baseHp:100,  baseDamage:12, baseSpeed:240,  baseRadius:160, detectionRadius:960,  xpBase:15,  biome:["ocean"] },
  "moth":             { file:"moth.svg",              baseHp:60,   baseDamage:10, baseSpeed:960,  baseRadius:128, detectionRadius:1600, xpBase:10,  biome:["jungle"] },
  "shell":            { file:"shell.svg",             baseHp:150,  baseDamage:10, baseSpeed:160,  baseRadius:176, detectionRadius:800,  xpBase:20,  biome:["ocean"] },
  "bubble":           { file:"bubble.svg",            baseHp:80,   baseDamage:8,  baseSpeed:320,  baseRadius:144, detectionRadius:960,  xpBase:10,  biome:["ocean"] },
  "sandstorm":        { file:"sandstorm.svg",         baseHp:300,  baseDamage:25, baseSpeed:1200, baseRadius:240, detectionRadius:1600, xpBase:60,  biome:["desert"] },
  // Newly supplied mob assets. Values are provisional until authoritative stats are provided.
  "ancient beetle":   { file:"ancient beetle.svg",    baseHp:900,  baseDamage:65, baseSpeed:380,  baseRadius:320, detectionRadius:1600, xpBase:160, biome:["desert"] },
  "ancient firefly":  { file:"ancient firefly.svg",   baseHp:120,  baseDamage:26, baseSpeed:1100, baseRadius:144, detectionRadius:1800, xpBase:35, biome:["jungle"] },
  "ancient spider":   { file:"ancient spider.svg",    baseHp:650,  baseDamage:55, baseSpeed:760,  baseRadius:240, detectionRadius:1900, xpBase:140, biome:["garden","jungle"] },
  "antlion":          { file:"antlion.svg",           baseHp:260,  baseDamage:24, baseSpeed:420,  baseRadius:208, detectionRadius:1600, xpBase:45, biome:["desert"] },
  "square":           { file:"square.svg",            baseHp:100,  baseDamage:12, baseSpeed:320,  baseRadius:144, detectionRadius:1200, xpBase:16, biome:["garden"] },
  "ant egg":          { file:"ant egg.svg",           baseHp:140,  baseDamage:0,  baseSpeed:0,   baseRadius:128, detectionRadius:0,    xpBase:18, biome:["antHell"] },
  "termite egg":      { file:"termite egg.svg",       baseHp:140,  baseDamage:0,  baseSpeed:0,   baseRadius:128, detectionRadius:0,    xpBase:18, biome:["antHell"] },
  "fire ant egg":     { file:"fire ant egg.svg",      baseHp:180,  baseDamage:0,  baseSpeed:0,   baseRadius:136, detectionRadius:0,    xpBase:24, biome:["antHell"] },
  "baby fire ant":    { file:"baby fire ant.svg",     baseHp:24,   baseDamage:6,  baseSpeed:600,  baseRadius:88,  detectionRadius:1120, xpBase:5,  biome:["antHell"] },
  "baby termite":     { file:"baby termite.svg",      baseHp:28,   baseDamage:6,  baseSpeed:500,  baseRadius:88,  detectionRadius:1120, xpBase:5,  biome:["antHell"] },
  "butterfly":        { file:"butterfly.svg",         baseHp:70,   baseDamage:10, baseSpeed:1000, baseRadius:128, detectionRadius:1800, xpBase:12, biome:["garden","jungle"] },
  "hermit crab":      { file:"hermit crab.svg",       baseHp:250,  baseDamage:30, baseSpeed:480,  baseRadius:224, detectionRadius:1400, xpBase:50, biome:["ocean"] },
  "lobster":          { file:"lobster.svg",           baseHp:340,  baseDamage:36, baseSpeed:520,  baseRadius:240, detectionRadius:1500, xpBase:65, biome:["ocean"] },
  "mecha baby ant":   { file:"mecha baby ant.svg",    baseHp:120,  baseDamage:15, baseSpeed:600,  baseRadius:128, detectionRadius:1400, xpBase:20, biome:["factory","antHell"] },
  "mecha beetle":     { file:"mecha beetle.svg",      baseHp:800,  baseDamage:70, baseSpeed:420,  baseRadius:280, detectionRadius:1700, xpBase:160, biome:["factory"] },
  "mecha hornet":     { file:"mecha hornet.svg",      baseHp:700,  baseDamage:70, baseSpeed:1200, baseRadius:240, detectionRadius:2400, xpBase:180, biome:["factory"] },
  "mecha ladybug":    { file:"mecha ladybug.svg",     baseHp:700,  baseDamage:70, baseSpeed:500,  baseRadius:240, detectionRadius:1800, xpBase:180, biome:["factory"] },
  "mecha scorpion":   { file:"mecha scorpion.svg",    baseHp:900,  baseDamage:90, baseSpeed:600,  baseRadius:280, detectionRadius:1800, xpBase:220, biome:["factory","desert"] },
  "mecha soldier ant":{ file:"mecha soldier ant.svg",baseHp:500,  baseDamage:45, baseSpeed:760,  baseRadius:208, detectionRadius:1700, xpBase:100, biome:["factory","antHell"] },
  "mecha worker ant": { file:"mecha worker ant.svg",  baseHp:300,  baseDamage:28, baseSpeed:650,  baseRadius:176, detectionRadius:1600, xpBase:60,  biome:["factory","antHell"] },
  "queen fire ant":   { file:"queen fire ant.svg",    baseHp:2400, baseDamage:95, baseSpeed:340,  baseRadius:424, detectionRadius:2600, xpBase:600, biome:["antHell"] },
  "rat":              { file:"rat.svg",               baseHp:90,   baseDamage:12, baseSpeed:900,  baseRadius:120, detectionRadius:1600, xpBase:14, biome:["sewers"] },
  "soldier fire ant": { file:"soldier fire ant.svg", baseHp:100,  baseDamage:18, baseSpeed:760,  baseRadius:152, detectionRadius:1500, xpBase:16, biome:["antHell"] },
  "soldier termite":  { file:"soldier termite.svg",  baseHp:110,  baseDamage:18, baseSpeed:680,  baseRadius:152, detectionRadius:1500, xpBase:18, biome:["antHell"] },
  "stink bug":        { file:"stink bug.svg",         baseHp:100,  baseDamage:16, baseSpeed:520,  baseRadius:160, detectionRadius:1500, xpBase:20, biome:["garden","jungle"] },
  "termite overmind": { file:"termite overmind.svg",  baseHp:3000, baseDamage:100, baseSpeed:280, baseRadius:480, detectionRadius:2800, xpBase:800, biome:["antHell"] },
  "water beetle":     { file:"water beetle.svg",      baseHp:260,  baseDamage:30, baseSpeed:440,  baseRadius:224, detectionRadius:1500, xpBase:50, biome:["ocean"] },
  "water bug":        { file:"water bug.svg",         baseHp:160,  baseDamage:20, baseSpeed:500,  baseRadius:176, detectionRadius:1400, xpBase:28, biome:["ocean"] },
  "worker fire ant":  { file:"worker fire ant.svg",   baseHp:50,   baseDamage:10, baseSpeed:680,  baseRadius:120, detectionRadius:1300, xpBase:8,  biome:["antHell"] },
  "worker termite":   { file:"worker termite.svg",    baseHp:50,   baseDamage:10, baseSpeed:600,  baseRadius:120, detectionRadius:1300, xpBase:8,  biome:["antHell"] },
 
};


export const MOB_NAMES = [...new Set(Object.keys(MOB_DEFS))].sort();

export const YIELD_CURVES: Record<number, Partial<Record<Rarity, Partial<Record<Rarity, number>>>>> = {
1: { // e.g. ant_queen->Ant Egg
common: { common: 0.6625, unusual: 0.3063 },
unusual: { common: 0.2316, unusual: 0.7684 },
rare: { unusual: 0.6967, rare: 0.3033 },
epic: { unusual: 0.0044, rare: 0.7644, epic: 0.2312 },
legendary: { rare: 0.0052, epic: 0.8966, legendary: 0.0982 },
mythic: { epic: 0.0057, legendary: 0.9789, mythic: 0.0154 },
ultra: { legendary: 0.7333, mythic: 0.2657, ultra: 0.001 },
super: { mythic: 0.5973, ultra: 0.4027 },
unique: { mythic: 0.0058, ultra: 0.9942 },
},
2: { // e.g. ant_soldier->Glass
common: { common: 0.6375, unusual: 0.1944 },
unusual: { common: 0.4204, unusual: 0.5788 },
rare: { common: 0.0002, unusual: 0.8049, rare: 0.1949 },
epic: { unusual: 0.0387, rare: 0.8154, epic: 0.1459 },
legendary: { rare: 0.0427, epic: 0.8972, legendary: 0.0601 },
mythic: { epic: 0.045, legendary: 0.9458, mythic: 0.0093 },
ultra: { legendary: 0.8301, mythic: 0.1692, ultra: 0.0006 },
super: { mythic: 0.734, ultra: 0.266 },
unique: { mythic: 0.0454, ultra: 0.9546 },
},
3: { // e.g. firefly_magic->Mana Orb
common: { common: 0.624, unusual: 0.1825 },
unusual: { common: 0.4453, unusual: 0.5533 },
rare: { common: 0.0003, unusual: 0.8165, rare: 0.1832 },
epic: { unusual: 0.0481, rare: 0.815, epic: 0.1369 },
legendary: { rare: 0.0527, epic: 0.8911, legendary: 0.0563 },
mythic: { epic: 0.0553, legendary: 0.936, mythic: 0.0086 },
ultra: { legendary: 0.8405, mythic: 0.1589, ultra: 0.0006 },
super: { mythic: 0.7493, ultra: 0.2507 },
unique: { mythic: 0.0558, ultra: 0.9442 },
},
4: { // e.g. ladybug->Light
common: { common: 0.5984, unusual: 0.1643 },
unusual: { common: 0.4846, unusual: 0.5123 },
rare: { common: 0.0008, unusual: 0.834, rare: 0.1653 },
epic: { unusual: 0.0666, rare: 0.8103, epic: 0.1232 },
legendary: { rare: 0.0722, epic: 0.8774, legendary: 0.0504 },
mythic: { epic: 0.0754, legendary: 0.9168, mythic: 0.0077 },
ultra: { legendary: 0.8563, mythic: 0.1432, ultra: 0.0005 },
super: { mythic: 0.7728, ultra: 0.2272 },
unique: { mythic: 0.076, ultra: 0.924 },
},
5: { // e.g. wasp->Missile
common: { common: 0.5708, unusual: 0.4282 },
unusual: { common: 0.1069, unusual: 0.8931 },
rare: { unusual: 0.5814, rare: 0.4186 },
epic: { unusual: 0.0003, rare: 0.6739, epic: 0.3259 },
legendary: { rare: 0.0004, epic: 0.856, legendary: 0.1437 },
mythic: { epic: 0.0004, legendary: 0.9766, mythic: 0.023 },
ultra: { legendary: 0.6279, mythic: 0.3706, ultra: 0.0015 },
super: { mythic: 0.4616, ultra: 0.5384 },
unique: { mythic: 0.0004, ultra: 0.9996 },
},
6: { // e.g. ant_hole->Shovel
common: { common: 0.539, unusual: 0.1333 },
unusual: { common: 0.5527, unusual: 0.4358 },
rare: { common: 0.0033, unusual: 0.8622, rare: 0.1345 },
epic: { unusual: 0.1145, rare: 0.7857, epic: 0.0998 },
legendary: { rare: 0.1221, epic: 0.8374, legendary: 0.0405 },
mythic: { epic: 0.1265, legendary: 0.8673, mythic: 0.0062 },
ultra: { legendary: 0.8833, mythic: 0.1163, ultra: 0.0004 },
super: { mythic: 0.8137, ultra: 0.1863 },
unique: { mythic: 0.1273, ultra: 0.8727 },
},
7: { // e.g. bumble_bee->Pollen
common: { common: 0.528, unusual: 0.4719 },
unusual: { common: 0.0778, unusual: 0.9222 },
rare: { unusual: 0.5407, rare: 0.4593 },
epic: { unusual: 0.0001, rare: 0.6395, epic: 0.3604 },
legendary: { rare: 0.0001, epic: 0.8387, legendary: 0.1612 },
mythic: { epic: 0.0002, legendary: 0.9738, mythic: 0.026 },
ultra: { legendary: 0.5901, mythic: 0.4081, ultra: 0.0018 },
super: { mythic: 0.4164, ultra: 0.5836 },
unique: { mythic: 0.0002, ultra: 0.9998 },
},
8: { // e.g. square->Square
common: { common: 0.4676, unusual: 0.5324 },
unusual: { common: 0.0478, unusual: 0.9522 },
rare: { unusual: 0.485, rare: 0.515 },
epic: { unusual: 0.0, rare: 0.5911, epic: 0.4089 },
legendary: { rare: 0.0, epic: 0.8132, legendary: 0.1868 },
mythic: { epic: 0.0, legendary: 0.9694, mythic: 0.0305 },
ultra: { legendary: 0.5377, mythic: 0.4603, ultra: 0.0021 },
super: { mythic: 0.3567, ultra: 0.6433 },
unique: { mythic: 0.0, ultra: 1.0 },
},
9: { // e.g. rock->Rock
common: { common: 0.4549, unusual: 0.1014 },
unusual: { common: 0.6133, unusual: 0.348 },
rare: { common: 0.0139, unusual: 0.8834, rare: 0.1027 },
epic: { unusual: 0.1968, rare: 0.7273, epic: 0.0758 },
legendary: { rare: 0.2066, epic: 0.7629, legendary: 0.0305 },
mythic: { epic: 0.2121, legendary: 0.7833, mythic: 0.0046 },
ultra: { legendary: 0.9111, mythic: 0.0886, ultra: 0.0003 },
super: { mythic: 0.8567, ultra: 0.1433 },
unique: { mythic: 0.2131, ultra: 0.7869 },
},
10: { // e.g. bee->Honey
common: { common: 0.3409, unusual: 0.0686 },
unusual: { common: 0.6311, unusual: 0.2473 },
rare: { common: 0.0584, unusual: 0.8719, rare: 0.0697 },
epic: { unusual: 0.3384, rare: 0.6104, epic: 0.0512 },
legendary: { rare: 0.3494, epic: 0.6301, legendary: 0.0205 },
mythic: { epic: 0.3556, legendary: 0.6413, mythic: 0.0031 },
ultra: { legendary: 0.9398, mythic: 0.06, ultra: 0.0002 },
super: { mythic: 0.9021, ultra: 0.0979 },
unique: { mythic: 0.3567, ultra: 0.6433 },
},
11: { // e.g. rock->Heavy
common: { common: 0.1915, unusual: 0.0348 },
unusual: { common: 0.5095, unusual: 0.132 },
rare: { common: 0.2428, unusual: 0.7217, rare: 0.0355 },
epic: { unusual: 0.5818, rare: 0.3923, epic: 0.0259 },
legendary: { unusual: 0.0, rare: 0.5911, epic: 0.3986, legendary: 0.0103 },
mythic: { epic: 0.5964, legendary: 0.4021, mythic: 0.0015 },
ultra: { epic: 0.0, legendary: 0.9694, mythic: 0.0304, ultra: 0.0001 },
super: { mythic: 0.9498, ultra: 0.0502 },
unique: { mythic: 0.5973, ultra: 0.4027 },
},
12: { // e.g. beetle_nazar->Ankh
common: { common: 0.1567, unusual: 0.0279 },
unusual: { common: 0.451, unusual: 0.107 },
rare: { common: 0.3222, unusual: 0.649, rare: 0.0285 },
epic: { unusual: 0.6483, rare: 0.3309, epic: 0.0208 },
legendary: { unusual: 0.0002, rare: 0.6565, epic: 0.3351, legendary: 0.0082 },
mythic: { epic: 0.6613, legendary: 0.3375, mythic: 0.0012 },
ultra: { epic: 0.0003, legendary: 0.9752, mythic: 0.0244, ultra: 0.0001 },
super: { legendary: 0.0, mythic: 0.9596, ultra: 0.0404 },
unique: { mythic: 0.6621, ultra: 0.3379 },
},
13: { // e.g. beetle_hel->Beetle Egg
common: { common: 0.0821, unusual: 0.014 },
unusual: { common: 0.2775, unusual: 0.0549 },
rare: { common: 0.5508, unusual: 0.4173, rare: 0.0143 },
epic: { common: 0.0002, unusual: 0.805, rare: 0.1843, epic: 0.0105 },
legendary: { unusual: 0.0131, rare: 0.7972, epic: 0.1855, legendary: 0.0041 },
mythic: { rare: 0.0, epic: 0.8132, legendary: 0.1862, mythic: 0.0006 },
ultra: { epic: 0.016, legendary: 0.9717, mythic: 0.0123, ultra: 0.0 },
super: { legendary: 0.002, mythic: 0.9776, ultra: 0.0204 },
unique: { mythic: 0.8137, ultra: 0.1863 },
},
14: { // e.g. beetle->Ankh
common: { common: 0.042, unusual: 0.007 },
unusual: { common: 0.1543, unusual: 0.0278 },
rare: { common: 0.6201, unusual: 0.2387, rare: 0.0072 },
epic: { common: 0.0145, unusual: 0.8828, rare: 0.0974, epic: 0.0052 },
legendary: { unusual: 0.1146, rare: 0.7856, epic: 0.0977, legendary: 0.0021 },
mythic: { rare: 0.0052, epic: 0.8966, legendary: 0.0979, mythic: 0.0003 },
ultra: { epic: 0.1265, legendary: 0.8673, mythic: 0.0062, ultra: 0.0 },
super: { legendary: 0.0449, mythic: 0.9448, ultra: 0.0103 },
unique: { mythic: 0.9021, ultra: 0.0979 },
},
15: { // e.g. rock->Moon Rock
common: { common: 0.0212, unusual: 0.0035 },
unusual: { common: 0.0814, unusual: 0.014 },
rare: { common: 0.5014, unusual: 0.128, rare: 0.0036 },
epic: { common: 0.1205, unusual: 0.8268, rare: 0.0501, epic: 0.0026 },
legendary: { unusual: 0.3385, rare: 0.6103, epic: 0.0502, legendary: 0.001 },
mythic: { rare: 0.0722, epic: 0.8774, legendary: 0.0502, mythic: 0.0002 },
ultra: { epic: 0.3556, legendary: 0.6413, mythic: 0.0031, ultra: 0.0 },
super: { legendary: 0.212, mythic: 0.7829, ultra: 0.0051 },
unique: { mythic: 0.9498, ultra: 0.0502 },
},
16: { // e.g. centipede_hel->Dark Mark (未登録モブ、参考用)
common: { common: 0.0043, unusual: 0.0007 },
unusual: { common: 0.017, unusual: 0.0028 },
rare: { common: 0.1535, unusual: 0.0271, rare: 0.0007 },
epic: { common: 0.6053, unusual: 0.3343, rare: 0.0102, epic: 0.0005 },
legendary: { common: 0.0002, unusual: 0.805, rare: 0.1843, epic: 0.0103, legendary: 0.0002 },
mythic: { unusual: 0.0, rare: 0.5911, epic: 0.3986, legendary: 0.0103, mythic: 0.0 },
ultra: { rare: 0.0, epic: 0.8132, legendary: 0.1862, mythic: 0.0006, ultra: 0.0 },
super: { legendary: 0.7333, mythic: 0.2657, ultra: 0.001 },
unique: { mythic: 0.9448, ultra: 0.0102 },
},
};

export const MOB_DROPS: Record<string, { petal: string; yield: number }[]> = {
"ladybug": [{ petal: "Light", yield: 4 }, { petal: "Rose", yield: 4 }],
"dark ladybug": [{ petal: "Dahlia", yield: 4 }, { petal: "Yin Yang", yield: 10 }],
"shiny ladybug": [{ petal: "Rose", yield: 8 }, { petal: "Dahlia", yield: 8 }, { petal: "Yggdrasil", yield: 1 }],
"bee": [{ petal: "Stinger", yield: 4 }, { petal: "Honey", yield: 10 }, { petal: "Pollen", yield: 10 }],
"bumble bee": [{ petal: "Honey", yield: 6 }, { petal: "Pollen", yield: 7 }],
"hornet": [{ petal: "Missile", yield: 4 }, { petal: "Orange", yield: 4 }, { petal: "Antennae", yield: 10 }],
"spider": [{ petal: "Faster", yield: 4 }, { petal: "Web", yield: 4 }, { petal: "Third Eye", yield: 14 }],
"centipede": [{ petal: "Leaf", yield: 11 }, { petal: "Peas", yield: 11 }],
"beetle": [{ petal: "Beetle Egg", yield: 4 }, { petal: "Ankh", yield: 14 }],
"worker ant": [{ petal: "Leaf", yield: 9 }, { petal: "Corn", yield: 9 }],
"fly": [{ petal: "Poo", yield: 4 }, { petal: "Wing", yield: 4 }, { petal: "Talisman of Evasion", yield: 10 }],
"leafbug": [{ petal: "Leaf", yield: 4 }, { petal: "Root", yield: 4 }],
"bush": [{ petal: "Cotton", yield: 4 }],
"rock": [{ petal: "Rock", yield: 9 }, { petal: "Heavy", yield: 11 }, { petal: "Moon Rock", yield: 15 }],
"square": [{ petal: "Square", yield: 8 }],
"cactus": [{ petal: "Cactus", yield: 9 }],
"baby ant": [{ petal: "Light", yield: 4 }, { petal: "Leaf", yield: 9 }, { petal: "Rice", yield: 4 }],
"soldier ant": [{ petal: "Clover", yield: 4 }, { petal: "Glass", yield: 2 }],
"queen ant": [{ petal: "Basil", yield: 2 }, { petal: "Ant Egg", yield: 1 }],
"evil centipede": [{ petal: "Iris", yield: 11 }, { petal: "Grapes", yield: 11 }],
"desert centipede": [{ petal: "Salt", yield: 9 }, { petal: "Mysterious Powder", yield: 11 }],
"scorpion": [{ petal: "Iris", yield: 4 }, { petal: "Pincer", yield: 4 }],
"soldier fire ant": [{ petal: "Yucca", yield: 2 }, { petal: "Privet Berry", yield: 2 }],
"sandstorm": [{ petal: "Sand", yield: 9 }, { petal: "Glass", yield: 10 }, { petal: "Mysterious Stick", yield: 11 }],
"bubble": [{ petal: "Air", yield: 8 }, { petal: "Bubble", yield: 4 }],
"shell": [{ petal: "Magnet", yield: 14 }, { petal: "Shell", yield: 9 }, { petal: "Pearl", yield: 4 }],
"starfish": [{ petal: "Sand", yield: 11 }, { petal: "Salt", yield: 11 }, { petal: "Starfish", yield: 4 }],
"crab": [{ petal: "Sand", yield: 11 }, { petal: "Claw", yield: 4 }],
"jellyfish": [{ petal: "Lightning", yield: 9 }, { petal: "Jelly", yield: 4 }],
"baby fire ant": [{ petal: "Light", yield: 4 }, { petal: "Yucca", yield: 10 }],
"worker fire ant": [{ petal: "Yucca", yield: 9 }, { petal: "Corn", yield: 9 }],
"queen fire ant": [{ petal: "Basil", yield: 2 }, { petal: "Ant Egg", yield: 1 }],
"ant egg": [{ petal: "Ant Egg", yield: 4 }],
"fire ant egg": [{ petal: "Ant Egg", yield: 4 }],
"mantis": [{ petal: "Peas", yield: 4 }, { petal: "Bur", yield: 4 }],
"baby termite": [{ petal: "Mysterious Relic", yield: 11 }, { petal: "Carrot", yield: 4 }],
"worker termite": [{ petal: "Mysterious Relic", yield: 11 }, { petal: "Plank", yield: 9 }],
"soldier termite": [{ petal: "Mysterious Relic", yield: 11 }, { petal: "Bone", yield: 9 }],
"termite overmind": [{ petal: "Tomato", yield: 9 }, { petal: "Mysterious Relic", yield: 1 }, { petal: "Compass", yield: 8 }],
"termite egg": [{ petal: "Ant Egg", yield: 4 }, { petal: "Amulet", yield: 11 }],
"roach": [{ petal: "Antennae", yield: 4 }, { petal: "Lotus", yield: 11 }],
"moth": [{ petal: "Wing", yield: 4 }, { petal: "Light Bulb", yield: 4 }],
"firefly": [{ petal: "Wing", yield: 4 }, { petal: "Light Bulb", yield: 4 }, { petal: "Battery", yield: 11 }],
"hel beetle": [{ petal: "Dark Mark", yield: 14 }, { petal: "Beetle Egg", yield: 13 }, { petal: "Dice", yield: 10 }],
"wasp": [{ petal: "Missile", yield: 5 }, { petal: "Antennae", yield: 6 }, { petal: "Blood Stinger", yield: 10 }],
"hel spider": [{ petal: "Dark Mark", yield: 14 }, { petal: "Third Eye", yield: 14 }, { petal: "Card", yield: 10 }],
"hel wasp": [{ petal: "Dark Mark", yield: 14 }, { petal: "Missile", yield: 5 }, { petal: "Poker Chip", yield: 10 }],
"magic firefly": [{ petal: "Mana Orb", yield: 3 }, { petal: "Battery", yield: 8 }],
"nazar beetle": [{ petal: "Beetle Egg", yield: 8 }, { petal: "Ankh", yield: 12 }, { petal: "Nazar Amulet", yield: 14 }],
};

// 新規追加
export const PLAYER_COLLECT_RADIUS_MULT = 1.3; // プレイヤー本体半径に対する収集範囲の倍率(仮、調整可)

// MOB_DROPSに書かれているwiki表記名 → petalStats.tsの内部キー
export const PETAL_NAME_TO_KEY: Record<string, string> = {
"Light": "light", "Rose": "rose", "Dahlia": "dahlia", "Yin Yang": "yin_yang",
"Stinger": "stinger", "Honey": "honey", "Pollen": "pollen", "Missile": "missile",
"Orange": "orange", "Antennae": "antennae", "Faster": "faster", "Web": "web",
"Third Eye": "third_eye", "Leaf": "leaf", "Peas": "peas", "Beetle Egg": "beetle_egg",
"Ankh": "ankh", "Corn": "corn", "Poo": "poo", "Wing": "wing",
"Talisman of Evasion": "talisman", "Root": "root", "Cotton": "cotton",
"Rock": "rock", "Heavy": "heavy", "Moon Rock": "moon_rock", "Square": "square",
"Cactus": "cactus", "Rice": "rice", "Clover": "clover", "Glass": "glass",
"Basil": "basil", "Ant Egg": "ant_egg", "Iris": "iris", "Grapes": "grapes",
"Salt": "salt", "Mysterious Powder": "mysterious_powder", "Pincer": "pincer",
"Yucca": "yucca", "Privet Berry": "privet", "Sand": "sand",
"Mysterious Stick": "stick", "Air": "air", "Bubble": "bubble", "Magnet": "magnet",
"Shell": "shell", "Pearl": "pearl", "Starfish": "starfish", "Claw": "claw",
"Lightning": "lightning", "Jelly": "jelly", "Mysterious Relic": "relic",
"Carrot": "carrot", "Plank": "plank", "Bone": "bone", "Tomato": "tomato",
"Compass": "compass", "Amulet": "amulet", "Lotus": "lotus", "Light Bulb": "bulb",
"Battery": "battery", "Dark Mark": "dark_mark", "Dice": "dice",
"Blood Stinger": "blood_stinger", "Card": "card", "Poker Chip": "chip",
"Mana Orb": "orb", "Nazar Amulet": "nazar", "Fangs": "fang", "Coral": "coral",
};

// ── ダメージ/回復テキストの表示設定(ここだけ弄ればOK) ─────────────
export const DAMAGE_TEXT = {
  ACCUMULATE_WINDOW: 0.15, // 秒。この時間内の同カテゴリ命中は数字に合算される
  LIFETIME: 0.3,           // 秒。これを過ぎると消えて、次のヒットで新しい数字が生成される
  INITIAL_RISE_SPEED: 220, // 画面px/秒、出現直後の上昇速度
  GRAVITY: 2000,           // 画面px/秒²、落下に転じる強さ(大きいほど早く落ちてくる)
  MAX_DRIFT_X: 40,         // px、出現時に左右どちらかへランダムにブレる最大量
  FADE_START: 0.6,         // 寿命(LIFETIME)の60%を過ぎたらフェード開始
  MIN_SIZE: 15,
  MAX_SIZE: 30,
  SIZE_REF_ZOOM:0.4, //ズームの文字の大きさの基準視野
  REF_DAMAGE: 3000,
  REF_SIZE: 28,
  SIZE_EXP: 0.365,
  OUTLINE_WIDTH_RATIO: 0.10,
  CATEGORY_OFFSET_X: { normal: 0, poison: -20, lightning: 20, fire: 40, heal: 0 } as Record<string, number>,
  COLORS: {
    normal:    "#ff4444",
    lightning: "#66e0ff",
    poison:    "#bb55ff",
    fire:      "#ff9933",
    heal:      "#ff66b2",
    evasion:   "#ffffff",
  } as Record<string, string>,
  OUTLINE: "#000000",
};
export const DEATH_FX = {
  DURATION: 0.15, // 消えるまでの秒数
  SCALE: 0.7,    // 最後に何倍の大きさになるか(1.0なら大きくならない)
};