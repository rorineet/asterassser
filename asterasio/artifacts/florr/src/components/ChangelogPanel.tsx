import { X } from "lucide-react";

const FONT = "'Ubuntu', 'Segoe UI', sans-serif";

// ── ここに更新履歴を追記していく ──────────────────────────────────
// date: 表示される日付(自由な書式でOK、例: "2026年9月27日")
// changes: 箇条書きの内容(配列、1項目=1行)　
const CHANGELOG_ENTRIES: { date: string; changes: string[] }[] = [
  {
    date: "12gatu 1th 2026",
    changes: [
      "addded sime petals and improve oetal orbit movingg",
      "OMAE",
      "YARI",
      "MASU",
    ],
  },
  {
    date: "November 24th 2026",
    changes: [
      "Fixed TypeScript errors in game updates, state handling, and rendering.",
    ],
  },
  {
    date: "November 8th 2026",
    changes: [
      "Migrated player rendering from Canvas 2D to WebGL2.",
      "Added collision detection between players.",
      "Implemented layer ordering for scenes with multiple players.",
      "Completed summon systems for Ant Egg, Beetle Egg, and Stick.",
      "Added multi-projectile support for Light and other multi-shot petals.",
    ],
  },
  {
    date: "November 6th 2026",
    changes: [
      "Migrated petal rendering from Canvas 2D to WebGL2.",
      "Implemented rendering support for multiple players.",
    ],
  },
  {
    date: "By November 5th 2026",
    changes: [
      "Added WebGL2 rendering for mobs and Garden terrain, with Canvas 2D fallback support.",
      "Added performance diagnostics and off-screen mob culling.",
      "Added directional knockback from bursting bubbles while defending.",
      "Added Settings, Account, Guild, Achievements, and Mob Gallery panels.",
      "Organized petal assets for in-game and UI rendering.",
      "Refined the startup asset-loading screen with progress feedback.",
    ],
  },
  {
    date: "October 2026 (approx.)",
    changes: [
      "Updated mob asset files.",
    ],
  },
  {
    date: "Late September–October 2026 (approx.)",
    changes: [
      "Improved collision resolution and player physics.",
      "Refined the game renderer and added flower player assets.",
      "Integrated the inventory panel with game state.",
    ],
  },
   {
    date: "September 29th 2026", // ← ここが日付(2つ目)
    changes: [
    "a",
    ],
    },
  {
  date: "September 29th 2026", // ← ここが日付(2つ目)
  changes: [
  "Added mob targeting system.",
  ],
  },
{
date: "September 28th 2026", // ← ここが日付(1つ目)
changes: [
"Added Guild panel.", // ← ここが内容(1行1項目)
"Added Mob Gallery.",
"Added Achievements list.",
],
},
{
date: "September 27th 2026", // ← ここが日付(2つ目)
changes: [
"Added Changelog.",
],
},
  {
  date: "September 26th 2026", // ← ここが日付(1つ目)
  changes: [
  "tnpk.to.unpk", // ← ここが内容(1行1項目)
  ],
  },
];

// 新しいアプデを足すときはこの下にコピーして書き足してください:
// {
// date: "新しい日付",
// changes: [
// "変更内容1",
// "変更内容2",
// ],
// },


export default function ChangelogPanel({ onClose }: { onClose: () => void }) {
return (
<div
style={{
width: 320,
background: "#9BB56A", borderRadius: 10,
border: "2px solid #0D2205",
fontFamily: FONT,
overflow: "hidden",
display: "flex",
flexDirection: "column",
}}
>
{/* Header */}
<div
style={{
display: "flex", alignItems: "center", justifyContent: "space-between",
padding: "10px 14px", background: "rgba(0,0,0,0.15)", flexShrink: 0,
}}
>
<span style={{ color: "#fff", fontWeight: 900, fontSize: 20, textShadow: "1px 1px 0 #000" }}>Changelog</span>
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

{/* Scrollable body */}
  <div data-scroll-area style={{ padding: "12px 16px", maxHeight: 320, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14 }}>
{CHANGELOG_ENTRIES.map((entry, i) => (
<div key={i}>
<div style={{ color: "#fff", fontWeight: 900, fontSize: 15, textShadow: "1px 1px 0 #000", marginBottom: 4 }}>
{entry.date}
</div>
{entry.changes.map((line, j) => (
<div key={j} style={{ color: "#fff", fontWeight: 700, fontSize: 13, textShadow: "1px 1px 0 #000", paddingLeft: 6 }}>
- {line}
</div>
))}
</div>
))}
</div>
</div>
);
}