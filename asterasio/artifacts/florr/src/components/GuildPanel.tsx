import { X } from "lucide-react";

const FONT = "'Ubuntu', 'Segoe UI', sans-serif";

export default function GuildPanel({ onClose }: { onClose: () => void }) {
return (
<div
style={{
width: 320,
background: "#65D1D5", borderRadius: 10,
border: "2px solid #0D2205",
fontFamily: FONT,
overflow: "hidden",
}}
>
{/* Header */}
<div
style={{
display: "flex", alignItems: "center", justifyContent: "space-between",
padding: "10px 14px", background: "rgba(0,0,0,0.15)",
}}
>
<span style={{ color: "#fff", fontWeight: 900, fontSize: 20, textShadow: "1px 1px 0 #000" }}>Guild</span>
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

{/* Body: ギルド無しの状態 */}
<div style={{ padding: "28px 16px", textAlign: "center" }}>
<span style={{ color: "#fff", fontWeight: 700, fontSize: 14, textShadow: "1px 1px 0 #000" }}>
You don't have a guild yet.
</span>
</div>
</div>
);
}
