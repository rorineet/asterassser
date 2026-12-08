// 壁の「見た目データ」を、マップから1回だけ作る(WebGL 用)。
//
// 方式: デュアルグリッド(marching squares)。
// 絵のタイル1枚は、マスの中心でなく「マス4つの交点」に置く。交点を囲む4マスの壁/通路で、絵が決まる。
// こうすると、壁の縁が、必ずマスとマスの境目に来て、当たり判定(マス単位の四角)と見た目が一致する。
// dirt_c は「4マスとも壁」のときだけ。縁の絵を、塗りつぶしで隠すこともない。
//
// 4マスの並び(交点から見て): TL | TR 壁なら 1 を立てる: TL=1 TR=2 BL=4 BR=8
// BL | BR
// 各絵の向き(回転0)と、壁が占める場所:
// dirt_l = TL+BL(左半分) dirt_tl = TL だけ dirt_tri = 右上(TR)以外の3マス
// 回転は時計回り(rot × 90度)。TL→TR→BR→BL→TL の順に動く。
import { gardenPassable } from "./gardenMap";
import { GARDEN_MAP_COLS, GARDEN_MAP_ROWS } from "./constants";

// 壁テクスチャの層番号と同じ(0 は dirt_c)
export const OV_NONE = 0;
export const OV_L = 1; // dirt_l
export const OV_TL = 2; // dirt_tl
export const OV_TRI = 3; // dirt_tri

const pack = (type: number, rot: number) => type * 4 + (rot & 3);

// mask(4マスの壁) → [絵A, 絵B]。0 は、なし
export const MASK_TO_PIECES: Record<number, [number, number]> = {
0: [0, 0],
1: [pack(OV_TL, 0), 0], 2: [pack(OV_TL, 1), 0], 8: [pack(OV_TL, 2), 0], 4: [pack(OV_TL, 3), 0],
5: [pack(OV_L, 0), 0], 3: [pack(OV_L, 1), 0], 10: [pack(OV_L, 2), 0], 12: [pack(OV_L, 3), 0],
9: [pack(OV_TL, 0), pack(OV_TL, 2)], // 左上と右下(対角)
6: [pack(OV_TL, 1), pack(OV_TL, 3)], // 右上と左下(対角)
13: [pack(OV_TRI, 0), 0], 7: [pack(OV_TRI, 1), 0], 11: [pack(OV_TRI, 2), 0], 14: [pack(OV_TRI, 3), 0],
15: [0, 0], // 全部壁: dirt_c(R=1 で表す)
};

export interface WallTileData {
/** 交点の数(= マスの数 + 1) */
cols: number;
rows: number;
/** RGBA8UI。R=4マスとも壁なら1 / G=絵Aのcode / B=絵Bのcode / A=4マスのmask。並びは [y*cols+x]*4 */
data: Uint8Array;
}

/** マップの外は壁として扱う(gardenPassable が外で false を返すのと同じ) */
const isWall = (tx: number, ty: number) => !gardenPassable(tx, ty);

export function buildGardenWallTileData(): WallTileData {
const cols = GARDEN_MAP_COLS + 1;
const rows = GARDEN_MAP_ROWS + 1;
const data = new Uint8Array(cols * rows * 4);
for (let vy = 0; vy < rows; vy++) {
for (let vx = 0; vx < cols; vx++) {
const mask =
(isWall(vx - 1, vy - 1) ? 1 : 0) | // TL
(isWall(vx, vy - 1) ? 2 : 0) | // TR
(isWall(vx - 1, vy) ? 4 : 0) | // BL
(isWall(vx, vy) ? 8 : 0); // BR
const i = (vy * cols + vx) * 4;
const [a, b] = MASK_TO_PIECES[mask];
data[i] = mask === 15 ? 1 : 0;
data[i + 1] = a;
data[i + 2] = b;
data[i + 3] = mask;
}
}
return { cols, rows, data };
}