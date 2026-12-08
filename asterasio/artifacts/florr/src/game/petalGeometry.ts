// 純関数のみ。state非依存。
export const slotStep = (p: number) => (2 * Math.PI) / p;
export const parityOffset = (p: number) => ((p + 1) % 2) * (Math.PI / p);
/** 式の l(1..p) 番目の枠の角度。検算・テスト用(ゲーム本体の orbitA は置換しない) */
export const slotAngle = (l: number, p: number, aShift = 0) =>
slotStep(p) * l + parityOffset(p) + aShift;
/** 花中心から見た軌道点の方向角 f(a)。軌道中心=花中心なら a と一致 */
export function orbitDir(
a: number, orbitCx: number, orbitCy: number, R: number,
flowerCx: number, flowerCy: number,
): number {
const dx = orbitCx + Math.cos(a) * R - flowerCx;
const dy = orbitCy + Math.sin(a) * R - flowerCy;
if (dx * dx + dy * dy < 1e-9) return a; // NaNガード
return Math.atan2(dy, dx);
}
/** bubble推進ベクトル。dirs=各bubbleの方向角。|B|=1 が「1x」 */
export function bubbleBoost(dirs: number[]): { x: number; y: number } {
let x = 0, y = 0;
for (const d of dirs) { x -= Math.cos(d); y -= Math.sin(d); }
return { x, y };
}