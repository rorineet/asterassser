import { X } from "lucide-react";
import { MOB_DEFS, MOB_NAMES, RARITY_LIST, RARITY_COLOR } from "../game/constants";
import type { Rarity } from "../game/constants";

const FONT = "'Ubuntu', 'Segoe UI', sans-serif";
const CELL = 63;
const GAP = 4;

// ════════════════════════════════════════════════════════════
// ここから下の4つが「自分で編集する場所」です
// ════════════════════════════════════════════════════════════

// ① ゲームには未登録だけど、ギャラリーに出したいモブ
// 足すとき: 名前を1行書くだけ。画像は /game-assets/mobs/<名前>.svg が使われます
// 要らないとき: その行を消す(または行頭に // を付ける)
// 後でMOB_DEFSに登録したら、ここから消しても残しても大丈夫です(重複は自動で除かれます)
const EXTRA_MOBS: string[] = [
"ant hole",
"barrel",
"dandelion",
"digger",
"fire ant burrow",
"gambler",
"leech",
"mecha crab",
"mecha flower",
"mecha spider",
"mecha wasp",
"mummy beetle",
"sponge",
"termite mound",
"tomb",
"worm",
];

// ② ギャラリーから隠したいモブ(ゲームには入っているけど、消す予定のもの)
// 隠すとき: 名前を書く。例: "square",
const HIDDEN_MOBS: string[] = [
// "square",
  "tomb",
  "worm",
  "barrel",
  "dandelion",
  "digger",
  "gambler",
  "mecha crab",
  "mecha flower",
  "mecha spider",
  "mecha wasp",
  "mummy beetle",
];

// ③ 特定のレアリティにしか出ないモブ(それ以外のレアリティは横線で潰れる)
// Pharaoh Beetleは本家wikiではSuperのみ。違うレアリティなら書き換えてください
const ONLY_RARITIES: Record<string, Rarity[]> = {
"pharaoh beetle": ["super"],
};

// ④ 撃破数(いまはセーブ機能がないので動作確認用のサンプルです。消してOK)
// キーは "モブ名::レアリティ"。撃破数が1以上のマスだけ色付きで表示されます
const KILL_COUNTS: Record<string, number> = {
"ladybug::common": 824,
"bee::unusual": 596,
"spider::rare": 1200,
"ancient beetle::common": 114514,
"ancient firefly::omega": 1919,
"ancient spider::unique": 810,
};

// ════════════════════════════════════════════════════════════

const GALLERY_MOBS = [...new Set([...MOB_NAMES, ...EXTRA_MOBS])]
.filter((n) => !HIDDEN_MOBS.includes(n))
.sort();

function fileOf(name: string) {
return MOB_DEFS[name]?.file ?? `${name}.svg`;
}

function fmt(n: number) {
return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

function Cell({ name, rarity }: { name: string; rarity: Rarity }) {
const only = ONLY_RARITIES[name];
const crossed = !!only && !only.includes(rarity);
const count = KILL_COUNTS[`${name}::${rarity}`] ?? 0;
const killed = count > 0;

const base: React.CSSProperties = {
width: CELL, height: CELL, flexShrink: 0, borderRadius: 6,
position: "relative",
display: "flex", alignItems: "center", justifyContent: "center",
};

if (crossed) {
return (
<div style={base}>
<div style={{ width: "80%", height: 5, borderRadius: 3, background: "rgba(0,0,0,0.3)" }} />
</div>
);
}

return (
  <div
  style={{
  ...base,
  boxSizing: "border-box",
  border: "5px solid rgba(0,0,0,0.10)",
  background: killed ? RARITY_COLOR[rarity] : "rgba(0,0,0,0.2)",
  }}
  >

{killed && (
<>
<img
src={`/game-assets/mobs/${encodeURIComponent(fileOf(name))}`}
alt={name}
draggable={false}
style={{ width: CELL * 0.75, height: CELL * 0.75, objectFit: "contain", pointerEvents: "none" }}
/>
<span
style={{
position: "absolute", right: 4, top: 2,
fontSize: 13, fontWeight: 900, color: "#fff",
textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
pointerEvents: "none",
}}
>
x{fmt(count)}
</span>
</>
)}
</div>
);
}

export default function MobGalleryPanel({ onClose }: { onClose: () => void }) {
return (
<div
style={{
width: "min(694px, calc(100vw - 24px))",
background: "#dbd74b", borderRadius: 10, //#D6CF5F
border: "2px solid #0D2205",
fontFamily: FONT,
overflow: "hidden",
display: "flex", flexDirection: "column",
}}
>
{/* Header */}
<div
style={{
display: "flex", alignItems: "center", justifyContent: "space-between",
padding: "10px 14px", background: "rgba(0,0,0,0.15)", flexShrink: 0,
}}
>
<span style={{ color: "#fff", fontWeight: 900, fontSize: 20, textShadow: "1px 1px 0 #000" }}>Mob Gallery</span>
<button
onClick={onClose}
style={{
width: 28, height: 28, borderRadius: 6,
background: "#c0392b", border: "2px solid #0D2205",
display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
}}
>
<X size={16} color="#fff" strokeWidth={3} />
</button>
</div>

{/* Grid: 縦=モブ(アルファベット順) / 横=レアリティ(common→unique) */}
<div
data-scroll-area
style={{ padding: "12px 14px", maxHeight: "calc(600px)", overflow: "auto", display: "flex", flexDirection: "column", gap: GAP }}
>
{GALLERY_MOBS.map((name) => (
<div key={name} style={{ display: "flex", gap: GAP }}>
{RARITY_LIST.map((r) => (
<Cell key={r} name={name} rarity={r} />
))}
</div>
))}
</div>
</div>
);
}
