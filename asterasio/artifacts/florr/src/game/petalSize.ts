// ペタルごとの大きさの倍率(1.0 が標準)。当たり判定と、描かれる大きさの両方に効く。
// 書いていないペタルは、1.0 として扱う。
export const PETAL_SCALE: Record<string, number> = {
  stinger: 0.55,
  blood_stinger:0.55,
  sand: 0.45,
  orange: 1.0,
  light:0.75,
  bur:0.65,
  cotton:1.5,
  
};
export function petalScale(name: string): number {
  return PETAL_SCALE[name] ?? 1;
}
// ペタルの自転の速さ(度/秒)。書いていないペタルは回らない。マイナスで逆回り
export const PETAL_SPIN_DEG: Record<string, number> = {
  yin_yang: 30,
  faster: 720, // 1秒に2回転。速さは調整できる
};
