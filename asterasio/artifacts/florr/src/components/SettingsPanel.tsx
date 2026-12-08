import { useState } from "react";
import { X } from "lucide-react";

const FONT = "'Ubuntu', 'Segoe UI', sans-serif";

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
return (
<label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "6px 0" }}>
<div
onClick={() => onChange(!checked)}
style={{
width: 22, height: 22, borderRadius: 4,
background: "#3a3a3a", // 黒寄りの灰色(枠の地色、常に固定)
border: "2px solid #0D2205",
flexShrink: 0,
display: "flex",
alignItems: "center",
justifyContent: "center",
}}
>
<div
style={{
width: "60%",
height: "60%",
borderRadius: 2,
background: "#ffffff",
transform: checked ? "scale(1)" : "scale(0)",
opacity: checked ? 1 : 0,
transition: "transform 0.18s ease, opacity 0.18s ease",
}}
/>
</div>
<span style={{ color: "#fff", fontWeight: 700, fontFamily: FONT, textShadow: "1px 1px 0 #000" }}>{label}</span>
</label>
);
}


export default function SettingsPanel({ onClose }: { onClose: () => void }) {
const [autoJoin, setAutoJoin] = useState(false);
const [squadInvites, setSquadInvites] = useState(false);
const [hideOtherPetals, setHideOtherPetals] = useState(false);
const [equipDrops, setEquipDrops] = useState(false);

  return (
  <div
  style={{
  width: 320,
  background: "#8a8a8a", borderRadius: 10,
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
<span style={{ color: "#fff", fontWeight: 900, fontSize: 20, textShadow: "1px 1px 0 #000" }}>Settings</span>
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

{/* Body */}
<div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
<Checkbox label="Auto-join squads" checked={autoJoin} onChange={setAutoJoin} />
<Checkbox label="Receive squad invites" checked={squadInvites} onChange={setSquadInvites} />
<Checkbox label="Hide other petals" checked={hideOtherPetals} onChange={setHideOtherPetals} />
<Checkbox label="Equip drops" checked={equipDrops} onChange={setEquipDrops} />
</div>
</div>
);
}