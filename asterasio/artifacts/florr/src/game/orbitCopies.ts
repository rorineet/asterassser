const RARITIES = ["common","unusual","rare","epic","legendary","mythic","ultra","super","unique"];
const all = (n: number) => Object.fromEntries(RARITIES.map((r) => [r, n]));
const TABLE: Record<string, Record<string, number>> = {
  light: { common: 1, unusual: 2, rare: 2, epic: 3, legendary: 3, mythic: 5, ultra: 5, super: 5, unique: 5 },
  ant_egg: all(4),antennae: all(0),disc:all(0),cutter: all(0),third_eye: all(0),

};
export function orbitCopies(name: string, rarity: string): number {
  return TABLE[name]?.[rarity] ?? 1;
}
// 1つの周回位置に固まって付く粒の数(固まり型)。1なら、固まりではない
const CLUSTER_STINGER = { common: 1, unusual: 1, rare: 1, epic: 1, legendary: 1, mythic: 3, ultra: 5, super: 5, unique: 5 };
const CLUSTER: Record<string, Record<string, number>> = {
  stinger: CLUSTER_STINGER,
  blood_stinger: CLUSTER_STINGER,
  sand: { common: 4, unusual: 4, rare: 4, epic: 4, legendary: 4, mythic: 4, ultra: 4, super: 4, unique: 4 },
  orange: { common: 3, unusual: 3, rare: 3, epic: 3, legendary: 3, mythic: 3, ultra: 3, super: 3, unique: 3 },
  fragment: { common: 1, unusual: 1, rare: 1, epic: 1, legendary: 1, mythic: 1, ultra: 2, super: 3, unique: 3 },

};
export function clusterSize(name: string, rarity: string): number {
  return CLUSTER[name]?.[rarity] ?? 1;
}
// スロットあたりのペタルの数(固まり型は固まりの粒数、それ以外は、周回するペタルの枚数)
export function pieceCount(name: string, rarity: string): number {
  const c = clusterSize(name, rarity);
  return c > 1 ? c : orbitCopies(name, rarity);
}
// 固まり型の粒の大きさの倍率(粒数が多いほど小さくする)。1.0 が、通常の大きさ
export function clusterScale(cluster: number): number {
  return cluster >= 5 ? 0.7 : cluster >= 4 ? 0.78 : cluster >= 3 ? 0.85 : cluster >= 2 ? 0.9 : 1;
}

