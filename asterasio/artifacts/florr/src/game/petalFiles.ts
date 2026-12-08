import { PETAL_DEFS, INCLUDED_PETALS } from "./petalStats";
import { petalIngameFile, petalUiSrc } from "./assets";
import type { Rarity } from "./constants";

const RARITIES: Rarity[] = ["common", "unusual", "rare", "epic", "legendary", "mythic", "ultra", "super", "omega", "unique"];

/** ゲームで使うペタルの ingame/ ファイル名(重複なし)。INCLUDED_PETALS から自動で作る */
export function allIngamePetalFiles(): string[] {
  const set = new Set<string>();
  for (const name of INCLUDED_PETALS) {
    const def = PETAL_DEFS[name];
    if (!def) continue;
    for (const r of RARITIES) set.add(petalIngameFile(def.file, r));
  }
  return [...set];
}

/** ui/ の画像を、ゲーム開始後に裏で先読みする(待たせない。1枚ずつ2本並行) */
export function prefetchUiPetals(): void {
  const urls = new Set<string>();
  for (const name of INCLUDED_PETALS) {
    const def = PETAL_DEFS[name];
    if (!def) continue;
    for (const r of RARITIES) urls.add(petalUiSrc(def.file, r));
  }
  const list = [...urls];
  let i = 0;
  const next = () => {
    if (i >= list.length) return;
    const img = new Image();
    img.onload = img.onerror = () => setTimeout(next, 0);
    img.src = list[i++];
  };
  next(); next();
}