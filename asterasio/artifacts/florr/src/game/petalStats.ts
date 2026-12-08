// AUTO-GENERATED from petal_stats_full JSON — do not edit by hand
import type { Rarity } from './constants';

export interface PetalStatEntry {
  damage: number;
  health: number;
  reload: number;
  specialStats?: Record<string, number | string | boolean>;
}

export interface PetalDef {
  name: string;
  file: string;
  notes: string;
  statsByRarity: Partial<Record<Rarity, PetalStatEntry>>;
  rendererId?: number;
}

export const PETAL_DEFS: Record<string, PetalDef> = {
  basic: {
    name: 'basic', file: 'basic.svg', notes: '',
    statsByRarity: { common: { damage: 10.0, health: 10.0, reload: 2.5 }, unusual: { damage: 30.0, health: 30.0, reload: 2.5 }, rare: { damage: 90.0, health: 90.0, reload: 2.5 }, epic: { damage: 270.0, health: 270.0, reload: 2.5 }, legendary: { damage: 810.0, health: 810.0, reload: 2.5 }, mythic: { damage: 2430.0, health: 2430.0, reload: 2.5 }, ultra: { damage: 7290.0, health: 7290.0, reload: 2.5 }, super: { damage: 21870.0, health: 21870.0, reload: 2.5 }, unique: { damage: 65610.0, health: 65610.0, reload: 2.5 }, },
    rendererId: 0,
  },
  light: {
    name: 'light', file: 'light_common.svg', notes: 'Common1粒、Unusualから2粒、Epicから3粒、Mythicから5粒(値は粒あたり)',
    statsByRarity: { common: { damage: 13.0, health: 5.0, reload: 0.8 }, unusual: { damage: 39.0, health: 15.0, reload: 0.8 }, rare: { damage: 117.0, health: 45.0, reload: 0.8 }, epic: { damage: 351.0, health: 135.0, reload: 0.8 }, legendary: { damage: 1053.0, health: 405.0, reload: 0.8 }, mythic: { damage: 3159.0, health: 1215.0, reload: 0.8 }, ultra: { damage: 9477.0, health: 3645.0, reload: 0.8 }, super: { damage: 28431.0, health: 10935.0, reload: 0.8 }, unique: { damage: 85293.0, health: 32805.0, reload: 0.8 }, },
    rendererId: 2,
  },
  rock: {
    name: 'rock', file: 'rock.svg', notes: '',
    statsByRarity: { common: { damage: 22.0, health: 30.0, reload: 3.0 }, unusual: { damage: 66.0, health: 90.0, reload: 3.0 }, rare: { damage: 198.0, health: 270.0, reload: 3.0 }, epic: { damage: 594.0, health: 810.0, reload: 3.0 }, legendary: { damage: 1782.0, health: 2430.0, reload: 3.0 }, mythic: { damage: 5346.0, health: 7290.0, reload: 3.0 }, ultra: { damage: 16038.0, health: 21870.0, reload: 3.0 }, super: { damage: 48114.0, health: 65610.0, reload: 3.0 }, unique: { damage: 144342.0, health: 196830.0, reload: 3.0 }, },
    rendererId: 3,
  },
  stinger: {
    name: 'stinger', file: 'stinger_common.svg', notes: 'Common1粒、Mythicから3粒、Ultraから5粒(値は粒あたり)',
    statsByRarity: { common: { damage: 100.0, health: 1.0, reload: 10.0 }, unusual: { damage: 300.0, health: 3.0, reload: 10.0 }, rare: { damage: 900.0, health: 9.0, reload: 10.0 }, epic: { damage: 2700.0, health: 27.0, reload: 10.0 }, legendary: { damage: 8100.0, health: 81.0, reload: 10.0 }, mythic: { damage: 24300.0, health: 243.0, reload: 10.0 }, ultra: { damage: 72900.0, health: 729.0, reload: 10.0 }, super: { damage: 218700.0, health: 2187.0, reload: 10.0 }, unique: { damage: 656100.0, health: 6561.0, reload: 10.0 }, },
    rendererId: 6,
  },
  wing: {
    name: 'wing', file: 'wing.svg', notes: '',
    statsByRarity: { common: { damage: 20.0, health: 10.0, reload: 3.0 }, unusual: { damage: 60.0, health: 30.0, reload: 3.0 }, rare: { damage: 180.0, health: 90.0, reload: 3.0 }, epic: { damage: 540.0, health: 270.0, reload: 3.0 }, legendary: { damage: 1620.0, health: 810.0, reload: 3.0 }, mythic: { damage: 4860.0, health: 2430.0, reload: 3.0 }, ultra: { damage: 14580.0, health: 7290.0, reload: 3.0 }, super: { damage: 43740.0, health: 21870.0, reload: 3.0 }, unique: { damage: 131220.0, health: 65610.0, reload: 3.0 }, },
    rendererId: 8,
  },
  sand: {
    name: 'sand', file: 'sand.svg', notes: '全レアリティ4粒構成、実ダメージは4倍',
    statsByRarity: { common: { damage: 5.0, health: 1.3, reload: 1.5 }, unusual: { damage: 15.0, health: 3.9, reload: 1.5 }, rare: { damage: 45.0, health: 11.7, reload: 1.5 }, epic: { damage: 135.0, health: 35.1, reload: 1.5 }, legendary: { damage: 405.0, health: 105.3, reload: 1.5 }, mythic: { damage: 1215.0, health: 315.9, reload: 1.5 }, ultra: { damage: 3645.0, health: 947.7, reload: 1.5 }, super: { damage: 10935.0, health: 2843.1, reload: 1.5 }, unique: { damage: 32805.0, health: 8529.3, reload: 1.5 }, },
    rendererId: 26,
  },
  rice: {
    name: 'rice', file: 'rice.svg', notes: '',
    statsByRarity: { common: { damage: 4.0, health: 1.0, reload: 0.1 }, unusual: { damage: 12.0, health: 3.0, reload: 0.1 }, rare: { damage: 36.0, health: 9.0, reload: 0.1 }, epic: { damage: 108.0, health: 27.0, reload: 0.1 }, legendary: { damage: 324.0, health: 81.0, reload: 0.1 }, mythic: { damage: 972.0, health: 243.0, reload: 0.1 }, ultra: { damage: 2916.0, health: 729.0, reload: 0.1 }, super: { damage: 8748.0, health: 2187.0, reload: 0.1 }, unique: { damage: 26244.0, health: 6561.0, reload: 0.1 }, },
    rendererId: 24,
  },
  corn: {
    name: 'corn', file: 'corn.svg', notes: '',
    statsByRarity: { common: { damage: 8.0, health: 200.0, reload: 7.0 }, unusual: { damage: 24.0, health: 600.0, reload: 7.0 }, rare: { damage: 72.0, health: 1800.0, reload: 7.0 }, epic: { damage: 216.0, health: 5400.0, reload: 7.0 }, legendary: { damage: 648.0, health: 16200.0, reload: 7.0 }, mythic: { damage: 1944.0, health: 48600.0, reload: 7.0 }, ultra: { damage: 5832.0, health: 145800.0, reload: 7.0 }, super: { damage: 17496.0, health: 437400.0, reload: 7.0 }, unique: { damage: 52488.0, health: 1312200.0, reload: 7.0 }, },
    rendererId: 25,
  },
  coin: {
    name: 'coin', file: 'coin.svg', notes: '',
    statsByRarity: { common: { damage: 15.0, health: 10.0, reload: 2.5 }, unusual: { damage: 45.0, health: 30.0, reload: 2.5 }, rare: { damage: 135.0, health: 90.0, reload: 2.5 }, epic: { damage: 405.0, health: 270.0, reload: 2.5 }, legendary: { damage: 1215.0, health: 810.0, reload: 2.5 }, mythic: { damage: 3645.0, health: 2430.0, reload: 2.5 }, ultra: { damage: 10935.0, health: 7290.0, reload: 2.5 }, super: { damage: 32805.0, health: 21870.0, reload: 2.5 }, unique: { damage: 98415.0, health: 65610.0, reload: 2.5 }, },
    rendererId: 74,
  },
  fragment: {
    name: 'fragment', file: 'fragment.svg', notes: 'Common~Mythic1粒、Ultra2粒、Superから3粒',
    statsByRarity: { common: { damage: 1.0, health: 1.0, reload: 10.0 }, unusual: { damage: 3.0, health: 3.0, reload: 10.0 }, rare: { damage: 9.0, health: 9.0, reload: 10.0 }, epic: { damage: 27.0, health: 27.0, reload: 10.0 }, legendary: { damage: 81.0, health: 81.0, reload: 10.0 }, mythic: { damage: 243.0, health: 243.0, reload: 10.0 }, ultra: { damage: 729.0, health: 729.0, reload: 10.0 }, super: { damage: 2187.0, health: 2187.0, reload: 10.0 }, unique: { damage: 6561.0, health: 6561.0, reload: 10.0 }, },
    rendererId: 83,
  },
  sawblade: {
    name: 'sawblade', file: 'sawblade.svg', notes: 'Mythicからのみ存在',
    statsByRarity: { mythic: { damage: 9720.0, health: 6075.0, reload: 2.5 }, ultra: { damage: 29160.0, health: 18225.0, reload: 2.5 }, super: { damage: 87480.0, health: 54675.0, reload: 2.5 }, unique: { damage: 262440.0, health: 164025.0, reload: 2.5 }, },
    rendererId: 82,
  },
  orange: {
    name: 'orange', file: 'orange.svg', notes: '全レアリティ3粒構成',
    statsByRarity: { common: { damage: 24.0, health: 20.0, reload: 1.5 }, unusual: { damage: 72.0, health: 60.0, reload: 1.5 }, rare: { damage: 216.0, health: 180.0, reload: 1.5 }, epic: { damage: 648.0, health: 540.0, reload: 1.5 }, legendary: { damage: 1944.0, health: 1620.0, reload: 1.5 }, mythic: { damage: 5832.0, health: 4860.0, reload: 1.5 }, ultra: { damage: 17496.0, health: 14580.0, reload: 1.5 }, super: { damage: 52488.0, health: 43740.0, reload: 1.5 }, unique: { damage: 157464.0, health: 131220.0, reload: 1.5 }, },
    rendererId: 50,
  },
  heavy: {
    name: 'heavy', file: 'heavy.svg', notes: 'Rareからのみ存在',
    statsByRarity: { rare: { damage: 117.0, health: 1350.0, reload: 10.0 }, epic: { damage: 351.0, health: 4050.0, reload: 10.0 }, legendary: { damage: 1053.0, health: 12150.0, reload: 10.0 }, mythic: { damage: 3159.0, health: 36450.0, reload: 10.0 }, ultra: { damage: 9477.0, health: 109350.0, reload: 10.0 }, super: { damage: 28431.0, health: 328050.0, reload: 10.0 }, unique: { damage: 85293.0, health: 984150.0, reload: 10.0 }, },
    rendererId: 18,
  },
  card: {
    name: 'card', file: 'card_common.svg', notes: 'Rareからのみ存在',
    statsByRarity: { rare: { damage: 115.0, health: 220.0, reload: 2.5 }, epic: { damage: 345.0, health: 660.0, reload: 2.5 }, legendary: { damage: 1035.0, health: 1980.0, reload: 2.5 }, mythic: { damage: 3105.0, health: 5940.0, reload: 2.5 }, ultra: { damage: 9315.0, health: 17820.0, reload: 2.5 }, super: { damage: 27945.0, health: 53460.0, reload: 2.5 }, unique: { damage: 83835.0, health: 160380.0, reload: 2.5 }, },
    rendererId: 76,
  },
  claw: {
    name: 'claw', file: 'claw.svg', notes: '敵HP80%以上時のみextraDamage発動。extraDamageのレアリティ倍率はdamageと同じ3倍',
    statsByRarity: { common: { damage: 5.0, health: 10.0, reload: 3.5, specialStats: {extraDamage: 100.0} }, unusual: { damage: 15.0, health: 30.0, reload: 3.5, specialStats: {extraDamage: 300.0} }, rare: { damage: 45.0, health: 90.0, reload: 3.5, specialStats: {extraDamage: 900.0} }, epic: { damage: 135.0, health: 270.0, reload: 3.5, specialStats: {extraDamage: 2700.0} }, legendary: { damage: 405.0, health: 810.0, reload: 3.5, specialStats: {extraDamage: 8100.0} }, mythic: { damage: 1215.0, health: 2430.0, reload: 3.5, specialStats: {extraDamage: 24300.0} }, ultra: { damage: 3645.0, health: 7290.0, reload: 3.5, specialStats: {extraDamage: 72900.0} }, super: { damage: 10935.0, health: 21870.0, reload: 3.5, specialStats: {extraDamage: 218700.0} }, unique: { damage: 32805.0, health: 65610.0, reload: 3.5, specialStats: {extraDamage: 656100.0} }, },
    rendererId: 35,
  },
  bone: {
    name: 'bone', file: 'bone.svg', notes: 'armorのレアリティ倍率はdamageと同じ3倍',
    statsByRarity: { common: { damage: 14.0, health: 10.0, reload: 2.5, specialStats: {armor: 10.0} }, unusual: { damage: 42.0, health: 30.0, reload: 2.5, specialStats: {armor: 30.0} }, rare: { damage: 126.0, health: 90.0, reload: 2.5, specialStats: {armor: 90.0} }, epic: { damage: 378.0, health: 270.0, reload: 2.5, specialStats: {armor: 270.0} }, legendary: { damage: 1134.0, health: 810.0, reload: 2.5, specialStats: {armor: 810.0} }, mythic: { damage: 3402.0, health: 2430.0, reload: 2.5, specialStats: {armor: 2430.0} }, ultra: { damage: 10206.0, health: 7290.0, reload: 2.5, specialStats: {armor: 7290.0} }, super: { damage: 30618.0, health: 21870.0, reload: 2.5, specialStats: {armor: 21870.0} }, unique: { damage: 91854.0, health: 65610.0, reload: 2.5, specialStats: {armor: 65610.0} }, },
    rendererId: 58,
  },
  tomato: {
    name: 'tomato', file: 'tomato.svg', notes: 'セカンドリロード1秒の間に徐々にサイズ・攻撃力が最大まで増加する',
    statsByRarity: { common: { damage: 0.0, health: 10.0, reload: 2.5 }, unusual: { damage: 0.0, health: 30.0, reload: 2.5 }, rare: { damage: 0.0, health: 90.0, reload: 2.5 }, epic: { damage: 0.0, health: 270.0, reload: 2.5 }, legendary: { damage: 0.0, health: 810.0, reload: 2.5 }, mythic: { damage: 0.0, health: 2430.0, reload: 2.5 }, ultra: { damage: 0.0, health: 7290.0, reload: 2.5 }, super: { damage: 0.0, health: 21870.0, reload: 2.5 }, unique: { damage: 0.0, health: 65610.0, reload: 2.5 }, },
    rendererId: 60,
  },
  blood_stinger: {
    name: 'blood_stinger', file: 'blood stinger_common.svg', notes: 'Common1粒、Mythicから3粒、Ultraから5粒。selfDamageのレアリティ倍率はdamageと同じ3倍',
    statsByRarity: { common: { damage: 100.0, health: 2.0, reload: 5.0, specialStats: {selfDamage: 5.0} }, unusual: { damage: 300.0, health: 6.0, reload: 5.0, specialStats: {selfDamage: 15.0} }, rare: { damage: 900.0, health: 18.0, reload: 5.0, specialStats: {selfDamage: 45.0} }, epic: { damage: 2700.0, health: 54.0, reload: 5.0, specialStats: {selfDamage: 135.0} }, legendary: { damage: 8100.0, health: 162.0, reload: 5.0, specialStats: {selfDamage: 405.0} }, mythic: { damage: 24300.0, health: 486.0, reload: 5.0, specialStats: {selfDamage: 1215.0} }, ultra: { damage: 72900.0, health: 1458.0, reload: 5.0, specialStats: {selfDamage: 3645.0} }, super: { damage: 218700.0, health: 4374.0, reload: 5.0, specialStats: {selfDamage: 10935.0} }, unique: { damage: 656100.0, health: 13122.0, reload: 5.0, specialStats: {selfDamage: 32805.0} }, },
    rendererId: 63,
  },
  bur: {
    name: 'bur', file: 'bur.svg', notes: 'ヒット相手のarmorを3秒間低下。多段ヒットしても最大1個分のみ、蓄積なし。armorDebuffのレアリティ倍率は3倍',
    statsByRarity: { common: { damage: 5.0, health: 5.0, reload: 2.0, specialStats: {armorDebuff: 1.5} }, unusual: { damage: 15.0, health: 15.0, reload: 2.0, specialStats: {armorDebuff: 4.5} }, rare: { damage: 45.0, health: 45.0, reload: 2.0, specialStats: {armorDebuff: 13.5} }, epic: { damage: 135.0, health: 135.0, reload: 2.0, specialStats: {armorDebuff: 40.5} }, legendary: { damage: 405.0, health: 405.0, reload: 2.0, specialStats: {armorDebuff: 121.5} }, mythic: { damage: 1215.0, health: 1215.0, reload: 2.0, specialStats: {armorDebuff: 364.5} }, ultra: { damage: 3645.0, health: 3645.0, reload: 2.0, specialStats: {armorDebuff: 1093.5} }, super: { damage: 10935.0, health: 10935.0, reload: 2.0, specialStats: {armorDebuff: 3280.5} }, unique: { damage: 32805.0, health: 32805.0, reload: 2.0, specialStats: {armorDebuff: 9841.5} }, },
    rendererId: 64,
  },
  dice: {
    name: 'dice', file: 'dice.svg', notes: '5%の確率でダメージ35倍。全レアリティで確率は同じ',
    statsByRarity: { common: { damage: 10.0, health: 10.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, unusual: { damage: 30.0, health: 30.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, rare: { damage: 90.0, health: 90.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, epic: { damage: 270.0, health: 270.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, legendary: { damage: 810.0, health: 810.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, mythic: { damage: 2430.0, health: 2430.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, ultra: { damage: 7290.0, health: 7290.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, super: { damage: 21870.0, health: 21870.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, unique: { damage: 65610.0, health: 65610.0, reload: 2.5, specialStats: {criticalChance: 5.0} }, },
    rendererId: 67,
  },
  battery: {
    name: 'battery', file: 'battery.svg', notes: 'HPなし。lightningDamageはアーマー無視。chargesは接触時に電撃を放つ回数(3回で壊れて再リロード)。bouncesは連鎖ヒット数、chargesは全レアリティ共通。bounces',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 12.0, bounces: 2, charges: 3} }, unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 36.0, bounces: 6, charges: 9} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 108.0, bounces: 18, charges: 27} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 324.0, bounces: 54, charges: 81} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 972.0, bounces: 162, charges: 243} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 2916.0, bounces: 486, charges: 729} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 8748.0, bounces: 1458, charges: 2187} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 26244.0, bounces: 4374, charges: 6561} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 78732.0, bounces: 13122, charges: 19683} }, },
    rendererId: 69,
  },
  chip: {
    name: 'chip', file: 'chip_common.svg', notes: '被ダメージを90%の確率で回避。全レアリティ共通',
    statsByRarity: { common: { damage: 7.0, health: 1.0, reload: 2.5, specialStats: {evasion: 90.0} }, unusual: { damage: 21.0, health: 3.0, reload: 2.5, specialStats: {evasion: 90.0} }, rare: { damage: 63.0, health: 9.0, reload: 2.5, specialStats: {evasion: 90.0} }, epic: { damage: 189.0, health: 27.0, reload: 2.5, specialStats: {evasion: 90.0} }, legendary: { damage: 567.0, health: 81.0, reload: 2.5, specialStats: {evasion: 90.0} }, mythic: { damage: 1701.0, health: 243.0, reload: 2.5, specialStats: {evasion: 90.0} }, ultra: { damage: 5103.0, health: 729.0, reload: 2.5, specialStats: {evasion: 90.0} }, super: { damage: 15309.0, health: 2187.0, reload: 2.5, specialStats: {evasion: 90.0} }, unique: { damage: 45927.0, health: 6561.0, reload: 2.5, specialStats: {evasion: 90.0} }, },
    rendererId: 75,
  },
  glass: {
    name: 'glass', file: 'glass.svg', notes: '壊れない。ヒット後1秒間は同じモブに再ヒットしない(Leech等の複数部位モブは部位ごとに判定)。軌道固定、吸い付きなし',
    statsByRarity: { common: { damage: 22.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, unusual: { damage: 66.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, rare: { damage: 198.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, epic: { damage: 594.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, legendary: { damage: 1782.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, mythic: { damage: 5346.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, ultra: { damage: 16038.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, super: { damage: 48114.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, unique: { damage: 144342.0, health: 0.0, reload: 2.5, specialStats: {hitInterval: 1.0} }, },
    rendererId: 79,
  },
  domino: {
    name: 'domino', file: 'domino.svg', notes: '0~6の数字を2回引き掛け算した値がダメージ。リロードごとに出目変化',
    statsByRarity: { common: { damage: 0.0, health: 32.0, reload: 1.0 }, unusual: { damage: 0.0, health: 96.0, reload: 1.0 }, rare: { damage: 0.0, health: 288.0, reload: 1.0 }, epic: { damage: 0.0, health: 864.0, reload: 1.0 }, legendary: { damage: 0.0, health: 2592.0, reload: 1.0 }, mythic: { damage: 0.0, health: 7776.0, reload: 1.0 }, ultra: { damage: 0.0, health: 23328.0, reload: 1.0 }, super: { damage: 0.0, health: 69984.0, reload: 1.0 }, unique: { damage: 0.0, health: 209952.0, reload: 1.0 }, },
  },
  laser: {
    name: 'laser', file: 'laser.svg', notes: '貫通レーザーを照射し続ける。レーザー部分はlightning damage、飛翔物には無効',
    statsByRarity: { common: { damage: 5.0, health: 26.6, reload: 5.0, specialStats: {lightningDamagePerSecond: 50.0} }, unusual: { damage: 15.0, health: 79.8, reload: 5.0, specialStats: {lightningDamagePerSecond: 150.0} }, rare: { damage: 45.0, health: 239.4, reload: 5.0, specialStats: {lightningDamagePerSecond: 450.0} }, epic: { damage: 135.0, health: 718.2, reload: 5.0, specialStats: {lightningDamagePerSecond: 1350.0} }, legendary: { damage: 405.0, health: 2154.6, reload: 5.0, specialStats: {lightningDamagePerSecond: 4050.0} }, mythic: { damage: 1215.0, health: 6463.8, reload: 5.0, specialStats: {lightningDamagePerSecond: 12150.0} }, ultra: { damage: 3645.0, health: 19391.4, reload: 5.0, specialStats: {lightningDamagePerSecond: 36450.0} }, super: { damage: 10935.0, health: 58174.2, reload: 5.0, specialStats: {lightningDamagePerSecond: 109350.0} }, unique: { damage: 32805.0, health: 174522.6, reload: 5.0, specialStats: {lightningDamagePerSecond: 328050.0} }, },
  },
  triangle: {
    name: 'triangle', file: 'triangle.svg', notes: '同レアリティのTriangleを装備している数だけ、装備中の全同レアTriangleの攻撃力が上昇(1個につき0.8倍分)',
    statsByRarity: { common: { damage: 0.0, health: 10.0, reload: 2.0 }, unusual: { damage: 0.0, health: 30.0, reload: 2.0 }, rare: { damage: 0.0, health: 90.0, reload: 2.0 }, epic: { damage: 0.0, health: 270.0, reload: 2.0 }, legendary: { damage: 0.0, health: 810.0, reload: 2.0 }, mythic: { damage: 0.0, health: 2430.0, reload: 2.0 }, ultra: { damage: 0.0, health: 7290.0, reload: 2.0 }, super: { damage: 0.0, health: 21870.0, reload: 2.0 }, unique: { damage: 0.0, health: 65610.0, reload: 2.0 }, },
    rendererId: 93,
  },
  iris: {
    name: 'iris', file: 'iris.svg', notes: 'poisonはアーマー貫通、3秒持続、多段ヒットでもタイマーリセットのみ蓄積なし。Unusualからのみ存在',
    statsByRarity: { unusual: { damage: 15.0, health: 15.0, reload: 4.0, specialStats: {poisonPerSecond: 70.0} }, rare: { damage: 45.0, health: 45.0, reload: 4.0, specialStats: {poisonPerSecond: 210.0} }, epic: { damage: 135.0, health: 135.0, reload: 4.0, specialStats: {poisonPerSecond: 630.0} }, legendary: { damage: 405.0, health: 405.0, reload: 4.0, specialStats: {poisonPerSecond: 1890.0} }, mythic: { damage: 1215.0, health: 1215.0, reload: 4.0, specialStats: {poisonPerSecond: 5670.0} }, ultra: { damage: 3645.0, health: 3645.0, reload: 4.0, specialStats: {poisonPerSecond: 17010.0} }, super: { damage: 10935.0, health: 10935.0, reload: 4.0, specialStats: {poisonPerSecond: 51030.0} }, unique: { damage: 32805.0, health: 32805.0, reload: 4.0, specialStats: {poisonPerSecond: 153090.0} }, },
    rendererId: 7,
  },
  lightning: {
    name: 'lightning', file: 'lightning.svg', notes: '本体ダメージなし、lightning damageはアーマー貫通。bouncesはUnusual3~Unique10まで1ずつ増加。Unusualからのみ存在',
    statsByRarity: { unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 36.0, bounces: 3} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 108.0, bounces: 9} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 324.0, bounces: 27} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 972.0, bounces: 81} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 2916.0, bounces: 243} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 8748.0, bounces: 729} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 26244.0, bounces: 2187} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {lightningDamage: 78732.0, bounces: 6561} }, },
    rendererId: 33,
  },
  pearl: {
    name: 'pearl', file: 'pearl.svg', notes: 'リロード完了後攻撃状態で少し飛んで設置される(扱いにくい)。攻撃解除で戻る。Unusualからのみ存在',
    statsByRarity: { unusual: { damage: 60.0, health: 150.0, reload: 2.5 }, rare: { damage: 180.0, health: 450.0, reload: 2.5 }, epic: { damage: 540.0, health: 1350.0, reload: 2.5 }, legendary: { damage: 1620.0, health: 4050.0, reload: 2.5 }, mythic: { damage: 4860.0, health: 12150.0, reload: 2.5 }, ultra: { damage: 14580.0, health: 36450.0, reload: 2.5 }, super: { damage: 43740.0, health: 109350.0, reload: 2.5 }, unique: { damage: 131220.0, health: 328050.0, reload: 2.5 }, },
    rendererId: 32,
  },
  privet: {
    name: 'privet', file: 'privet.svg', notes: 'ダメージなし。ヒットしたモブの毒ダメージ持続時間を延長(蓄積)。extraPoisonは全レアリティ2.0s固定。reloadはUnusual2.5s~Unique0.2sまでレアリティごとに短縮',
    statsByRarity: { unusual: { damage: 0.0, health: 0.1, reload: 2.5, specialStats: {extraPoisonSeconds: 2.0} }, rare: { damage: 0.0, health: 0.3, reload: 1.8, specialStats: {extraPoisonSeconds: 6.0} }, epic: { damage: 0.0, health: 0.9, reload: 1.2, specialStats: {extraPoisonSeconds: 18.0} }, legendary: { damage: 0.0, health: 2.7, reload: 0.9, specialStats: {extraPoisonSeconds: 54.0} }, mythic: { damage: 0.0, health: 8.1, reload: 0.8, specialStats: {extraPoisonSeconds: 162.0} }, ultra: { damage: 0.0, health: 24.3, reload: 0.4, specialStats: {extraPoisonSeconds: 486.0} }, super: { damage: 0.0, health: 72.9, reload: 0.3, specialStats: {extraPoisonSeconds: 1458.0} }, unique: { damage: 0.0, health: 218.7, reload: 0.2, specialStats: {extraPoisonSeconds: 4374.0} }, },
    rendererId: 78,
  },
  bubble: {
    name: 'bubble', file: 'bubble.svg', notes: '防御状態で破裂し反対方向へ移動。reloadはレアリティごとに短縮(Common2.0+0.7~Unique0+0.01)',
    statsByRarity: { common: { damage: 0.0, health: 1.0, reload: 2.0, specialStats: {secondReload: 0.7} }, unusual: { damage: 0.0, health: 3.0, reload: 1.8, specialStats: {secondReload: 0.6} }, rare: { damage: 0.0, health: 9.0, reload: 1.5, specialStats: {secondReload: 0.5} }, epic: { damage: 0.0, health: 27.0, reload: 1.2, specialStats: {secondReload: 0.4} }, legendary: { damage: 0.0, health: 81.0, reload: 1.0, specialStats: {secondReload: 0.3} }, mythic: { damage: 0.0, health: 243.0, reload: 0.8, specialStats: {secondReload: 0.2} }, ultra: { damage: 0.0, health: 729.0, reload: 0.5, specialStats: {secondReload: 0.1} }, super: { damage: 0.0, health: 2187.0, reload: 0.2, specialStats: {secondReload: 0.1} }, unique: { damage: 0.0, health: 6561.0, reload: 0.1, specialStats: {secondReload: 0} }, },
    rendererId: 13,
  },
  clover: {
    name: 'clover', file: 'clover.svg', notes: 'diceのcritical率やモブ湧き率を上昇。1人1つのみ装備可、湧き率効果のみ他プレイヤーと加算。luckはCommon0.1~Unique0.9まで0.1刻み',
    statsByRarity: { common: { damage: 10.0, health: 10.0, reload: 2.5, specialStats: {luck: 0.1} }, unusual: { damage: 30.0, health: 30.0, reload: 2.5, specialStats: {luck: 0.2} }, rare: { damage: 90.0, health: 90.0, reload: 2.5, specialStats: {luck: 0.3} }, epic: { damage: 270.0, health: 270.0, reload: 2.5, specialStats: {luck: 0.4} }, legendary: { damage: 810.0, health: 810.0, reload: 2.5, specialStats: {luck: 0.5} }, mythic: { damage: 2430.0, health: 2430.0, reload: 2.5, specialStats: {luck: 0.6} }, ultra: { damage: 7290.0, health: 7290.0, reload: 2.5, specialStats: {luck: 0.7} }, super: { damage: 21870.0, health: 21870.0, reload: 2.5, specialStats: {luck: 0.8} }, unique: { damage: 65610.0, health: 65610.0, reload: 2.5, specialStats: {luck: 0.9} }, },
    rendererId: 46,
  },
  bulb: {
    name: 'bulb', file: 'bulb.svg', notes: 'モブからの被発見距離を拡大(2個装備しても増えない)。radiusのレアリティ倍率はdamageと同じ3倍',
    statsByRarity: { common: { damage: 5.0, health: 10.0, reload: 1.0, specialStats: {radius: 300.0} }, unusual: { damage: 15.0, health: 30.0, reload: 1.0, specialStats: {radius: 900.0} }, rare: { damage: 45.0, health: 90.0, reload: 1.0, specialStats: {radius: 2700.0} }, epic: { damage: 135.0, health: 270.0, reload: 1.0, specialStats: {radius: 8100.0} }, legendary: { damage: 405.0, health: 810.0, reload: 1.0, specialStats: {radius: 24300.0} }, mythic: { damage: 1215.0, health: 2430.0, reload: 1.0, specialStats: {radius: 72900.0} }, ultra: { damage: 3645.0, health: 7290.0, reload: 1.0, specialStats: {radius: 218700.0} }, super: { damage: 10935.0, health: 21870.0, reload: 1.0, specialStats: {radius: 656100.0} }, unique: { damage: 32805.0, health: 65610.0, reload: 1.0, specialStats: {radius: 1968300.0} }, },
    rendererId: 55,
  },
  cog: {
    name: 'cog', file: 'cog.svg', notes: '装備するとペタルの回転がカクカクした間欠的な動きになる',
    statsByRarity: { common: { damage: 19.0, health: 13.0, reload: 2.5 }, unusual: { damage: 57.0, health: 39.0, reload: 2.5 }, rare: { damage: 171.0, health: 117.0, reload: 2.5 }, epic: { damage: 513.0, health: 351.0, reload: 2.5 }, legendary: { damage: 1539.0, health: 1053.0, reload: 2.5 }, mythic: { damage: 4617.0, health: 3159.0, reload: 2.5 }, ultra: { damage: 13851.0, health: 9477.0, reload: 2.5 }, super: { damage: 41553.0, health: 28431.0, reload: 2.5 }, unique: { damage: 124659.0, health: 85293.0, reload: 2.5 }, },
  },
  dust: {
    name: 'dust', file: 'dust.svg', notes: '全レアリティ3粒構成',
    statsByRarity: { common: { damage: 4.3, health: 1.7, reload: 0.8 }, unusual: { damage: 12.9, health: 5.1, reload: 0.8 }, rare: { damage: 38.7, health: 15.3, reload: 0.8 }, epic: { damage: 116.1, health: 45.9, reload: 0.8 }, legendary: { damage: 348.3, health: 137.7, reload: 0.8 }, mythic: { damage: 1044.9, health: 413.1, reload: 0.8 }, ultra: { damage: 3134.7, health: 1239.3, reload: 0.8 }, super: { damage: 9404.1, health: 3717.9, reload: 0.8 }, unique: { damage: 28212.3, health: 11153.7, reload: 0.8 }, },
  },
  poo: {
    name: 'poo', file: 'poo.svg', notes: 'Unusualからのみ存在。装備中のみ効果、リロード中は無効。Unusual-43.75%~Unique-100%まで段階増加',
    statsByRarity: { unusual: { damage: 15.0, health: 15.0, reload: 2.5, specialStats: {mobAggroRangeReduction: 43.75} }, rare: { damage: 45.0, health: 45.0, reload: 2.5, specialStats: {mobAggroRangeReduction: 57.81} }, epic: { damage: 135.0, health: 135.0, reload: 2.5, specialStats: {mobAggroRangeReduction: 68.36} }, legendary: { damage: 405.0, health: 405.0, reload: 2.5, specialStats: {mobAggroRangeReduction: 76.27} }, mythic: { damage: 1215.0, health: 1215.0, reload: 2.5, specialStats: {mobAggroRangeReduction: 82.2} }, ultra: { damage: 3645.0, health: 3645.0, reload: 2.5, specialStats: {mobAggroRangeReduction: 86.65} }, super: { damage: 10935.0, health: 10935.0, reload: 2.5, specialStats: {mobAggroRangeReduction: 90.5} }, unique: { damage: 32805.0, health: 32805.0, reload: 2.5, specialStats: {mobAggroRangeReduction: 100.0} }, },
    rendererId: 52,
  },
  magnet: {
    name: 'magnet', file: 'magnet.svg', notes: 'Rareからのみ存在。回収範囲拡大、重複せず1つのみ装備可。Rare240~Unique1320まで段階増加',
    statsByRarity: { rare: { damage: 9.0, health: 270.0, reload: 1.5, specialStats: {pickupRange: 240} }, epic: { damage: 27.0, health: 810.0, reload: 1.5, specialStats: {pickupRange: 720} }, legendary: { damage: 81.0, health: 2430.0, reload: 1.5, specialStats: {pickupRange: 2160} }, mythic: { damage: 243.0, health: 7290.0, reload: 1.5, specialStats: {pickupRange: 6480} }, ultra: { damage: 729.0, health: 21870.0, reload: 1.5, specialStats: {pickupRange: 19440} }, super: { damage: 2187.0, health: 65610.0, reload: 1.5, specialStats: {pickupRange: 58320} }, unique: { damage: 6561.0, health: 196830.0, reload: 1.5, specialStats: {pickupRange: 174960} }, },
    rendererId: 29,
  },
  yin_yang: {
    name: 'yin_yang', file: 'yin yang.svg', notes: 'Rareからのみ存在。装備数がペタル軌道の数になり、奇数個で軌道が反時計回りになる',
    statsByRarity: { rare: { damage: 90.0, health: 90.0, reload: 2.0 }, epic: { damage: 270.0, health: 270.0, reload: 2.0 }, legendary: { damage: 810.0, health: 810.0, reload: 2.0 }, mythic: { damage: 2430.0, health: 2430.0, reload: 2.0 }, ultra: { damage: 7290.0, health: 7290.0, reload: 2.0 }, super: { damage: 21870.0, health: 21870.0, reload: 2.0 }, unique: { damage: 65610.0, health: 65610.0, reload: 2.0 }, },
    rendererId: 19,
  },
  mysterious_powder: {
    name: 'mysterioous_powder', file: 'powder.svg', notes: 'Rareからのみ存在。移動速度上昇。Rare+75%~Unique+300%まで段階増加(Legendary/Mythicは同値+150%)',
    statsByRarity: { rare: { damage: 0.0, health: 90.0, reload: 4.0, specialStats: {movementSpeed: 75.0} }, epic: { damage: 0.0, health: 270.0, reload: 4.0, specialStats: {movementSpeed: 75.0} }, legendary: { damage: 0.0, health: 810.0, reload: 4.0, specialStats: {movementSpeed: 75.0} }, mythic: { damage: 0.0, health: 2430.0, reload: 4.0, specialStats: {movementSpeed: 75.0} }, ultra: { damage: 0.0, health: 7290.0, reload: 4.0, specialStats: {movementSpeed: 75.0} }, super: { damage: 0.0, health: 21870.0, reload: 4.0, specialStats: {movementSpeed: 75.0} }, unique: { damage: 0.0, health: 65610.0, reload: 4.0, specialStats: {movementSpeed: 75.0} }, },
    rendererId: 47,
  },
  faster: {
    name: 'faster', file: 'faster.svg', notes: 'ペタル軌道速度上昇、スタック可能。radはCommon0.5~Unique2.1まで0.2刻み',
    statsByRarity: { common: { damage: 12.0, health: 5.0, reload: 2.5, specialStats: {radPerSecond: 0.5} }, unusual: { damage: 36.0, health: 15.0, reload: 2.5, specialStats: {radPerSecond: 1.5} }, rare: { damage: 108.0, health: 45.0, reload: 2.5, specialStats: {radPerSecond: 4.5} }, epic: { damage: 324.0, health: 135.0, reload: 2.5, specialStats: {radPerSecond: 13.5} }, legendary: { damage: 972.0, health: 405.0, reload: 2.5, specialStats: {radPerSecond: 40.5} }, mythic: { damage: 2916.0, health: 1215.0, reload: 2.5, specialStats: {radPerSecond: 121.5} }, ultra: { damage: 8748.0, health: 3645.0, reload: 2.5, specialStats: {radPerSecond: 364.5} }, super: { damage: 26244.0, health: 10935.0, reload: 2.5, specialStats: {radPerSecond: 1093.5} }, unique: { damage: 78732.0, health: 32805.0, reload: 2.5, specialStats: {radPerSecond: 3280.5} }, },
    rendererId: 12,
  },
  cactus: {
    name: 'cactus', file: 'cactus.svg', notes: '装備で体力増加、スタック可能。extraHealthのレアリティ倍率は3倍',
    statsByRarity: { common: { damage: 7.0, health: 15.0, reload: 1.0, specialStats: {extraHealth: 30.0} }, unusual: { damage: 21.0, health: 45.0, reload: 1.0, specialStats: {extraHealth: 90.0} }, rare: { damage: 63.0, health: 135.0, reload: 1.0, specialStats: {extraHealth: 270.0} }, epic: { damage: 189.0, health: 405.0, reload: 1.0, specialStats: {extraHealth: 810.0} }, legendary: { damage: 567.0, health: 1215.0, reload: 1.0, specialStats: {extraHealth: 2430.0} }, mythic: { damage: 1701.0, health: 3645.0, reload: 1.0, specialStats: {extraHealth: 7290.0} }, ultra: { damage: 5103.0, health: 10935.0, reload: 1.0, specialStats: {extraHealth: 21870.0} }, super: { damage: 15309.0, health: 32805.0, reload: 1.0, specialStats: {extraHealth: 65610.0} }, unique: { damage: 45927.0, health: 98415.0, reload: 1.0, specialStats: {extraHealth: 196830.0} }, },
    rendererId: 11,
  },
  jelly: {
    name: 'jelly', file: 'jelly.svg', notes: '触れたモブを反対方向に吹き飛ばす。knockbackはCommon300~Unique120000まで非線形増加',
    statsByRarity: { common: { damage: 10.0, health: 10.0, reload: 3.0, specialStats: {knockback: 300} }, unusual: { damage: 30.0, health: 30.0, reload: 3.0, specialStats: {knockback: 900} }, rare: { damage: 90.0, health: 90.0, reload: 3.0, specialStats: {knockback: 2700} }, epic: { damage: 270.0, health: 270.0, reload: 3.0, specialStats: {knockback: 8100} }, legendary: { damage: 810.0, health: 810.0, reload: 3.0, specialStats: {knockback: 24300} }, mythic: { damage: 2430.0, health: 2430.0, reload: 3.0, specialStats: {knockback: 72900} }, ultra: { damage: 7290.0, health: 7290.0, reload: 3.0, specialStats: {knockback: 218700} }, super: { damage: 21870.0, health: 21870.0, reload: 3.0, specialStats: {knockback: 656100} }, unique: { damage: 65610.0, health: 65610.0, reload: 3.0, specialStats: {knockback: 1968300} }, },
    rendererId: 34,
  },
  compass: {
    name: 'compass', file: 'compass.svg', notes: 'Ultraからのみ存在。セカンドリロード後3秒でマップ内のSuperの方向を指す(いなければ3秒毎に回転)',
    statsByRarity: { ultra: { damage: 729.0, health: 29160.0, reload: 2.5 }, super: { damage: 2187.0, health: 87480.0, reload: 2.5 }, unique: { damage: 6561.0, health: 262440.0, reload: 2.5 }, },
    rendererId: 71,
  },
  mjolnir: {
    name: 'mjolnir', file: 'mjolnir.svg', notes: 'Uniqueのみ存在',
    statsByRarity: { unique: { damage: 0.0, health: 328050.0, reload: 8.0, specialStats: {lightningDamage: 328050.0} }, },
    rendererId: 94,
  },
  soil: {
    name: 'soil', file: 'soil.svg', notes: 'flowerRadiusで本体が大きくなり、1個につき移動速度-8%(複数装備で加算)。extraHealthはCactus等と重複可、レアリティ3倍',
    statsByRarity: { common: { damage: 10.0, health: 10.0, reload: 2.5, specialStats: {extraHealth: 50.0, flowerRadius: 10} }, unusual: { damage: 30.0, health: 30.0, reload: 2.5, specialStats: {extraHealth: 150.0, flowerRadius: 30} }, rare: { damage: 90.0, health: 90.0, reload: 2.5, specialStats: {extraHealth: 450.0, flowerRadius: 90} }, epic: { damage: 270.0, health: 270.0, reload: 2.5, specialStats: {extraHealth: 1350.0, flowerRadius: 270} }, legendary: { damage: 810.0, health: 810.0, reload: 2.5, specialStats: {extraHealth: 4050.0, flowerRadius: 810} }, mythic: { damage: 2430.0, health: 2430.0, reload: 2.5, specialStats: {extraHealth: 12150.0, flowerRadius: 2430} }, ultra: { damage: 7290.0, health: 7290.0, reload: 2.5, specialStats: {extraHealth: 36450.0, flowerRadius: 7290} }, super: { damage: 21870.0, health: 21870.0, reload: 2.5, specialStats: {extraHealth: 109350.0, flowerRadius: 21870} }, unique: { damage: 65610.0, health: 65610.0, reload: 2.5, specialStats: {extraHealth: 328050.0, flowerRadius: 65610} }, },
    rendererId: 41,
  },
  plank: {
    name: 'plank', file: 'plank.svg', notes: '飛翔物に対して通常の20倍のダメージ。当たり判定は他ペタルの2倍',
    statsByRarity: { common: { damage: 18.0, health: 15.0, reload: 2.5 }, unusual: { damage: 54.0, health: 45.0, reload: 2.5 }, rare: { damage: 162.0, health: 135.0, reload: 2.5 }, epic: { damage: 486.0, health: 405.0, reload: 2.5 }, legendary: { damage: 1458.0, health: 1215.0, reload: 2.5 }, mythic: { damage: 4374.0, health: 3645.0, reload: 2.5 }, ultra: { damage: 13122.0, health: 10935.0, reload: 2.5 }, super: { damage: 39366.0, health: 32805.0, reload: 2.5 }, unique: { damage: 118098.0, health: 98415.0, reload: 2.5 }, },
    rendererId: 59,
  },
  talisman: {
    name: 'talisman', file: 'talisman.svg', notes: '被ダメージ時に確率回避、スタック・重複可。効果は乗算合成(例: Mythic5個で1-(1-0.18)^5=63%)。Common3%~Unique27%',
    statsByRarity: { common: { damage: 14.0, health: 15.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, unusual: { damage: 42.0, health: 45.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, rare: { damage: 126.0, health: 135.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, epic: { damage: 378.0, health: 405.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, legendary: { damage: 1134.0, health: 1215.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, mythic: { damage: 3402.0, health: 3645.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, ultra: { damage: 10206.0, health: 10935.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, super: { damage: 30618.0, health: 32805.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, unique: { damage: 91854.0, health: 98415.0, reload: 2.5, specialStats: {flowerEvasion: 3.0} }, },
    rendererId: 68,
  },
  amulet: {
    name: 'amulet', file: 'amulet.svg', notes: '最大HP超過分の回復をシールドに変換。レアリティごとに+5%、Uniqueで45%',
    statsByRarity: { common: { damage: 0.0, health: 10.0, reload: 2.0, specialStats: {overhealConversion: 5} }, unusual: { damage: 0.0, health: 30.0, reload: 2.0, specialStats: {overhealConversion: 10} }, rare: { damage: 0.0, health: 90.0, reload: 2.0, specialStats: {overhealConversion: 15} }, epic: { damage: 0.0, health: 270.0, reload: 2.0, specialStats: {overhealConversion: 20} }, legendary: { damage: 0.0, health: 810.0, reload: 2.0, specialStats: {overhealConversion: 25} }, mythic: { damage: 0.0, health: 2430.0, reload: 2.0, specialStats: {overhealConversion: 30} }, ultra: { damage: 0.0, health: 7290.0, reload: 2.0, specialStats: {overhealConversion: 35} }, super: { damage: 0.0, health: 21870.0, reload: 2.0, specialStats: {overhealConversion: 40} }, unique: { damage: 0.0, health: 65610.0, reload: 2.0, specialStats: {overhealConversion: 45} }, },
    rendererId: 70,
  },
  salt: {
    name: 'salt', file: 'salt.svg', notes: '被ダメージ(飛翔物含む)を反射。スタック・重複可。Common30%~Unique110%',
    statsByRarity: { common: { damage: 10.0, health: 10.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, unusual: { damage: 30.0, health: 30.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, rare: { damage: 90.0, health: 90.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, epic: { damage: 270.0, health: 270.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, legendary: { damage: 810.0, health: 810.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, mythic: { damage: 2430.0, health: 2430.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, ultra: { damage: 7290.0, health: 7290.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, super: { damage: 21870.0, health: 21870.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, unique: { damage: 65610.0, health: 65610.0, reload: 2.5, specialStats: {damageReflection: 30.0} }, },
    rendererId: 23,
  },
  dandelion: {
    name: 'dandelion', file: 'dandelion_common.svg', notes: 'ヒットした敵の回復効果を20%減少(重複、上限100%=5発)。全レアリティでdurationと減少率30%は共通。Mythic2粒、Ultraから3粒。軌道よりやや奥に出る',
    statsByRarity: { common: { damage: 24.0, health: 24.0, reload: 1.0, specialStats: {durationSeconds: 30.0} }, unusual: { damage: 72.0, health: 72.0, reload: 1.0, specialStats: {durationSeconds: 90.0} }, rare: { damage: 216.0, health: 216.0, reload: 1.0, specialStats: {durationSeconds: 270.0} }, epic: { damage: 648.0, health: 648.0, reload: 1.0, specialStats: {durationSeconds: 810.0} }, legendary: { damage: 1944.0, health: 1944.0, reload: 1.0, specialStats: {durationSeconds: 2430.0} }, mythic: { damage: 5832.0, health: 5832.0, reload: 1.0, specialStats: {durationSeconds: 7290.0} }, ultra: { damage: 17496.0, health: 17496.0, reload: 1.0, specialStats: {durationSeconds: 21870.0} }, super: { damage: 52488.0, health: 52488.0, reload: 1.0, specialStats: {durationSeconds: 65610.0} }, unique: { damage: 157464.0, health: 157464.0, reload: 1.0, specialStats: {durationSeconds: 196830.0} }, },
    rendererId: 15,
  },
  basil: {
    name: 'basil', file: 'basil.svg', notes: 'Mythicからのみ存在。回復量バフ、スタック・重複可。Mythic+45%~Unique+60%',
    statsByRarity: { mythic: { damage: 1782.0, health: 2430.0, reload: 2.5, specialStats: {healBonus: 45.0} }, ultra: { damage: 5346.0, health: 7290.0, reload: 2.5, specialStats: {healBonus: 45.0} }, super: { damage: 16038.0, health: 21870.0, reload: 2.5, specialStats: {healBonus: 45.0} }, unique: { damage: 48114.0, health: 65610.0, reload: 2.5, specialStats: {healBonus: 45.0} }, },
    rendererId: 49,
  },
  pincer: {
    name: 'pincer', file: 'pincer.svg', notes: 'ヒットしたモブに1秒間毒ダメージ+速度-50%',
    statsByRarity: { common: { damage: 15.0, health: 15.0, reload: 2.5, specialStats: {poisonPerSecond: 60.0} }, unusual: { damage: 45.0, health: 45.0, reload: 2.5, specialStats: {poisonPerSecond: 180.0} }, rare: { damage: 135.0, health: 135.0, reload: 2.5, specialStats: {poisonPerSecond: 540.0} }, epic: { damage: 405.0, health: 405.0, reload: 2.5, specialStats: {poisonPerSecond: 1620.0} }, legendary: { damage: 1215.0, health: 1215.0, reload: 2.5, specialStats: {poisonPerSecond: 4860.0} }, mythic: { damage: 3645.0, health: 3645.0, reload: 2.5, specialStats: {poisonPerSecond: 14580.0} }, ultra: { damage: 10935.0, health: 10935.0, reload: 2.5, specialStats: {poisonPerSecond: 43740.0} }, super: { damage: 32805.0, health: 32805.0, reload: 2.5, specialStats: {poisonPerSecond: 131220.0} }, unique: { damage: 98415.0, health: 98415.0, reload: 2.5, specialStats: {poisonPerSecond: 393660.0} }, },
    rendererId: 27,
  },
  moon_rock: {
    name: 'moon_rock', file: 'moon_common.svg', notes: '直径は花の6倍、プレイヤーから独立して移動。出現中は他ペタルがMoon周囲を回る。ペタル判定、モブのターゲット対象外。cotton/lotus/sponge/poo等の効果はmoonでなく花本体に適用',
    statsByRarity: { common: { damage: 4.0, health: 5000.0, reload: 100.0 }, unusual: { damage: 12.0, health: 15000.0, reload: 100.0 }, rare: { damage: 36.0, health: 45000.0, reload: 100.0 }, epic: { damage: 108.0, health: 135000.0, reload: 100.0 }, legendary: { damage: 324.0, health: 405000.0, reload: 100.0 }, mythic: { damage: 972.0, health: 1215000.0, reload: 100.0 }, ultra: { damage: 2916.0, health: 3645000.0, reload: 100.0 }, super: { damage: 8748.0, health: 10935000.0, reload: 100.0 }, unique: { damage: 26244.0, health: 32805000.0, reload: 100.0 }, },
    rendererId: 77,
  },
  mimic: {
    name: 'mimic', file: 'mimic_any.svg', notes: '左隣のスロットのペタルをコピーする。重複不可ペタルをコピーしても効果は増えない。Ultra/Super/Uniqueのみ存在',
    statsByRarity: { ultra: { damage: 0.0, health: 0.0, reload: 2.5 }, super: { damage: 0.0, health: 0.0, reload: 2.5 }, unique: { damage: 0.0, health: 0.0, reload: 2.5 }, },
    rendererId: 84,
  },
  golden_leaf: {
    name: 'golden_leaf', file: 'golden leaf.svg', notes: 'Ultraからのみ存在。全ペタルのリロード短縮、スタック(乗算のため0にはならない)',
    statsByRarity: { ultra: { damage: 16038.0, health: 8748.0, reload: 2.5, specialStats: {petalReloadReduction: 17.5} }, super: { damage: 48114.0, health: 26244.0, reload: 2.5, specialStats: {petalReloadReduction: 17.5} }, unique: { damage: 144342.0, health: 78732.0, reload: 2.5, specialStats: {petalReloadReduction: 17.5} }, },
  },
  rose: {
    name: 'rose', file: 'rose.svg', notes: 'セカンドリロード終了時に自身を回復。healのレアリティ倍率は3倍',
    statsByRarity: { common: { damage: 5.0, health: 5.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 7.5} }, unusual: { damage: 15.0, health: 15.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 22.5} }, rare: { damage: 45.0, health: 45.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 67.5} }, epic: { damage: 135.0, health: 135.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 202.5} }, legendary: { damage: 405.0, health: 405.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 607.5} }, mythic: { damage: 1215.0, health: 1215.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 1822.5} }, ultra: { damage: 3645.0, health: 3645.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 5467.5} }, super: { damage: 10935.0, health: 10935.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 16402.5} }, unique: { damage: 32805.0, health: 32805.0, reload: 3.5, specialStats: {secondReload: 1.5, heal: 49207.5} }, },
    rendererId: 5,
  },
  shell: {
    name: 'shell', file: 'shell.svg', notes: 'セカンドリロード終了時にシールド(第2HP)回復。シールドは1秒に0.75%減衰。shieldのレアリティ倍率は3倍',
    statsByRarity: { common: { damage: 5.0, health: 25.0, reload: 2.5, specialStats: {shield: 7.0} }, unusual: { damage: 15.0, health: 75.0, reload: 2.5, specialStats: {shield: 21.0} }, rare: { damage: 45.0, health: 225.0, reload: 2.5, specialStats: {shield: 63.0} }, epic: { damage: 135.0, health: 675.0, reload: 2.5, specialStats: {shield: 189.0} }, legendary: { damage: 405.0, health: 2025.0, reload: 2.5, specialStats: {shield: 567.0} }, mythic: { damage: 1215.0, health: 6075.0, reload: 2.5, specialStats: {shield: 1701.0} }, ultra: { damage: 3645.0, health: 18225.0, reload: 2.5, specialStats: {shield: 5103.0} }, super: { damage: 10935.0, health: 54675.0, reload: 2.5, specialStats: {shield: 15309.0} }, unique: { damage: 32805.0, health: 164025.0, reload: 2.5, specialStats: {shield: 45927.0} }, },
    rendererId: 36,
  },
  lotus: {
    name: 'lotus', file: 'lotus.svg', notes: '毒ダメージのみ吸収。レアリティ倍率3倍',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 14.0} }, unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 42.0} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 126.0} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 378.0} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 1134.0} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 3402.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 10206.0} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 30618.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {poisonResistancePerSecond: 91854.0} }, },
    rendererId: 54,
  },
  cotton: {
    name: 'cotton', file: 'cotton.svg', notes: 'lotusのダメージ版。受けたダメージを吸収(シールドより先に判定、spongeより後)',
    statsByRarity: { common: { damage: 0.0, health: 2.0, reload: 1.5 }, unusual: { damage: 0.0, health: 6.0, reload: 1.5 }, rare: { damage: 0.0, health: 18.0, reload: 1.5 }, epic: { damage: 0.0, health: 54.0, reload: 1.5 }, legendary: { damage: 0.0, health: 162.0, reload: 1.5 }, mythic: { damage: 0.0, health: 486.0, reload: 1.5 }, ultra: { damage: 0.0, health: 1458.0, reload: 1.5 }, super: { damage: 0.0, health: 4374.0, reload: 1.5 }, unique: { damage: 0.0, health: 13122.0, reload: 1.5 }, },
    rendererId: 56,
  },
  rubber: {
    name: 'rubber', file: 'rubber.svg', notes: 'knockbackはレアリティごとに+0.3(Uniqueで2.7)。装備でモブ接触時の自身の吹き飛びが増加。敵のlightning damageを吸収',
    statsByRarity: { common: { damage: 1.0, health: 30.0, reload: 2.5, specialStats: {knockback: 0.9} }, unusual: { damage: 3.0, health: 90.0, reload: 2.5, specialStats: {knockback: 2.7} }, rare: { damage: 9.0, health: 270.0, reload: 2.5, specialStats: {knockback: 8.1} }, epic: { damage: 27.0, health: 810.0, reload: 2.5, specialStats: {knockback: 24.3} }, legendary: { damage: 81.0, health: 2430.0, reload: 2.5, specialStats: {knockback: 72.9} }, mythic: { damage: 243.0, health: 7290.0, reload: 2.5, specialStats: {knockback: 218.7} }, ultra: { damage: 729.0, health: 21870.0, reload: 2.5, specialStats: {knockback: 656.1} }, super: { damage: 2187.0, health: 65610.0, reload: 2.5, specialStats: {knockback: 1968.3} }, unique: { damage: 6561.0, health: 196830.0, reload: 2.5, specialStats: {knockback: 5904.9} }, },
    rendererId: 62,
  },
  nazar: {
    name: 'nazar', file: 'nazar.svg', notes: 'ダメージ無効化(3回で壊れて再リロード)、全レアリティ共通。reloadはCommon60s~Unique3.5sまで短縮',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 60.0, specialStats: {disableDamageCount: 3} }, unusual: { damage: 0.0, health: 0.0, reload: 42.0, specialStats: {disableDamageCount: 9} }, rare: { damage: 0.0, health: 0.0, reload: 29.4, specialStats: {disableDamageCount: 27} }, epic: { damage: 0.0, health: 0.0, reload: 20.6, specialStats: {disableDamageCount: 81} }, legendary: { damage: 0.0, health: 0.0, reload: 14.4, specialStats: {disableDamageCount: 243} }, mythic: { damage: 0.0, health: 0.0, reload: 10.1, specialStats: {disableDamageCount: 729} }, ultra: { damage: 0.0, health: 0.0, reload: 7.1, specialStats: {disableDamageCount: 2187} }, super: { damage: 0.0, health: 0.0, reload: 4.9, specialStats: {disableDamageCount: 6561} }, unique: { damage: 0.0, health: 0.0, reload: 3.5, specialStats: {disableDamageCount: 19683} }, },
    rendererId: 92,
  },
  leaf: {
    name: 'leaf', file: 'leaf.svg', notes: '',
    statsByRarity: { common: { damage: 16.0, health: 12.0, reload: 1.8, specialStats: {healPerSecond: 1.0} }, unusual: { damage: 48.0, health: 36.0, reload: 1.8, specialStats: {healPerSecond: 3.0} }, rare: { damage: 144.0, health: 108.0, reload: 1.8, specialStats: {healPerSecond: 9.0} }, epic: { damage: 432.0, health: 324.0, reload: 1.8, specialStats: {healPerSecond: 27.0} }, legendary: { damage: 1296.0, health: 972.0, reload: 1.8, specialStats: {healPerSecond: 81.0} }, mythic: { damage: 3888.0, health: 2916.0, reload: 1.8, specialStats: {healPerSecond: 243.0} }, ultra: { damage: 11664.0, health: 8748.0, reload: 1.8, specialStats: {healPerSecond: 729.0} }, super: { damage: 34992.0, health: 26244.0, reload: 1.8, specialStats: {healPerSecond: 2187.0} }, unique: { damage: 104976.0, health: 78732.0, reload: 1.8, specialStats: {healPerSecond: 6561.0} }, },
    rendererId: 22,
  },
  yucca: {
    name: 'yucca', file: 'yucca.svg', notes: '防御状態でのみ回復発動',
    statsByRarity: { common: { damage: 5.0, health: 10.0, reload: 2.5, specialStats: {healPerSecond: 2.0} }, unusual: { damage: 15.0, health: 30.0, reload: 2.5, specialStats: {healPerSecond: 6.0} }, rare: { damage: 45.0, health: 90.0, reload: 2.5, specialStats: {healPerSecond: 18.0} }, epic: { damage: 135.0, health: 270.0, reload: 2.5, specialStats: {healPerSecond: 54.0} }, legendary: { damage: 405.0, health: 810.0, reload: 2.5, specialStats: {healPerSecond: 162.0} }, mythic: { damage: 1215.0, health: 2430.0, reload: 2.5, specialStats: {healPerSecond: 486.0} }, ultra: { damage: 3645.0, health: 7290.0, reload: 2.5, specialStats: {healPerSecond: 1458.0} }, super: { damage: 10935.0, health: 21870.0, reload: 2.5, specialStats: {healPerSecond: 4374.0} }, unique: { damage: 32805.0, health: 65610.0, reload: 2.5, specialStats: {healPerSecond: 13122.0} }, },
    rendererId: 28,
  },
  starfish: {
    name: 'starfish', file: 'starfish.svg', notes: '自身HP75%以下の時のみ回復',
    statsByRarity: { common: { damage: 5.0, health: 7.0, reload: 1.5, specialStats: {healPerSecond: 2.3} }, unusual: { damage: 15.0, health: 21.0, reload: 1.5, specialStats: {healPerSecond: 6.9} }, rare: { damage: 45.0, health: 63.0, reload: 1.5, specialStats: {healPerSecond: 20.7} }, epic: { damage: 135.0, health: 189.0, reload: 1.5, specialStats: {healPerSecond: 62.1} }, legendary: { damage: 405.0, health: 567.0, reload: 1.5, specialStats: {healPerSecond: 186.3} }, mythic: { damage: 1215.0, health: 1701.0, reload: 1.5, specialStats: {healPerSecond: 558.9} }, ultra: { damage: 3645.0, health: 5103.0, reload: 1.5, specialStats: {healPerSecond: 1676.7} }, super: { damage: 10935.0, health: 15309.0, reload: 1.5, specialStats: {healPerSecond: 5030.1} }, unique: { damage: 32805.0, health: 45927.0, reload: 1.5, specialStats: {healPerSecond: 15090.3} }, },
    rendererId: 31,
  },
  dahlia: {
    name: 'dahlia', file: 'dahlia.svg', notes: 'Unusualからのみ存在。全レアリティ3粒、healは3粒合計・ダメージは1粒分表記',
    statsByRarity: { unusual: { damage: 5.0, health: 5.0, reload: 1.5, specialStats: {secondReload: 1.5, heal: 11.3} }, rare: { damage: 15.0, health: 15.0, reload: 1.5, specialStats: {secondReload: 1.5, heal: 33.9} }, epic: { damage: 45.0, health: 45.0, reload: 1.5, specialStats: {secondReload: 1.5, heal: 101.7} }, legendary: { damage: 135.0, health: 135.0, reload: 1.5, specialStats: {secondReload: 1.5, heal: 305.1} }, mythic: { damage: 405.0, health: 405.0, reload: 1.5, specialStats: {secondReload: 1.5, heal: 915.3} }, ultra: { damage: 1215.0, health: 1215.0, reload: 1.5, specialStats: {secondReload: 1.5, heal: 2745.9} }, super: { damage: 3645.0, health: 3645.0, reload: 1.5, specialStats: {secondReload: 1.5, heal: 8237.7} }, unique: { damage: 10935.0, health: 10935.0, reload: 1.5, specialStats: {secondReload: 1.5, heal: 24713.1} }, },
    rendererId: 38,
  },
  fang: {
    name: 'fang', file: 'fang.svg', notes: '与えたダメージの35%を回復(命中必須)。全レアリティ共通',
    statsByRarity: { common: { damage: 15.0, health: 15.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, unusual: { damage: 45.0, health: 45.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, rare: { damage: 135.0, health: 135.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, epic: { damage: 405.0, health: 405.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, legendary: { damage: 1215.0, health: 1215.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, mythic: { damage: 3645.0, health: 3645.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, ultra: { damage: 10935.0, health: 10935.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, super: { damage: 32805.0, health: 32805.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, unique: { damage: 98415.0, health: 98415.0, reload: 3.5, specialStats: {damageToHeal: 35.0} }, },
    rendererId: 42,
  },
  totem: {
    name: 'totem', file: 'totem.svg', notes: 'Unusualからのみ存在。モブ討伐ごとに10秒間回復効果、効果は積み重ね可(古いものから消滅)。自身の攻撃/召喚物での撃破が条件',
    statsByRarity: { unusual: { damage: 30.0, health: 30.0, reload: 2.5, specialStats: {healPerSecond: 3.0} }, rare: { damage: 90.0, health: 90.0, reload: 2.5, specialStats: {healPerSecond: 9.0} }, epic: { damage: 270.0, health: 270.0, reload: 2.5, specialStats: {healPerSecond: 27.0} }, legendary: { damage: 810.0, health: 810.0, reload: 2.5, specialStats: {healPerSecond: 81.0} }, mythic: { damage: 2430.0, health: 2430.0, reload: 2.5, specialStats: {healPerSecond: 243.0} }, ultra: { damage: 7290.0, health: 7290.0, reload: 2.5, specialStats: {healPerSecond: 729.0} }, super: { damage: 21870.0, health: 21870.0, reload: 2.5, specialStats: {healPerSecond: 2187.0} }, unique: { damage: 65610.0, health: 65610.0, reload: 2.5, specialStats: {healPerSecond: 6561.0} }, },
    rendererId: 61,
  },
  yggdrasil: {
    name: 'yggdrasil', file: 'yggdrasil.svg', notes: 'Legendaryからのみ存在。セカンドリロード終了時、近くの死んだ花を蘇生。reloadはLegendary20.0+0.5~Unique0.5+0.5まで短縮',
    statsByRarity: { legendary: { damage: 0.0, health: 810.0, reload: 2.5 }, mythic: { damage: 0.0, health: 2430.0, reload: 2.5 }, ultra: { damage: 0.0, health: 7290.0, reload: 2.5 }, super: { damage: 0.0, health: 21870.0, reload: 2.5 }, unique: { damage: 0.0, health: 65610.0, reload: 2.5 }, },
    rendererId: 30,
  },
  monstera: {
    name: 'monstera', file: 'monstera.svg', notes: 'セカンドリロード終了状態で攻撃/防御状態で設置可、複数設置可、周囲プレイヤーも回復(当たり判定の10倍のエリア)。7秒で消滅',
    statsByRarity: { common: { damage: 0.0, health: 6075.0, reload: 2.5, specialStats: {healPerSecond: 121.5} }, unusual: { damage: 0.0, health: 18225.0, reload: 2.5, specialStats: {healPerSecond: 364.5} }, rare: { damage: 0.0, health: 54675.0, reload: 2.5, specialStats: {healPerSecond: 1093.5} }, epic: { damage: 0.0, health: 164025.0, reload: 2.5, specialStats: {healPerSecond: 3280.5} }, legendary: { damage: 0.0, health: 492075.0, reload: 2.5, specialStats: {healPerSecond: 9841.5} }, mythic: { damage: 0.0, health: 1476225.0, reload: 2.5, specialStats: {healPerSecond: 29524.5} }, ultra: { damage: 0.0, health: 4428675.0, reload: 2.5, specialStats: {healPerSecond: 88573.5} }, super: { damage: 0.0, health: 13286025.0, reload: 2.5, specialStats: {healPerSecond: 265720.5} }, unique: { damage: 0.0, health: 39858075.0, reload: 2.5, specialStats: {healPerSecond: 797161.5} }, },
  },
  peas: {
    name: 'peas', file: 'peas.svg', notes: '発射物系。全レアリティ4粒、ダメージは1粒分表記。セカンドリロード後、攻撃/防御状態で4方向十字に同時発射',
    statsByRarity: { common: { damage: 15.0, health: 5.0, reload: 2.5 }, unusual: { damage: 45.0, health: 15.0, reload: 2.5 }, rare: { damage: 135.0, health: 45.0, reload: 2.5 }, epic: { damage: 405.0, health: 135.0, reload: 2.5 }, legendary: { damage: 1215.0, health: 405.0, reload: 2.5 }, mythic: { damage: 3645.0, health: 1215.0, reload: 2.5 }, ultra: { damage: 10935.0, health: 3645.0, reload: 2.5 }, super: { damage: 32805.0, health: 10935.0, reload: 2.5 }, unique: { damage: 98415.0, health: 32805.0, reload: 2.5 }, },
    rendererId: 44,
  },
  grapes: {
    name: 'grapes', file: 'grapes.svg', notes: '発射物系。全レアリティ4粒、ダメージは1粒分表記。4方向十字発射。毒ダメージは0.8秒持続',
    statsByRarity: { common: { damage: 3.0, health: 5.0, reload: 2.5, specialStats: {poisonPerSecond: 35.7} }, unusual: { damage: 9.0, health: 15.0, reload: 2.5, specialStats: {poisonPerSecond: 107.1} }, rare: { damage: 27.0, health: 45.0, reload: 2.5, specialStats: {poisonPerSecond: 321.3} }, epic: { damage: 81.0, health: 135.0, reload: 2.5, specialStats: {poisonPerSecond: 963.9} }, legendary: { damage: 243.0, health: 405.0, reload: 2.5, specialStats: {poisonPerSecond: 2891.7} }, mythic: { damage: 729.0, health: 1215.0, reload: 2.5, specialStats: {poisonPerSecond: 8675.1} }, ultra: { damage: 2187.0, health: 3645.0, reload: 2.5, specialStats: {poisonPerSecond: 26025.3} }, super: { damage: 6561.0, health: 10935.0, reload: 2.5, specialStats: {poisonPerSecond: 78075.9} }, unique: { damage: 19683.0, health: 32805.0, reload: 2.5, specialStats: {poisonPerSecond: 234227.7} }, },
    rendererId: 10,
  },
  carrot: {
    name: 'carrot', file: 'carrot.svg', notes: '発射物系。壁やモブ(HP0にならなければ)に反射して飛び回る。5秒で消滅',
    statsByRarity: { common: { damage: 20.0, health: 20.0, reload: 2.5 }, unusual: { damage: 60.0, health: 60.0, reload: 2.5 }, rare: { damage: 180.0, health: 180.0, reload: 2.5 }, epic: { damage: 540.0, health: 540.0, reload: 2.5 }, legendary: { damage: 1620.0, health: 1620.0, reload: 2.5 }, mythic: { damage: 4860.0, health: 4860.0, reload: 2.5 }, ultra: { damage: 14580.0, health: 14580.0, reload: 2.5 }, super: { damage: 43740.0, health: 43740.0, reload: 2.5 }, unique: { damage: 131220.0, health: 131220.0, reload: 2.5 }, },
    rendererId: 57,
  },
  missile: {
    name: 'missile', file: 'missile.svg', notes: '発射物系。Unusualからのみ存在',
    statsByRarity: { unusual: { damage: 105.0, health: 6.0, reload: 2.5 }, rare: { damage: 315.0, health: 18.0, reload: 2.5 }, epic: { damage: 945.0, health: 54.0, reload: 2.5 }, legendary: { damage: 2835.0, health: 162.0, reload: 2.5 }, mythic: { damage: 8505.0, health: 486.0, reload: 2.5 }, ultra: { damage: 25515.0, health: 1458.0, reload: 2.5 }, super: { damage: 76545.0, health: 4374.0, reload: 2.5 }, unique: { damage: 229635.0, health: 13122.0, reload: 2.5 }, },
    rendererId: 9,
  },
  mecha_missile: {
    name: 'mecha_missile', file: 'mecha missile.svg', notes: '未定。本来はmecha antennaeとの組み合わせでホーミングだが、属性側でホーミングが可能になったため別システムを検討中。検討した案: (A)ホーミング廃止し直進高威力弾にする(有力候補)、(B',
    statsByRarity: { },
    rendererId: 88,
  },
  cutter: {
    name: 'cutter', file: 'cutter.svg', notes: 'レアリティ倍率3倍、スタック不可。1つのみ装備可。装備中は花本体にまとい、軌道には出ない',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 27.0} }, unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 81.0} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 243.0} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 729.0} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 2187.0} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 6561.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 19683.0} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 59049.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerBodyDamage: 177147.0} }, },
    rendererId: 37,
  },
  air: {
    name: 'air', file: 'air.svg', notes: '花が大きくなる、スタック可。レアリティ倍率は2倍',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 8.0} }, unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 16.0} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 32.0} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 64.0} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 128.0} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 256.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 512.0} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 1024.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerRadius: 2048.0} }, },
    rendererId: 48,
  },
  disc: {
    name: 'disc', file: 'disc.svg', notes: '接触ダメージのみ軽減(発射物には無効)。Common9.0%~Unique57.2%。装備中は花にまとい、軌道には出ない',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {reduceDamage: 9.0} }, },
    rendererId: 72,
  },
  root: {
    name: 'root', file: 'root.svg', notes: '1秒ごとにアーマースタック増加、被弾で1スタック消費。ダメージ軽減はroot→discの順で適用',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 2.5} }, unusual: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 7.5} }, rare: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 22.5} }, epic: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 67.5} }, legendary: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 202.5} }, mythic: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 607.5} }, ultra: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 1822.5} }, super: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 5467.5} }, unique: { damage: 0.0, health: 0.0, reload: 5.0, specialStats: {flowerArmor: 16402.5} }, },
    rendererId: 65,
  },
  shovel: {
    name: 'shovel', file: 'shovel.svg', notes: 'セカンドリロード後、防御状態で2秒間潜れる(モブから検知不可、ペタル使用不可、移動は可能)。reloadはCommon15.0+2.0~Unique2.0+2.0まで短縮',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 15.0 }, unusual: { damage: 0.0, health: 0.0, reload: 13.4 }, rare: { damage: 0.0, health: 0.0, reload: 11.8 }, epic: { damage: 0.0, health: 0.0, reload: 10.1 }, legendary: { damage: 0.0, health: 0.0, reload: 8.5 }, mythic: { damage: 0.0, health: 0.0, reload: 6.9 }, ultra: { damage: 0.0, health: 0.0, reload: 5.2 }, super: { damage: 0.0, health: 0.0, reload: 3.6 }, unique: { damage: 0.0, health: 0.0, reload: 2.0 }, },
    rendererId: 73,
  },
  sponge: {
    name: 'sponge', file: 'sponge.svg', notes: 'Unusualからのみ存在。被ダメージを秒数分散して受ける(cottonがあれば先にcottonが吸収、spongeの分散分もcottonで吸収可)。当たり判定なし、壊れない(しまうと壊れる判定で一気',
    statsByRarity: { unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {periodSeconds: 6.0} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {periodSeconds: 18.0} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {periodSeconds: 54.0} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {periodSeconds: 162.0} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {periodSeconds: 486.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {periodSeconds: 1458.0} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {periodSeconds: 4374.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {periodSeconds: 13122.0} }, },
    rendererId: 40,
  },
  mysterious_relic: {
    name: 'mysterious_relic', file: 'relic.svg', notes: 'Unusualからのみ存在。スタック不可、1つのみ装備可。近くの装備者同士でダメージ共有(cactus/soil等の固定値増加も反映)。装備者はやや橙色になる。ant egg併用でantもダメージ共有',
    statsByRarity: { unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerHealthBuff: 20.0} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerHealthBuff: 20.0} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerHealthBuff: 20.0} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerHealthBuff: 20.0} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerHealthBuff: 20.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerHealthBuff: 20.0} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerHealthBuff: 20.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {flowerHealthBuff: 20.0} }, },
    rendererId: 53,
  },
  antennae: {
    name: 'antennae', file: 'antennae.svg', notes: 'Rareからのみ存在。視野拡張、スタック不可。Rare25%~Unique900%。軌道に出ない、花が身にまとう',
    statsByRarity: { rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {vision: 25.0} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {vision: 33.3} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {vision: 42.9} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {vision: 100.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {vision: 185.7} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {vision: 400.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {vision: 900.0} }, },
    rendererId: 17,
  },
  bandage: {
    name: 'bandage', file: 'bandage.svg', notes: '性能未定。本家は不死身化仕様だが強すぎてドロップとの兼ね合いで産廃化した経緯あり',
    statsByRarity: { },
  },
  third_eye: {
    name: 'third_eye', file: 'third eye.svg', notes: 'Legendaryからのみ存在。攻撃状態の軌道の広さを拡張。軌道に出ない。Legendary50.0~Unique340.0',
    statsByRarity: { legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {range: 50.0} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {range: 150.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {range: 450.0} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {range: 1350.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {range: 4050.0} }, },
    rendererId: 43,
  },
  corruption: {
    name: 'corruption', file: 'corruption_any.svg', notes: '装備するとgambler(corruptionドロップモブ)の見た目になる。リスポーンまで外せない、死亡で消滅の使い切り。Superからのみ存在。装備中にbeetle egg使用でhel beetle',
    statsByRarity: { super: { damage: 0.0, health: 0.0, reload: 2.5 }, unique: { damage: 0.0, health: 0.0, reload: 2.5 }, },
    rendererId: 80,
  },
  ankh: {
    name: 'ankh', file: 'ankh.svg', notes: 'セカンドリロード後、攻撃/防御状態でその場に設置可。外す/壊されるとその場所に戻る。別マップ移動で自然消滅。reloadはCommon256.0+0.5~Unique1.0+0.5まで短縮',
    statsByRarity: { common: { damage: 0.0, health: 10.0, reload: 256.0 }, unusual: { damage: 0.0, health: 30.0, reload: 128.0 }, rare: { damage: 0.0, health: 90.0, reload: 64.0 }, epic: { damage: 0.0, health: 270.0, reload: 32.0 }, legendary: { damage: 0.0, health: 810.0, reload: 16.0 }, mythic: { damage: 0.0, health: 2430.0, reload: 8.0 }, ultra: { damage: 0.0, health: 7290.0, reload: 4.0 }, super: { damage: 0.0, health: 21870.0, reload: 2.0 }, unique: { damage: 0.0, health: 65610.0, reload: 1.0 }, },
    rendererId: 66,
  },
  web: {
    name: 'web', file: 'web.svg', notes: 'Unusualからのみ存在。セカンドリロード後、攻撃/防御状態で設置(10秒で消滅)。大きさはレアリティで変化、高レアほど静止能力が高い。触れたモブを鈍足化(詳細未定)',
    statsByRarity: { unusual: { damage: 15.0, health: 15.0, reload: 2.5, specialStats: {webRadius: 60.0} }, rare: { damage: 45.0, health: 45.0, reload: 2.5, specialStats: {webRadius: 180.0} }, epic: { damage: 135.0, health: 135.0, reload: 2.5, specialStats: {webRadius: 540.0} }, legendary: { damage: 405.0, health: 405.0, reload: 2.5, specialStats: {webRadius: 1620.0} }, mythic: { damage: 1215.0, health: 1215.0, reload: 2.5, specialStats: {webRadius: 4860.0} }, ultra: { damage: 3645.0, health: 3645.0, reload: 2.5, specialStats: {webRadius: 14580.0} }, super: { damage: 10935.0, health: 10935.0, reload: 2.5, specialStats: {webRadius: 43740.0} }, unique: { damage: 32805.0, health: 32805.0, reload: 2.5, specialStats: {webRadius: 131220.0} }, },
    rendererId: 20,
  },
  pollen: {
    name: 'pollen', file: 'pollen_common.svg', notes: 'Unusualからのみ存在。セカンドリロード後、攻撃/防御状態で設置(8秒で消滅、複数設置可)。Unusual1粒、Rare2粒、Epic~Unique3粒',
    statsByRarity: { unusual: { damage: 57.0, health: 15.0, reload: 2.5 }, rare: { damage: 171.0, health: 45.0, reload: 2.5 }, epic: { damage: 513.0, health: 135.0, reload: 2.5 }, legendary: { damage: 1539.0, health: 405.0, reload: 2.5 }, mythic: { damage: 4617.0, health: 1215.0, reload: 2.5 }, ultra: { damage: 13851.0, health: 3645.0, reload: 2.5 }, super: { damage: 41553.0, health: 10935.0, reload: 2.5 }, unique: { damage: 124659.0, health: 32805.0, reload: 2.5 }, },
    rendererId: 14,
  },
  honey: {
    name: 'honey', file: 'honey.svg', notes: 'Rareからのみ存在。セカンドリロード後、攻撃/防御状態で設置、敵のターゲットを取る。壊されるまで再リロードしない(1ペタルにつき1個のみ設置可)',
    statsByRarity: { rare: { damage: 0.0, health: 450.0, reload: 2.5 }, epic: { damage: 0.0, health: 1350.0, reload: 2.5 }, legendary: { damage: 0.0, health: 4050.0, reload: 2.5 }, mythic: { damage: 0.0, health: 12150.0, reload: 2.5 }, ultra: { damage: 0.0, health: 36450.0, reload: 2.5 }, super: { damage: 0.0, health: 109350.0, reload: 2.5 }, unique: { damage: 0.0, health: 328050.0, reload: 2.5 }, },
    rendererId: 21,
  },
  uranium: {
    name: 'uranium', file: 'uranium.svg', notes: 'Rareからのみ存在。設置型、自身も毒ダメージを受ける(複数装備でも増加なし)。5秒で消滅。範囲は当たり判定の20倍',
    statsByRarity: { rare: { damage: 0.0, health: 675.0, reload: 2.5, specialStats: {poisonPerSecond: 450.0} }, epic: { damage: 0.0, health: 2025.0, reload: 2.5, specialStats: {poisonPerSecond: 1350.0} }, legendary: { damage: 0.0, health: 6075.0, reload: 2.5, specialStats: {poisonPerSecond: 4050.0} }, mythic: { damage: 0.0, health: 18225.0, reload: 2.5, specialStats: {poisonPerSecond: 12150.0} }, ultra: { damage: 0.0, health: 54675.0, reload: 2.5, specialStats: {poisonPerSecond: 36450.0} }, super: { damage: 0.0, health: 164025.0, reload: 2.5, specialStats: {poisonPerSecond: 109350.0} }, unique: { damage: 0.0, health: 492075.0, reload: 2.5, specialStats: {poisonPerSecond: 328050.0} }, },
    rendererId: 39,
  },
  wax: {
    name: 'wax', file: 'wax.svg', notes: 'Rareからのみ存在。1つのみ装備可。waxRadiusはRare90.0からレアリティごとに+30.0、Uniqueで270.0',
    statsByRarity: { rare: { damage: 0.0, health: 9000.0, reload: 15.0, specialStats: {waxRadius: 90.0} }, epic: { damage: 0.0, health: 27000.0, reload: 15.0, specialStats: {waxRadius: 120.0} }, legendary: { damage: 0.0, health: 81000.0, reload: 15.0, specialStats: {waxRadius: 150.0} }, mythic: { damage: 0.0, health: 243000.0, reload: 15.0, specialStats: {waxRadius: 180.0} }, ultra: { damage: 0.0, health: 729000.0, reload: 15.0, specialStats: {waxRadius: 210.0} }, super: { damage: 0.0, health: 2187000.0, reload: 15.0, specialStats: {waxRadius: 240.0} }, unique: { damage: 0.0, health: 6561000.0, reload: 15.0, specialStats: {waxRadius: 270.0} }, },
  },
  square: {
    name: 'square', file: 'square.svg', notes: '召喚ペタル。装備している自分自身と同じレアリティのsquareモブを1体召喚する。reloadは全レアリティ共通で1.0秒',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 1.0 }, unusual: { damage: 0.0, health: 0.0, reload: 1.0 }, rare: { damage: 0.0, health: 0.0, reload: 1.0 }, epic: { damage: 0.0, health: 0.0, reload: 1.0 }, legendary: { damage: 0.0, health: 0.0, reload: 1.0 }, mythic: { damage: 0.0, health: 0.0, reload: 1.0 }, ultra: { damage: 0.0, health: 0.0, reload: 1.0 }, super: { damage: 0.0, health: 0.0, reload: 1.0 }, unique: { damage: 0.0, health: 0.0, reload: 1.0 }, },
    rendererId: 4,
  },
  ant_egg: {
    name: 'ant_egg', file: 'ant egg.svg', notes: '召喚ペタル。soldier ant x4召喚。reloadは本家実測値に更新済み(Common~Ultra)。Superのみ現設計(高速mythic)と本家仕様(長リロードultra)を右クリックで切',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 31.0 }, unusual: { damage: 0.0, health: 0.0, reload: 39.0 }, rare: { damage: 0.0, health: 0.0, reload: 3.4444 }, epic: { damage: 0.0, health: 0.0, reload: 4.3333 }, legendary: { damage: 0.0, health: 0.0, reload: 6.1111 }, mythic: { damage: 0.0, health: 0.0, reload: 16.7778 }, ultra: { damage: 0.0, health: 0.0, reload: 34.5556 }, super: { damage: 0.0, health: 0.0, reload: 141.2229 }, unique: { damage: 0.0, health: 0.0, reload: 10.0 }, },
    rendererId: 16,
  },
  beetle_egg: {
    name: 'beetle_egg', file: 'beetle egg_common.svg', notes: '召喚ペタル。beetle x1召喚。reloadは本家実測値に更新済み(Common~Ultra)。Superのみ現設計(高速mythic)と本家仕様(長リロードultra)を右クリックで切替可能',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 18.0 }, unusual: { damage: 0.0, health: 0.0, reload: 22.75 }, rare: { damage: 0.0, health: 0.0, reload: 27.5 }, epic: { damage: 0.0, health: 0.0, reload: 37.0 }, legendary: { damage: 0.0, health: 0.0, reload: 3.2222 }, mythic: { damage: 0.0, health: 0.0, reload: 9.5556 }, ultra: { damage: 0.0, health: 0.0, reload: 20.1111 }, super: { damage: 0.0, health: 0.0, reload: 83.4444 }, unique: { damage: 0.0, health: 0.0, reload: 5.0 }, },
    rendererId: 51,
  },
  magic_egg: {
    name: 'magic_egg', file: 'magic egg.svg', notes: '実装予定',
    statsByRarity: { },
  },
  magic_stick: {
    name: 'magic_stick', file: 'magic stick.svg', notes: '詳細未記入',
    statsByRarity: { },
    rendererId: 89,
  },
  stick: {
    name: 'stick', file: 'stick.svg', notes: '召喚ペタル。Epicからのみ存在。sandstormを召喚(最大2体)。reloadは本家実測値に更新済み(Epic~Ultra)。Superのみ現設計と本家仕様を右クリックで切替可能',
    statsByRarity: { epic: { damage: 0.0, health: 0.0, reload: 4.0 }, legendary: { damage: 0.0, health: 0.0, reload: 4.0 }, mythic: { damage: 0.0, health: 0.0, reload: 4.0 }, ultra: { damage: 0.0, health: 0.0, reload: 4.0 }, super: { damage: 0.0, health: 0.0, reload: 4.0 }, unique: { damage: 0.0, health: 0.0, reload: 2.5 }, },
    rendererId: 45,
  },
  pharaohs_crown: {
    name: 'pharaohs_crown', file: 'pharaohs crown.svg', notes: 'Uniqueのみ存在。mythic mummy beetleを周囲に次々召喚(shovel演出と同じ地中から出現)。HPはスポーン時0、持続時間のみ活動',
    statsByRarity: { unique: { damage: 0.0, health: 0.0, reload: 1.0 }, },
    rendererId: 87,
  },
  splitter: {
    name: 'splitter', file: 'splitter.svg', notes: 'Superからのみ存在。自身の分身を召喚(動かない)。Rキーでスロット入れ替えにより分身を操作可能。距離が離れると吸引力で近づく。運営配布限定。alterEgoはSuper1、Unique3',
    statsByRarity: { super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {alterEgo: 1} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {alterEgo: 3} }, },
    rendererId: 90,
  },
  orb: {
    name: 'orb', file: 'orb.svg', notes: 'マナを貯める。装備中の討伐でmagic petalがあればそれをドロップ(orbのレアリティ以下まで)。マナ回復量はレアリティごとに2倍',
    statsByRarity: { common: { damage: 0.0, health: 25.0, reload: 2.5, specialStats: {mana: 8.3} }, unusual: { damage: 0.0, health: 75.0, reload: 2.5, specialStats: {mana: 24.9} }, rare: { damage: 0.0, health: 225.0, reload: 2.5, specialStats: {mana: 74.7} }, epic: { damage: 0.0, health: 675.0, reload: 2.5, specialStats: {mana: 224.1} }, legendary: { damage: 0.0, health: 2025.0, reload: 2.5, specialStats: {mana: 672.3} }, mythic: { damage: 0.0, health: 6075.0, reload: 2.5, specialStats: {mana: 2016.9} }, ultra: { damage: 0.0, health: 18225.0, reload: 2.5, specialStats: {mana: 6050.7} }, super: { damage: 0.0, health: 54675.0, reload: 2.5, specialStats: {mana: 18152.1} }, unique: { damage: 0.0, health: 164025.0, reload: 2.5, specialStats: {mana: 54456.3} }, },
    rendererId: 81,
  },
  magic_leaf: {
    name: 'magic_leaf', file: 'magic leaf.svg', notes: '詳細未記入',
    statsByRarity: { },
    rendererId: 85,
  },
  magic_bubble: {
    name: 'magic_bubble', file: 'magic bubble.svg', notes: 'リロード開始にマナ消費。通常のbubbleと違い命中しても壊れない。防御状態で破裂させるとプレイヤーの向いている方向へ進む',
    statsByRarity: { common: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 5.0} }, unusual: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 15.0} }, rare: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 45.0} }, epic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 135.0} }, legendary: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 405.0} }, mythic: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 1215.0} }, ultra: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 3645.0} }, super: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 10935.0} }, unique: { damage: 0.0, health: 0.0, reload: 2.5, specialStats: {manaCost: 32805.0} }, },
    rendererId: 91,
  },
  magic_compass: {
    name: 'magic_compass', file: 'magic compass.svg', notes: '実装予定(zorrのcompass同等)',
    statsByRarity: { },
  },
  magic_rubber: {
    name: 'magic_rubber', file: 'magic rubber.svg', notes: '実装予定',
    statsByRarity: { },
  },
  magic_antennae: {
    name: 'magic_antennae', file: 'magic antennae.svg', notes: '実装予定(zorrのantennae同等)',
    statsByRarity: { },
  },
  magic_chromosome: {
    name: 'magic_chromosome', file: 'magic chromosome.svg', notes: '実装予定',
    statsByRarity: { },
  },
  magic_cactus: {
    name: 'magic_cactus', file: 'magic cactus.svg', notes: '体力ではなくマナ最大値を増加。レアリティ倍率2倍(Uniqueで29568.0)',
    statsByRarity: { common: { damage: 7.0, health: 15.0, reload: 1.0, specialStats: {extraMana: 115.5} }, unusual: { damage: 21.0, health: 45.0, reload: 1.0, specialStats: {extraMana: 231.0} }, rare: { damage: 63.0, health: 135.0, reload: 1.0, specialStats: {extraMana: 462.0} }, epic: { damage: 189.0, health: 405.0, reload: 1.0, specialStats: {extraMana: 924.0} }, legendary: { damage: 567.0, health: 1215.0, reload: 1.0, specialStats: {extraMana: 1848.0} }, mythic: { damage: 1701.0, health: 3645.0, reload: 1.0, specialStats: {extraMana: 3696.0} }, ultra: { damage: 5103.0, health: 10935.0, reload: 1.0, specialStats: {extraMana: 7392.0} }, super: { damage: 15309.0, health: 32805.0, reload: 1.0, specialStats: {extraMana: 14784.0} }, unique: { damage: 45927.0, health: 98415.0, reload: 1.0, specialStats: {extraMana: 29568.0} }, },
    rendererId: 86,
  },
  magic_dice: {
    name: 'magic_dice', file: 'magic dice.svg', notes: '実装予定',
    statsByRarity: { },
  },
  opal: {
    name: 'opal', file: 'opal.svg', notes: '実装予定',
    statsByRarity: { },
  },
  magic_opal: {
    name: 'magic_opal', file: 'magic opal.svg', notes: '実装予定',
    statsByRarity: { },
  },
  relativity: {
    name: 'relativity', file: 'relativity.svg', notes: '実装予定',
    statsByRarity: { },
  },
  magic_relativity: {
    name: 'magic_relativity', file: 'magic relativity.svg', notes: '実装予定',
    statsByRarity: { },
  },
};

// Included petals (97 total)
export const INCLUDED_PETALS: string[] = ["basic", "light", "rock", "stinger", "wing", "sand", "rice", "corn", "coin", "fragment", "orange", "heavy", "card", "claw", "bone", "tomato", "blood_stinger", "bur", "dice", "battery", "chip", "glass", "domino", "triangle", "iris", "lightning", "pearl", "privet", "bubble", "clover", "bulb", "cog", "poo", "magnet", "yin_yang", "mysterious_powder", "faster", "cactus", "jelly", "compass", "mjolnir", "soil", "plank", "talisman", "amulet", "salt", "basil", "pincer", "moon_rock", "mimic", "golden_leaf", "rose", "shell", "lotus", "cotton", "rubber", "nazar", "leaf", "yucca", "starfish", "dahlia", "fang", "totem", "yggdrasil", "monstera", "peas", "grapes", "carrot", "missile", "cutter", "air", "disc", "root", "shovel", "sponge", "mysterious_relic", "antennae", "third_eye", "corruption", "ankh", "pollen", "honey", "uranium", "wax", "square", "ant_egg", "beetle_egg", "stick", "pharaohs_crown", "orb", "magic_bubble", "magic_cactus"];

export function getPetalStats(name: string, rarity: Rarity): PetalStatEntry | null {
  const def = PETAL_DEFS[name];
  if (!def) return null;
  return def.statsByRarity[rarity] ?? null;
}