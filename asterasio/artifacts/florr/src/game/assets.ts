import type { MobPartRole } from "./mobParts";
import type { Rarity } from "./constants";
import { UI_PETAL_VARIANTS } from "./uiVariants";
const cache = new Map<string, HTMLImageElement>();
const svgMetaCache = new Map<string, SvgMeta | null>();
const mobPartCache = new Map<string, MobPartAsset[]>();

export interface SvgMeta {
  width: number;
  height: number;
  originX: number;
  originY: number;
}

export interface MobPartAsset extends SvgMeta {
  file: string;
  role: MobPartRole;
  image: HTMLImageElement;
  bitmap: HTMLCanvasElement | null; // 起動時に作った、描画用のビットマップ(作れなければ null)
}

// SVGは1回だけ取得して、画像の読み込みとメタ情報の読み取りで共有する(二重ダウンロード防止)
const textCache = new Map<string, Promise<string>>();
function fetchText(path: string): Promise<string> {
  let p = textCache.get(path);
  if (!p) {
    p = fetch(path).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    });
    textCache.set(path, p);
  }
  return p;
}
function loadImg(path: string): Promise<HTMLImageElement> {
  if (cache.has(path)) return Promise.resolve(cache.get(path)!);
  return new Promise((resolve) => {
    const img = new Image();
    const done = () => { cache.set(path, img); resolve(img); };
    img.onload = done;
    img.onerror = done;
    if (path.endsWith(".svg")) {
      fetchText(path).then((t) => {
        const url = URL.createObjectURL(new Blob([t], { type: "image/svg+xml" }));
        img.onload = img.onerror = () => { URL.revokeObjectURL(url); done(); };
        img.src = url;
      }).catch(() => { img.src = path; }); // 取得に失敗したら従来どおり(404ならonerrorで完了)
    } else {
      img.src = path;
    }
  });
}
async function loadSvgMeta(path: string): Promise<SvgMeta | null> {
  if (svgMetaCache.has(path)) return svgMetaCache.get(path) ?? null;
  try {
    const text = await fetchText(path);

    const dimensions = text.match(/<svg\b[^>]*\bwidth="([^"]+)"[^>]*\bheight="([^"]+)"/i);
    const translation = text.match(/<g\b[^>]*\btransform="translate\(\s*([-+0-9.eE]+)\s*,\s*([-+0-9.eE]+)\s*\)"/i);
    if (!dimensions || !translation) throw new Error("SVG metadata is missing dimensions or origin");
    const width = Number.parseFloat(dimensions[1]);
    const height = Number.parseFloat(dimensions[2]);
    const originX = -Number.parseFloat(translation[1]);
    const originY = -Number.parseFloat(translation[2]);
    if (![width, height, originX, originY].every(Number.isFinite)) {
      throw new Error("SVG metadata contains a non-finite value");
    }
    const meta = { width, height, originX, originY };
    svgMetaCache.set(path, meta);
    return meta;
  } catch {
    svgMetaCache.set(path, null);
    return null;
  }
}

export function getImg(path: string): HTMLImageElement | null {
  return cache.get(path) ?? null;
}

const BASE = "/game-assets";

// ── モブの絵: 読み込み時に1回だけビットマップにする(毎フレームSVGを描き直さないため) ──
const MOB_BITMAP_PX = 384; // 256,長辺のピクセル数。大きいモブがぼやけるなら384、メモリが心配なら192
const mobBitmaps = new Map<string, HTMLCanvasElement>();

function bakeBitmap(img: HTMLImageElement): HTMLCanvasElement | null {
  const w = img.naturalWidth, h = img.naturalHeight;
  if (!(w > 0 && h > 0)) return null;
  const k = MOB_BITMAP_PX / Math.max(w, h); // ベクターから描くので、拡大してもぼやけない
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

export function mobBitmap(file: string): HTMLCanvasElement | null {
  return mobBitmaps.get(file) ?? null;
}


export interface AssetLoadProgress {
  percent: number;
  completed: number;
  total: number;
  label: string;
}

export async function preloadAssets(
  mobFiles: string[],
  petalFiles: string[],
  mobPartManifest: Record<string, string[]> = {},
  onProgress: (progress: AssetLoadProgress) => void = () => {},
) {
  const partFileCount = Object.values(mobPartManifest)
    .reduce((total, files) => total + files.length, 0);
  const totalAssets =
    mobFiles.length * 2 +
    petalFiles.length +
    3 +
    8 +
    4 +
    partFileCount * 2;
  let completedAssets = 0;
  onProgress({ percent: 0, completed: 0, total: totalAssets, label: "アセット一覧を確認中…" });

  function tracked<T>(promise: Promise<T>, label: string): Promise<T> {
    return promise.then((value) => {
      completedAssets++;
      onProgress({
        percent: Math.min(100, Math.round((completedAssets / totalAssets) * 100)),
        completed: completedAssets,
        total: totalAssets,
        label,
      });
      return value;
    });
  }

  const all: Promise<unknown>[] = [];
  const environment: Promise<HTMLImageElement>[] = [];
  const mobMeta = mobFiles.map((f) =>
    tracked(loadSvgMeta(`${BASE}/mobs/${f}`), `モブ情報: ${f.replace(/\.svg$/i, "")}`)
  );
  for (const f of mobFiles) {
    all.push(tracked(
      loadImg(`${BASE}/mobs/${f}`).then((img) => {
        const b = bakeBitmap(img);
        if (b) mobBitmaps.set(f, b);
        return img;
      }),
      `モブ画像: ${f.replace(/\.svg$/i, "")}`,
    ));
  }
  for (const f of petalFiles) {
  all.push(tracked(loadPetalBitmap(`${BASE}/petals/ingame/${f}`), `ペタル: ${f.replace(/\.svg$/i, "")}`));
  }
  for (const f of ["flower-body.svg", "flower-eye.svg", "flower-mouth.svg"]) {
    all.push(tracked(loadImg(`${BASE}/player/${f}`), `プレイヤー: ${f.replace(/\.svg$/i, "")}`));
  }

  // Background textures
  for (const b of ["garden","desert","ocean","jungle","hel","antHell","sewers","factory"]) {
    environment.push(tracked(loadImg(`${BASE}/backgrounds/${b}.png`), `背景: ${b}`));
  }

  // Wall tiles
  for (const w of ["dirt_c","dirt_l","dirt_tl","dirt_tri"]) {
    environment.push(tracked(loadImg(`${BASE}/walls/${w}.svg`), `壁: ${w}`));
  }

  await Promise.all(Object.entries(mobPartManifest).map(async ([mobName, files]) => {
    const loadedParts = await Promise.all(files.map(async (file) => {
      const [image, meta] = await Promise.all([
        tracked(loadImg(`${BASE}/mobparts/${file}`), `モブParts画像: ${mobName}`),
        tracked(loadSvgMeta(`${BASE}/mobparts/${file}`), `モブParts情報: ${mobName}`),
      ]);
      if (!meta) return null;
      const role = file === `${mobName}.svg`
        ? "body"
        : file.slice(mobName.length + 1, -4) as MobPartRole;
    return { ...meta, file, role, image, bitmap: bakeBitmap(image) };
    }));
    const validParts = loadedParts.filter((part): part is MobPartAsset => part !== null);
    // A partial layer stack is worse than the complete composite: it can make
    // a body, jaw, or other required layer disappear. Keep the exact stack
    // only when every requested file is available.
  mobPartCache.set(mobName, validParts.length === files.length ? validParts : []);
  }));  

  await Promise.all([...all, ...mobMeta, ...environment]);
}

export function mobImg(file: string): HTMLImageElement | null {
  return getImg(`${BASE}/mobs/${file}`);
}

export function mobCompositeMeta(file: string): SvgMeta | null {
  return svgMetaCache.get(`${BASE}/mobs/${file}`) ?? null;
}

/**
 * Return the maximum native SVG dimension used by the renderer for a mob.
 * Parts mobs use their composite artboard metadata; centipede has no
 * translated composite artboard, so its head part is the body-sized fallback.
 */
export function mobAssetDiameter(name: string, file: string): number | null {
  const composite = mobCompositeMeta(file);
  if (composite) return Math.max(composite.width, composite.height);

  const firstPart = mobParts(name)[0];
  if (firstPart) return Math.max(firstPart.width, firstPart.height);

  const image = mobImg(file);
  if (image && image.naturalWidth > 0 && image.naturalHeight > 0) {
    return Math.max(image.naturalWidth, image.naturalHeight);
  }
  return null;
}

export function mobParts(name: string): MobPartAsset[] {
  return mobPartCache.get(name) ?? [];
}

// ゲーム内ペタル画像: ingame/(名前なし) → ui/(名前付き) → 旧パス直下 の順に探す
const PETAL_DIRS = ["petals/ingame", "petals/ui", "petals"];
const petalResolved = new Map<string, HTMLImageElement | null>();
const petalPending = new Set<string>();

export function petalImg(file: string): HTMLImageElement | null {
  
  const done = petalResolved.get(file);
  if (done !== undefined) return done;
  for (const dir of PETAL_DIRS) {
    const path = `${BASE}/${dir}/${file}`;
    const img = getImg(path);
    if (!img) {                      // 未読込: 読み込みを始めて、今フレームは null
      if (!petalPending.has(path)) { petalPending.add(path); void loadImg(path); }
      return null;
    }
    if (img.complete && img.naturalWidth > 0) { // 成功
      petalResolved.set(file, img);
      return img;
    }
    // 失敗(404など)なら次の候補へ
  }
  petalResolved.set(file, null);
  return null;
}
// ゲーム内用(名前なし)の画像だけを返す。undefined=読み込み中 / null=ingame版が無い
const ingamePending = new Set<string>();
// ── ペタル画像のファイル名ルール ──
const RARITY_ORDER = ["common", "unusual", "rare", "epic", "legendary", "mythic", "ultra", "super", "omega", "unique"];
const VARIANT_RE = new RegExp(`^(.*)_(${RARITY_ORDER.join("|")}|any)\\.svg$`);

// ingame/ でレアリティ別の画像があるペタル。無いものは base.svg を使う
const INGAME_PETAL_VARIANTS: Record<string, string[]> = {
  chip: ["unusual", "rare", "epic", "legendary", "mythic", "ultra", "super", "unique"],
};

/** 'light_common.svg' → 'light' / 'rock.svg' → 'rock' */
export function petalBase(file: string): string {
  const m = VARIANT_RE.exec(file);
  return m ? m[1] : file.replace(/\.svg$/, "");
}

// レアリティ以下で一番高い画像を選ぶ。どれにも届かないときは below の指定に従う
function pickVariant(base: string, vs: string[] | undefined, rarity: Rarity, below: "first" | "base"): string {
  if (!vs) return `${base}.svg`;
  if (vs.includes("any")) return `${base}_any.svg`;
  const idx = RARITY_ORDER.indexOf(rarity);
  let pick: string | null = null;
  for (const v of vs) if (RARITY_ORDER.indexOf(v) <= idx) pick = v;
  if (pick) return `${base}_${pick}.svg`;
  return below === "first" ? `${base}_${vs[0]}.svg` : `${base}.svg`;
}

/** 画面表示用(ui/) */
export function petalUiSrc(file: string, rarity: Rarity): string {
  const base = petalBase(file);
  const name = pickVariant(base, UI_PETAL_VARIANTS[base], rarity, "first");
  return `/game-assets/petals/ui/${encodeURIComponent(name)}`;
}

/** ゲーム内(ingame/)のファイル名 */
export function petalIngameFile(file: string, rarity: Rarity): string {
  const base = petalBase(file);
  return pickVariant(base, INGAME_PETAL_VARIANTS[base], rarity, "base");
}

// ── ゲーム内ペタル: 読み込み時に1回だけビットマップ(canvas)にする ──
const PETAL_BITMAP_PX = 256; // 長辺のピクセル数(大きいほど綺麗、メモリも使う。192でも十分です)
const petalBitmaps = new Map<string, HTMLCanvasElement | null>(); // null=ファイルが無い/失敗
const petalLoads = new Map<string, Promise<void>>();

export function loadPetalBitmap(path: string): Promise<void> {
  let p = petalLoads.get(path);
  if (!p) {
    p = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || 1, h = img.naturalHeight || 1;
        const k = PETAL_BITMAP_PX / Math.max(w, h);
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(w * k));
        c.height = Math.max(1, Math.round(h * k));
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        petalBitmaps.set(path, c);
        resolve();
      };
      img.onerror = () => { petalBitmaps.set(path, null); resolve(); };
      img.src = path;
    });
    petalLoads.set(path, p);
  }
  return p;
}

/** ゲーム内用の画像。undefined=読み込み中 / null=ingame版が無い */
export function ingameImg(file: string, rarity: Rarity): HTMLCanvasElement | null | undefined {
  const path = `${BASE}/petals/ingame/${petalIngameFile(file, rarity)}`;
  const c = petalBitmaps.get(path);
  if (c !== undefined) return c;
  void loadPetalBitmap(path);
  return undefined;
}
/** 画面表示用(ui/)の画像。undefined=読み込み中 / null=ui版が無い(ドロップの表示用) */
export function uiImg(file: string, rarity: Rarity): HTMLCanvasElement | null | undefined {
  const path = petalUiSrc(file, rarity);
  const c = petalBitmaps.get(path);
  if (c !== undefined) return c;
  void loadPetalBitmap(path);
  return undefined;
}

export function playerImg(file: "flower-body.svg" | "flower-eye.svg" | "flower-mouth.svg"): HTMLImageElement | null {
  return getImg(`${BASE}/player/${file}`);
}

export function bgImg(biome: string): HTMLImageElement | null {
  // Fallback: antHell and sewers use garden texture, factory uses hel
  const key = biome === "antHell" || biome === "sewers"
    ? "garden"
    : biome === "factory" ? "hel" : biome;
  return getImg(`${BASE}/backgrounds/${key}.png`);
}

export function wallImg(name: "dirt_c" | "dirt_l" | "dirt_tl" | "dirt_tri"): HTMLImageElement | null {
  return getImg(`${BASE}/walls/${name}.svg`);
}
// 味方(召喚物)は _pet のパーツ、敵は _pet 以外のパーツを使う(_pet が無い役割は共通)
export function partsFor(parts: MobPartAsset[], pet: boolean): MobPartAsset[] {
  const petBase = new Set(parts.filter((p) => p.role.endsWith("_pet")).map((p) => p.role.replace(/_pet$/, "")));
  if (petBase.size === 0) return parts;
  return parts.filter((p) => pet ? (p.role.endsWith("_pet") || !petBase.has(p.role)) : !p.role.endsWith("_pet"));
}
// 当たり判定用: body パーツの四角から決める直径。min は四角に内接する円、max は長い辺、avg は、その中間
export const BODY_HITBOX_MODE: "min" | "avg" | "max" = "avg";
export function mobBodyDiameter(name: string): number | null {
  const parts = mobParts(name);
  const body = parts.find((p) => p.role === "body") ?? parts[0];
  if (!body) return null;
  const w = body.width, h = body.height;
  return BODY_HITBOX_MODE === "min" ? Math.min(w, h) : BODY_HITBOX_MODE === "max" ? Math.max(w, h) : (w + h) / 2;
}