import type { Rarity, Biome } from "./constants";
import type { Bot } from "./bots";
import type { Passives } from "./passives";


export interface Vec2 { x: number; y: number; }

  export interface Player {
    x: number; y: number;
    vx: number; vy: number;
    knockbackVX: number; knockbackVY: number; // モブ接触時の吹き飛び(通常の移動vx/vyとは別枠)
    health: number; maxHealth: number;
  radius: number;
  angle: number;
  invincible: boolean;
  invincibleTimer: number;
    
     intentVx?: number; intentVy?: number; // キー入力から出した「進もうとしている速度」(壁に止められても残る。砂嵐の流れる向き用)
      moveAccX?: number; moveAccY?: number; intentAccX?: number; intentAccY?: number; // 加速度(なめらかな加減速用)
    dead: boolean;
    shield: number; 
  damageFlash: number;
  xp: number; level: number; score: number;
  petals: ActivePetal[];
    eyeX?: number; eyeY?: number;   // 瞳の向き(なめらかに動く)

}

export interface ActivePetal {
  id: string;
  name: string;       // petal name key
  file: string;       // SVG file for icon
  angle: number;      // shared orbit rotation angle (always advances, even inactive)
  x: number; y: number;
  active: boolean;
  retractTimer: number;
  spawnAnim: number;  // 0→1 pop-out animation when petal reactivates
  hitEnemyIds: Set<string>;
  hitCooldowns: Map<string, number>;
  hitCounts: Map<string, number>;
  damage: number;
  heal: number;
  radius: number;
  rarity: Rarity;
  // durability / health system
  currentHealth: number;
  maxHealth: number;
  // retract/reload time (per-petal, from stats JSON)
  reload: number;
  // legacy multi-hit fields (kept for rapid-fire petals like basic)
  hitCount: number;
  hitInterval: number;
  // smooth attraction offset (lerped toward nearest mob surface)
  attractOffX: number;
  attractOffY: number;
  // canvas renderer ID (from mainRenderers.js)
  rendererId?: number;
  // special stats passthrough
  specialStats?: Record<string, number | string | boolean>;
  consumeTimer?: number;    
  // 残りセカンドリロード秒(undefinedなら出現時に初期化)
  consuming?: boolean;      
  // プレイヤー中心へ移動中
  consumeProgress?: number;
  hatchTimer?: number; // 卵が出てから孵化するまでの残り秒(セカンドリロード)
  summonId?: string;   // 卵から出ている召喚物の id(居る間は、卵はリロードを進めない)
  summonIds?: string[]; // stick が出している砂嵐の id(最大2体)
  cluster?: number;      // 固まり型の粒数(3か5)。未設定なら、固まりではない
  clusterIndex?: number; // 固まりの中の、何粒目か(0が外向き)
  // 0→1
  orbitDir?: number; // 花中心から見た軌道方向角(rad)。updatePetalsが毎フレーム更新
  damageFlash?: number; // 被弾フラッシュの残り秒数(耐久が減ると 0.12 になり、0 まで減る)

  slot?: number; // どのスロットのペタルか
  sub?: number;  // 同じスロットの、何枚目か(light など、1スロットに複数枚出るペタル用)
  popPos?: number; popVel?: number;  // 出てくる動き(ばね)。1を超えると、少し大きく出る
  pvx?: number; pvy?: number;        // 追従のばねの速度(下の3)
  spinAngle?: number;                // 自転の角度(下の2)
  nazarLeft?: number; // nazar が、あと何回ダメージを無効化できるか
  everSpawned?: boolean; // 一度でも軌道に出たか(passive が、リロード中も効くための印)
  batteryCharges?: number; batteryReadyAt?: number; // battery: 残りの電撃の回数と、次に放てる時刻(state.time)

}

export interface HealZone {
      x: number; y: number;
      radius: number;      // 回復エリアの半径
      hps: number;         // 1秒あたりの回復量
      life: number;        // 残りの秒数
      file: string; rarity: Rarity;
      petalRadius: number; // 絵の大きさ用
      age: number;         // 置いてからの経過秒(出てくるときのフェードイン用)
  vx?: number; vy?: number; // 置いた瞬間の、軌道の速度(だんだん減って止まる)


    }

// ── DoT effect ────────────────────────────────────────────────────────────────
export interface DoTEffect {
  id: string;
  targetId: string;
  damage: number;
  interval: number;
  duration: number;
  color: string;
  label: string;
  category: "poison" | "fire" | "lightning"; // ← これがあるか確認
  tickTimer: number;
  elapsed: number;
}

  export interface Mob {
  id: string;
  name: string;
  file: string;
  x: number; y: number;
  vx: number; vy: number;
  health: number; maxHealth: number;
  radius: number;
  mass: number;
  speed: number;
  damage: number;
  detectionRadius: number;
  xp: number;
  rarity: Rarity;
  angle: number; // 現在実際に向いている角度(=currentFacingAngle。旋回しながら近づく)
  wanderAngle: number; // 徘徊中の進行方向
  state: "idle" | "wander" | "chase";
  damageFlash: number;
  dead: boolean;
  deathTimer: number;
    canMove: boolean;
    knockbackVX: number; // ノックバックによる速度(通常の移動速度vx/vyとは別枠、毎フレーム減衰)
    knockbackVY: number;
    nextScanAt?: number; // この時刻までは、新しいターゲットを探さない(負荷を抑えるための間引き)
    hitScale?: number; // 当たり判定の半径 ÷ 描画の半径(body パーツの寸法から決まる)
    armorDebuff?: number; armorDebuffUntil?: number; // bur で下げられた armor の量と、効果が切れる時刻(state.time)



    
  
// ── ターゲティング ──────────────────────────────────────────
  targetId: string | null; // 現在ロックしている対象のid(プレイヤーは"player"固定、eggペタル等はそのid)
  targetLockedUntil: number; // このgameState.time以降にロックが切れる(絶対時刻)

  // ── 徘徊/行動サイクル ────────────────────────────────────────
  behaviorPhase: "moving" | "still"; // Ant型/標準型の移動⇔静止の切り替え(揺れ型は常にmoving扱い)
  nextBehaviorAt: number; // このgameState.time以降に次の行動判定を行う(絶対時刻)

  // ── 召喚ミニオン用(該当モブのみ使用) ────────────────────────
  summonerId?: string; // 召喚者(プレイヤー)のid。存在すれば召喚ミニオン扱い
    summonKind?: "drifter"; // ターゲットを取らず、ランダムに漂う召喚物(sandstorm)
    expireAt?: number;      // この gameState.time で消える(stick の砂嵐は45秒)
  lastTargetSeenAt?: number; // 最後にターゲットを持っていたgameState.time(ノータゲ0.15秒判定用)
      seq: number; // 空間ハッシュでのペア重複判定用(buildMobGridが毎フレーム採番)
    }

  // ── Ground-dropped petal (モブ死亡時に出現し、収集範囲でプレイヤーに吸い込まれる) ──
export interface GroundPetal {
id: string;
name: string;
file: string;
rarity: Rarity;
x: number; y: number;
  angle: number;
  radius: number;
  rendererId?: number;
  spawnStartAngle: number;
settleAngle: number;
spawnAnim: number;
settled: boolean;
collecting: boolean;
collectProgress: number;
}

export type DamageTextCategory = "normal" | "lightning" | "poison" | "fire" | "heal" | "evasion";


export interface FloatingText {
  id: string;
  x: number; y: number;
  value: number;
  text: string;
  category: DamageTextCategory;
  color: string;
  createdAt: number;
  mobId?: string;
  driftX: number; // 出現時に一度だけ決まる、左右ブレの最終到達量(px)
}


export interface Particle {
  id: string; x: number; y: number;
  vx: number; vy: number;
  radius: number; color: string;
  life: number; maxLife: number;
}

export interface ChatMessage {
  id: string;
  text: string;
  color: string;
  time: number;
}

export interface GameState {
player: Player;
mobs: Mob[];
groundPetals: GroundPetal[];
pendingPickups: { key: string; rarity: Rarity }[]; // 収集完了→インベントリ反映待ちのキュー(React側が毎フレーム吸い出す)
dotEffects: DoTEffect[];
   floatingTexts: FloatingText[];
  particles: Particle[];
  chatMessages: ChatMessage[];
  camera: Vec2;
  time: number;
  kills: number;
  petalFx: PetalFx[];
  lightningFx?: number[]; // 電撃の線(5つ組: x1,y1,x2,y2,経過秒。経過秒がマイナスの間は、まだ出ない)
  ringAngles: number[]; // 輪ごとの現在の角度
  zones: HealZone[];
  totemStacks: number[]; // totemの回復の残り秒数(1つが、倒した1匹ぶん)
  muteki: boolean;
  ghost: boolean;
  selectedBiome: Biome;
  speedMult: number;
  bossHpRarity: Rarity | null;
  attackOrbitMult: number;
  bots: Bot[];
  attackOrbitVel?: number;
  attackOrbitPrevTarget?: number; // 前のフレームの、軌道の目標(押した・離した瞬間を見つける用)
  antennae?: Rarity | null; // 装備中の触覚のレアリティ(無ければ null)。描画用
  disc?: Rarity | null;   // 装備中の disc のレアリティ(描画用)
  discReduce?: number;    // 接触ダメージの軽減率(0〜1)
  cutter?: Rarity | null;  // 装備中の cutter のレアリティ(描画用)
  cutterDamage?: number;   // 花のボディダメージの上乗せ
  thirdEye?: Rarity | null;       // 装備中の third_eye のレアリティ
  thirdEyeRange?: number;         // 攻撃状態の軌道の広がりの上乗せ(%)
  passives?: Passives;
  rootStacks?: number; rootTimer?: number; // root 

}

export interface PetalFx {
  x: number; y: number;
  file: string; rarity: Rarity; rendererId?: number;
  radius: number;
  age: number; // 経過秒
}

export type InputState = {
  up: boolean; down: boolean; left: boolean; right: boolean;
  attack: boolean;
  defend: boolean;
  lookX?: number; lookY?: number; // ジョイ
  moveX?: number; moveY?: number; // スティック
};

export interface UpdateStats {
  sections?: string; // デバッグ用: updateGame の区間ごとの時間
  collisionChecks: number;
  collisionTimeMs: number;
  targetingTimeMs: number;
  mobCount: number;
  normalMobCount: number;
  largeMobCount: number;
}
