type SlotLike = { name: string; rarity: string; specialStats?: Record<string, number | string | boolean> } | null;
export function antennaeInfo(slots: SlotLike[]): { mult: number; rarity: string | null } {
  let best = 0;
  let rarity: string | null = null;
  for (const s of slots) {
    if (s?.name !== "antennae") continue;
    const v = Number(s.specialStats?.vision ?? 0);
    if (rarity === null || v > best) { best = v; rarity = s.rarity; }
  }
  return { mult: 1 + best / 100, rarity };
}
export const visionMult = (slots: SlotLike[]) => antennaeInfo(slots).mult;
export const DISC_REDUCE_PCT: Record<string, number> = {
  common: 9.0, unusual: 17.2, rare: 24.7, epic: 31.5, legendary: 37.7,
  mythic: 43.3, ultra: 48.4, super: 53.1, unique: 57.2,
};
export function discInfo(slots: SlotLike[]): { reduce: number; rarity: string | null } {
  let best = 0;
  let rarity: string | null = null;
  for (const s of slots) {
    if (s?.name !== "disc") continue;
    const v = DISC_REDUCE_PCT[s.rarity] ?? 0;
    if (rarity === null || v > best) { best = v; rarity = s.rarity; }
  }
  return { reduce: best / 100, rarity };
}
export function cutterInfo(slots: SlotLike[]): { damage: number; rarity: string | null } {
  let best = 0;
  let rarity: string | null = null;
  for (const s of slots) {
    if (s?.name !== "cutter") continue;
    const v = Number(s.specialStats?.flowerBodyDamage ?? 0);
    if (rarity === null || v > best) { best = v; rarity = s.rarity; }
  }
  return { damage: best, rarity };
}
export const THIRD_EYE_RANGE_PCT: Record<string, number> = {
  legendary: 50, mythic: 81, ultra: 130, super: 211, unique: 340,
};
export function thirdEyeInfo(slots: SlotLike[]): { range: number; rarity: string | null } {
  let best = 0;
  let rarity: string | null = null;
  for (const s of slots) {
    if (s?.name !== "third_eye") continue;
    const v = THIRD_EYE_RANGE_PCT[s.rarity] ?? 0;
    if (rarity === null || v > best) { best = v; rarity = s.rarity; }
  }
  return { range: best, rarity };
}