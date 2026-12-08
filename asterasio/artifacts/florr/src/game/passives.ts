import type { ActivePetal } from "./types";
import { WORLD_SCALE } from "./constants";

const RARITIES = ["common","unusual","rare","epic","legendary","mythic","ultra","super","unique"];
const ri = (r: string) => Math.max(0, RARITIES.indexOf(r));

// 仮の値(本家の値が分かれば書き換える): powder の Epic・Ultra・Super
export const POWDER_SPEED_PCT: Record<string, number> = { rare: 75, epic: 110, legendary: 150, mythic: 150, ultra: 200, super: 250, unique: 300 };
// 仮の値: soil の花の半径の増加(ワールド単位)
export const SOIL_RADIUS_ADD_EACH = 6;
export const SOIL_SPEED_PENALTY = 0.08; // soil 1個につき、移動速度 -8%
export const BASIL_PCT: Record<string, number> = { mythic: 45, ultra: 50, super: 55, unique: 60 };
const GOLDEN_LEAF_PCT = 17.5;           // golden_leaf 1個につき、リロード -17.5%(乗算)

export interface Passives {
  moveSpeedMult: number;  // powder と soil の移動速度の倍率
  orbitSpeedAdd: number;  // faster による軌道速度の加算(rad/s)
  fasterCount: number;    // faster の数(不安定な動きの強さ用)
  reloadMult: number;     // golden_leaf によるリロード時間の倍率
  pickupRange: number;    // magnet の回収範囲(0 なら標準)
  evadeChance: number;    // talisman の回避確率(0〜1、乗算合成)
  reflect: number;        // salt の反射率(0〜、調和的に減衰して合算)
  soilRadiusAdd: number;  // soil による花の半径の増加
}

export function computePassives(petals: ActivePetal[]): Passives {
  let powder = 0, rad = 0, faster = 0, reload = 1, magnet = 0, keep = 1, soil = 0, soilRad = 0;
  const salts: number[] = [];
  for (const pt of petals) {
    if (pt.active) pt.everSpawned = true;
    else if (!pt.everSpawned) continue; // 最初のリロード中は、効かない
    const i = ri(pt.rarity);
    switch (pt.name) {
      case "mysterioous_powder": case "mysterious_powder":
        powder = Math.max(powder, POWDER_SPEED_PCT[pt.rarity] ?? 0); break;         // スタックしない。いちばん高いもの
      case "faster": rad += 0.5 + 0.2 * i; faster++; break;                          // スタックする
      case "golden_leaf": reload *= 1 - GOLDEN_LEAF_PCT / 100; break;                // スタック(乗算)
      case "magnet": magnet = Math.max(magnet, (240 + 180 * (i - 2)) * WORLD_SCALE); break;
      case "talisman": keep *= 1 - (3 * (i + 1)) / 100; break;                       // 乗算合成
      case "salt": salts.push(30 + 10 * i); break;
      case "soil": soil++; soilRad += SOIL_RADIUS_ADD_EACH; break;
    }
  }
  salts.sort((a, b) => b - a);
  const reflect = salts.reduce((sum, p, k) => sum + p / (k + 1), 0) / 100; // 2個目以降は 1/2、1/3… の割合で増える
  return {
    moveSpeedMult: (1 + powder / 100) * Math.max(0.2, 1 - SOIL_SPEED_PENALTY * soil),
    orbitSpeedAdd: rad, fasterCount: faster, reloadMult: reload, pickupRange: magnet,
    evadeChance: 1 - keep, reflect, soilRadiusAdd: soilRad,
  };
}