import { X } from "lucide-react";

const FONT = "'Ubuntu', 'Segoe UI', sans-serif";

// ── ここに実績を追加していく ──────────────────────────────────
// name: 表示される実績名(英名)
// 追加するときは { name: "..." }, の1行をコピーして書き換えるだけでOK。
// 後で中身(条件・報酬・達成済みかどうか)を足したくなったら、
// このオブジェクトに項目(例: condition: "...")を増やしていく想定です。
// {name:"実績名" ,descriptoon:"説明"}
const ACHIEVEMENTS: { name: string; description?: string }[] = [
{ name: "Explorer" ,description:"Enter an underground area."},
{ name: "Wild Rider" },
{ name: "Element Master" },
{ name: "Legacy Beneath the Sands" },
{ name: "Gazing into the Abyss" },
{ name: "Bold Diver" },
{ name: "Depths Beneath the Underworld" },
{ name: "Indiana Jones" },
{ name: "Butterfly Effect" },
{ name: "Unknown Alchemy" },
{ name: "World Tour" },
{ name: "Deep Tour" },
{ name: "Overkill" },
{ name: "Sewer Dweller" },
{ name: "Assembly Line" },
{ name: "Master Craftsman" },
{ name: "Forbidden Science" },
{ name: "Whispers of the Ancients" },
{ name: "Into the Simulation" },
];

export default function AchievementsPanel({ onClose }: { onClose: () => void }) {
return (
<div
style={{
width: 320,
background: "#D45658", borderRadius: 10,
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
<span style={{ color: "#fff", fontWeight: 900, fontSize: 20, textShadow: "1px 1px 0 #000" }}>Achievements</span>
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

{/* Scrollable list */}
  <div data-scroll-area style={{ padding: "12px 14px", maxHeight: 360, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
{ACHIEVEMENTS.map((a, i) => (
<div
key={i}
style={{
background: "rgba(0,0,0,0.18)",
borderRadius: 6,
padding: "8px 10px",
color: "#fff",
fontWeight: 700,
fontSize: 14,
textShadow: "1px 1px 0 #000",
}}
>
  <div>{a.name}</div>
  {a.description && (
  <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.85, marginTop: 2 }}>
  {a.description}
  </div>
  )}
  </div>
))}
</div>
</div>
);
}
