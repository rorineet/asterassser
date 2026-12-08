import { memo } from "react";

interface BottomLeftButtonsProps {
inventoryOpen: boolean;
onInventoryToggle: () => void;
}

// ── 調整用定数 ──
const BUTTON_SIZE = 50; // px
const BUTTON_GAP = 5; // px
const BUTTON_MARGIN = 16; // 画面端からの距離
const BUTTONS = [
{ id: "inventory", label: "📦", color: "#5A9FDC" },
{ id: "craft", label: "⚒️", color: "#8B7355" },
{ id: "research", label: "🔬", color: "#9B59B6" },
{ id: "talent", label: "☄️", color: "#F39C12" },
] as const;

export const BottomLeftButtons = memo(function BottomLeftButtons({
inventoryOpen,
onInventoryToggle,
}: BottomLeftButtonsProps) {
return (
<div
className="fixed z-30 flex flex-col"
style={{
left: BUTTON_MARGIN,
bottom: BUTTON_MARGIN,
gap: BUTTON_GAP,
}}
>
{BUTTONS.map((btn, idx) => (
<button
key={btn.id}
onClick={btn.id === "inventory" ? onInventoryToggle : undefined}
disabled={btn.id !== "inventory"}
style={{
width: BUTTON_SIZE,
height: BUTTON_SIZE,
borderRadius: 8,
border: "2px solid rgba(255,255,255,0.2)",
background: btn.id === "inventory" && inventoryOpen
? btn.color
: "rgba(0,0,0,0.5)",
color: "#fff",
fontSize: 20,
cursor: btn.id === "inventory" ? "pointer" : "not-allowed",
opacity: btn.id === "inventory" ? 1 : 0.5,
transition: "all 0.2s",
boxShadow: btn.id === "inventory" && inventoryOpen
? `0 0 12px ${btn.color}88`
: "none",
}}
>
{btn.label}
</button>
))}
</div>
);
});

// 外部から参照できるように定数をエクスポート
export const MENU_BUTTON_WIDTH = BUTTON_SIZE;
export const MENU_BUTTON_MARGIN = BUTTON_MARGIN;