import { memo, useMemo, useRef, useState, useEffect, useCallback } from "react";
import type { PointerEvent } from "react";
import type { SlotItem } from "../game/slotTypes";
import { RARITY_COLOR, RARITY_LIST } from "../game/constants";
import { PETAL_DEFS } from "../game/petalStats";
import { MENU_BUTTON_WIDTH, MENU_BUTTON_MARGIN } from "./BottomLeftButtons";
import { petalFrameStyle } from "../game/petalFrame";
import { petalUiSrc } from "../game/assets";

// ── 調整用定数 ──
const PANEL_WIDTH = 350;
const PANEL_HEIGHT = 500;
const PANEL_MARGIN = 12;
const PANEL_BOTTOM_MARGIN = 16;
const CLOSE_MS = 250;
const PANEL_RADIUS = 4;
const SCROLL_SPEED = 0.4;
const SCROLL_EASE = 0.06;
const EQUIP_FLY_MS = 200; // クリック装備で、カード→スロットへ飛ぶ時間

interface InventoryPanelProps {
items: SlotItem[];
onItemClick: (idx: number) => void;
onItemPointerDown: (idx: number, item: SlotItem, e: PointerEvent) => void;
dragging: boolean;
closing?: boolean;
gone?: boolean; // 閉じ終わって隠れている(マウントは維持=スクロール位置を保持)
}
interface DisplayItem { item: SlotItem; rawIndex: number; count: number; }
type Row =
| { kind: "header"; label: string; color: string; key: string }
| { kind: "items"; items: DisplayItem[]; key: string };

const COLS = 5;
const CARD_W = 60;
const CARD_H = 60;
const GAP = 5;
const ROW_H = CARD_H + GAP;
const HEADER_H = 28;
const VIEW_H = 420;

function keyOf(item: SlotItem) { return `${item.name}::${item.rarity}`; }
function formatCount(count: number) {
const n = Math.max(0, Math.floor(count));
if (n < 1000) return `x${n}`;
if (n < 1_000_000) { const v = Math.floor(n / 100) / 10; return `x${String(v).replace(/\.0$/, "")}k`; }
const v = Math.floor(n / 100_000) / 10; return `x${String(v).replace(/\.0$/, "")}M`;
}
const RARITY_INDEX: Record<string, number> = Object.fromEntries(RARITY_LIST.map((r, i) => [r, i]));

// ★修正: 元のinventory添字(rawIndex)を必ず保持する。filter後の添字を使わない
interface Indexed { item: SlotItem; rawIndex: number; }
function mergeEntries(entries: Indexed[], stacked: boolean): DisplayItem[] {
const groups = new Map<string, DisplayItem>();
for (const { item, rawIndex } of entries) {
const key = stacked ? item.name : keyOf(item);
const existing = groups.get(key);
if (!existing) {
groups.set(key, { item, rawIndex, count: item.count ?? 1 });
} else {
existing.count += item.count ?? 1;
if (stacked && RARITY_INDEX[item.rarity] > RARITY_INDEX[existing.item.rarity]) {
existing.item = item; existing.rawIndex = rawIndex;
}
}
}
return [...groups.values()].sort((a, b) => a.item.name.localeCompare(b.item.name));
}
function buildRows(items: SlotItem[], stacked: boolean): Row[] {
const indexed: Indexed[] = items.map((item, rawIndex) => ({ item, rawIndex }));
const rows: Row[] = [];
if (stacked) {
const display = mergeEntries(indexed, true);
for (let i = 0; i < display.length; i += COLS) {
rows.push({ kind: "items", items: display.slice(i, i + COLS), key: `s-${i}` });
}
return rows;
}
[...RARITY_LIST].reverse().forEach((rarity) => {
const display = mergeEntries(indexed.filter((e) => e.item.rarity === rarity), false);
if (!display.length) return;
rows.push({
kind: "header",
label: rarity.charAt(0).toUpperCase() + rarity.slice(1),
color: RARITY_COLOR[rarity], key: `h-${rarity}`,
});
for (let i = 0; i < display.length; i += COLS) {
rows.push({ kind: "items", items: display.slice(i, i + COLS), key: `i-${rarity}-${i}` });
}
});
return rows;
}

// 空きスロットのDOMを探す(primary→secondaryの順、各々index順)
function findEmptySlotCell(): HTMLElement | null {
for (const src of ["primary", "secondary"] as const) {
const cells = document.querySelectorAll(`[data-slot-source="${src}"]`);
for (const c of Array.from(cells)) {
const el = c as HTMLElement;
if (!el.querySelector("img")) return el; // 絵が無い=空き
}
}
return null;
}

function Tooltip({ display }: { display: DisplayItem }) {
const { item } = display;
const label = item.name.replace(/_/g, " ");
const description = PETAL_DEFS[item.name]?.notes;
return (
<div style={{
position: "absolute", left: 6, right: 6, bottom: 50, zIndex: 3,
padding: "8px 9px", borderRadius: 7, pointerEvents: "none",
background: "rgba(10,15,25,0.96)", border: `1px solid ${RARITY_COLOR[item.rarity]}`,
color: "#fff", fontSize: 10, lineHeight: 1.35, boxShadow: "0 5px 18px rgba(0,0,0,.6)",
}}>
<div style={{ fontWeight: 700, color: RARITY_COLOR[item.rarity], textTransform: "capitalize" }}>
{label} · {item.rarity}
</div>
{description && <div style={{ color: "rgba(255,255,255,.72)", marginBottom: 2 }}>{description}</div>}
<div>Damage {item.damage} · Health {item.health}</div>
<div>Reload {item.reload}s · Owned {display.count.toLocaleString()}</div>
{item.specialStats && Object.keys(item.specialStats).length > 0 && (
<div>{Object.entries(item.specialStats).map(([k, v]) => `${k}: ${v}`).join(" · ")}</div>
)}
</div>
);
}

const PetalCard = memo(function PetalCard({
display, dragging, onEquip, onItemPointerDown,
}: {
display: DisplayItem;
dragging: boolean;
onEquip: (display: DisplayItem, from: DOMRect) => void;
onItemPointerDown: (idx: number, item: SlotItem, e: PointerEvent) => void;
}) {
const [hovered, setHovered] = useState(false);
const color = RARITY_COLOR[display.item.rarity];
return (
<div
onPointerDown={(e) => {
if (e.pointerType === "mouse") e.preventDefault();
onItemPointerDown(display.rawIndex, display.item, e);
}}
onClick={(e) => onEquip(display, e.currentTarget.getBoundingClientRect())}
onMouseEnter={() => setHovered(true)}
onMouseLeave={() => setHovered(false)}
style={{
width: CARD_W, height: CARD_H, borderRadius: 3,
...petalFrameStyle(color), display: "flex", flexDirection: "column",
alignItems: "center", justifyContent: "center", cursor: dragging ? "copy" : "grab",
gap: 0, padding: 0, position: "relative", boxSizing: "border-box",
touchAction: "none",
}}
>
<img src={petalUiSrc(display.item.file, display.item.rarity)} draggable={false}
style={{ width: "100%", height: "100%", objectFit: "contain" }}
alt={display.item.name}
onError={(e) => { const el = e.currentTarget; if (el.dataset.fb !== display.item.file) { el.dataset.fb = display.item.file; el.src = `/game-assets/petals/${encodeURIComponent(display.item.file)}`; } }} />
<span style={{
position: "absolute", right: 1, top: 0, transform: "rotate(45deg)",
transformOrigin: "center", fontSize: 9, fontWeight: 700,
color: "#fff", textShadow: "0 1px 2px #000",
}}>
{formatCount(display.count)}
</span>
{hovered && <Tooltip display={display} />}
</div>
);
});

function InventoryPanelBody({
items, onItemClick, onItemPointerDown, dragging, closing, gone,
}: InventoryPanelProps) {
const [stacked, setStacked] = useState(false);
const [scrollTop, setScrollTop] = useState(0);
const scrollRef = useRef<HTMLDivElement>(null);
const scrollRaf = useRef<number | null>(null);
const pendingTop = useRef(0);
const wheelTarget = useRef(0);
const wheelCurrent = useRef(0);
const wheelRaf = useRef<number | null>(null);
const wheelLastTs = useRef(0);
const flyingRef = useRef(0); // 飛行中の装備の数(重ねてクリックさせない)

// ── クリック装備: カード→空きスロットへ飛んでから確定 ──
const equipWithFly = useCallback((display: DisplayItem, from: DOMRect) => {
if (flyingRef.current > 0) return;
const idx = display.rawIndex;
const cell = findEmptySlotCell();
if (!cell || typeof cell.animate !== "function") { onItemClick(idx); return; }
const to = cell.getBoundingClientRect();
const rc = RARITY_COLOR[display.item.rarity];
const ghost = document.createElement("div");
ghost.style.cssText =
`position:fixed;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;` +
`z-index:210;pointer-events:none;display:flex;align-items:center;justify-content:center;` +
`border-radius:4px;background:${rc};border:2px solid rgba(0,0,0,0.35);box-sizing:border-box;`;
const img = document.createElement("img");
img.src = petalUiSrc(display.item.file, display.item.rarity);
img.style.cssText = "width:86%;height:86%;object-fit:contain;";
ghost.appendChild(img);
document.body.appendChild(ghost);
flyingRef.current++;
const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
const k = to.width / from.width;
const anim = ghost.animate(
[{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${dx}px,${dy}px) scale(${k})` }],
{ duration: EQUIP_FLY_MS, easing: "cubic-bezier(0.3,0.1,0.2,1)" },
);
const cleanup = () => { ghost.remove(); flyingRef.current = Math.max(0, flyingRef.current - 1); };
anim.onfinish = () => { cleanup(); onItemClick(idx); };
anim.oncancel = cleanup;
}, [onItemClick]);

// ── ホイール(ぬるぬる) ──
useEffect(() => {
const el = scrollRef.current;
if (!el) return;
const step = (ts: number) => {
const dt = Math.min(0.05, Math.max(0, (ts - wheelLastTs.current) / 1000));
wheelLastTs.current = ts;
const k = 1 - Math.pow(1 - SCROLL_EASE, dt * 60);
wheelCurrent.current += (wheelTarget.current - wheelCurrent.current) * k;
if (Math.abs(wheelTarget.current - wheelCurrent.current) < 0.3) {
wheelCurrent.current = wheelTarget.current;
el.scrollTop = wheelCurrent.current;
wheelRaf.current = null;
return;
}
el.scrollTop = wheelCurrent.current;
wheelRaf.current = requestAnimationFrame(step);
};
const onWheel = (e: WheelEvent) => {
e.preventDefault(); e.stopPropagation();
const max = el.scrollHeight - el.clientHeight;
const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
if (wheelRaf.current === null) {
wheelTarget.current = wheelCurrent.current = el.scrollTop;
wheelLastTs.current = performance.now();
}
wheelTarget.current = Math.max(0, Math.min(max, wheelTarget.current + e.deltaY * unit * SCROLL_SPEED));
if (wheelRaf.current === null) wheelRaf.current = requestAnimationFrame(step);
};
el.addEventListener("wheel", onWheel, { passive: false });
return () => {
el.removeEventListener("wheel", onWheel);
if (wheelRaf.current !== null) { cancelAnimationFrame(wheelRaf.current); wheelRaf.current = null; }
};
}, []);

// ── タッチ: ドラッグ中でなければ手動スクロール(慣性つき) ──
const draggingRef = useRef(dragging);
const touchPanRef = useRef<{
pointerId: number; startY: number; lastY: number; lastT: number;
vy: number; mode: "undecided" | "scroll" | "drag";
} | null>(null);
const momentumRaf = useRef<number | null>(null);
useEffect(() => {
draggingRef.current = dragging;
if (dragging && touchPanRef.current) touchPanRef.current.mode = "drag";
}, [dragging]);
const stopMomentum = () => {
if (momentumRaf.current !== null) { cancelAnimationFrame(momentumRaf.current); momentumRaf.current = null; }
};
const startMomentum = (v0: number) => {
const el = scrollRef.current; if (!el) return;
let v = v0; let last = performance.now();
const step = (now: number) => {
const dt = Math.min(50, now - last); last = now;
const max = el.scrollHeight - el.clientHeight;
el.scrollTop = Math.max(0, Math.min(max, el.scrollTop + v * dt));
wheelTarget.current = wheelCurrent.current = el.scrollTop;
v *= Math.pow(0.995, dt);
if (Math.abs(v) > 0.02 && el.scrollTop > 0 && el.scrollTop < max) momentumRaf.current = requestAnimationFrame(step);
else momentumRaf.current = null;
};
momentumRaf.current = requestAnimationFrame(step);
};
const onTouchPanStart = (e: React.PointerEvent<HTMLDivElement>) => {
if (e.pointerType === "mouse") return;
if (touchPanRef.current) return;
stopMomentum();
if (wheelRaf.current !== null) { cancelAnimationFrame(wheelRaf.current); wheelRaf.current = null; }
const el = scrollRef.current;
if (el) wheelTarget.current = wheelCurrent.current = el.scrollTop;
touchPanRef.current = { pointerId: e.pointerId, startY: e.clientY, lastY: e.clientY, lastT: performance.now(), vy: 0, mode: "undecided" };
};
const onTouchPanMove = (e: React.PointerEvent<HTMLDivElement>) => {
const pan = touchPanRef.current; const el = scrollRef.current;
if (!pan || !el || pan.pointerId !== e.pointerId) return;
if (draggingRef.current) { pan.mode = "drag"; return; }
const now = performance.now();
const dy = pan.lastY - e.clientY;
const dt = Math.max(1, now - pan.lastT);
if (pan.mode === "undecided" && Math.abs(e.clientY - pan.startY) > 6) pan.mode = "scroll";
if (pan.mode !== "scroll") return;
const max = el.scrollHeight - el.clientHeight;
el.scrollTop = Math.max(0, Math.min(max, el.scrollTop + dy));
pan.vy = dy / dt; pan.lastY = e.clientY; pan.lastT = now;
wheelTarget.current = wheelCurrent.current = el.scrollTop;
};
const onTouchPanEnd = (e: React.PointerEvent<HTMLDivElement>) => {
const pan = touchPanRef.current;
if (!pan || pan.pointerId !== e.pointerId) return;
touchPanRef.current = null;
if (pan.mode === "scroll" && Math.abs(pan.vy) > 0.05) startMomentum(pan.vy);
};
useEffect(() => () => stopMomentum(), []);

const panelLeft = MENU_BUTTON_MARGIN + MENU_BUTTON_WIDTH + PANEL_MARGIN;
const rows = useMemo(() => buildRows(items, stacked), [items, stacked]);
const { offsets, totalHeight } = useMemo(() => {
const offs: number[] = []; let h = 0;
rows.forEach((row) => { offs.push(h); h += row.kind === "header" ? HEADER_H : ROW_H; });
return { offsets: offs, totalHeight: h };
}, [rows]);
useEffect(() => () => { if (scrollRaf.current !== null) cancelAnimationFrame(scrollRaf.current); }, []);

const rowH = (i: number) => (rows[i]?.kind === "header" ? HEADER_H : ROW_H);
const startIdx = offsets.findIndex((offset, i) => offset + rowH(i) >= scrollTop);
const endIdx = offsets.findIndex((offset) => offset > scrollTop + VIEW_H);
const first = Math.max(0, (startIdx === -1 ? rows.length - 1 : startIdx) - 2);
const last = Math.min(rows.length - 1, Math.max(first, endIdx === -1 ? rows.length - 1 : endIdx - 1) + 2);
const visibleRows = rows.slice(first, last + 1);
const startOffset = offsets[first] ?? 0;

return (
<div
data-inventory-panel="1"
style={{
position: "fixed", left: panelLeft, bottom: PANEL_BOTTOM_MARGIN,
width: PANEL_WIDTH, height: PANEL_HEIGHT, borderRadius: PANEL_RADIUS,
border: "2.5px solid #4C8AC0", background: "#5A9FDC",
display: "flex", flexDirection: "column", overflow: "hidden",
boxShadow: "0 4px 24px rgba(0,0,0,0.5)", zIndex: 40, userSelect: "none",
fontFamily: "'Ubuntu', 'Segoe UI', sans-serif",
visibility: gone ? "hidden" : "visible", // ★マウント維持でスクロール位置を保持
animation: closing
? `slideOutToBottom ${CLOSE_MS}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`
: "slideInFromBottom 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
pointerEvents: closing ? "none" : "auto",
}}
>
<div style={{
padding: "7px 10px 5px", background: "rgba(0,0,0,0.2)",
borderBottom: "1px solid rgba(0,0,0,0.2)", color: "#fff", fontWeight: "bold",
fontSize: 13, letterSpacing: 0.5, display: "flex", justifyContent: "center", position: "relative",
}}>
<span>Inventory · {items.length} stacks</span>
<label style={{ position: "absolute", right: 10, top: 6, fontWeight: 400, fontSize: 11, display: "flex", gap: 4, alignItems: "center" }}>
<input type="checkbox" checked={stacked} onChange={(e) => {
setStacked(e.target.checked);
setScrollTop(0);
if (scrollRef.current) scrollRef.current.scrollTop = 0;
wheelTarget.current = wheelCurrent.current = 0;
}} />
Stack
</label>
</div>
<div
ref={scrollRef}
data-inventory-scroll="1"
onPointerDown={onTouchPanStart}
onPointerMove={onTouchPanMove}
onPointerUp={onTouchPanEnd}
onPointerCancel={onTouchPanEnd}
onWheel={(e) => e.stopPropagation()}
onScroll={(e) => {
pendingTop.current = e.currentTarget.scrollTop;
if (scrollRaf.current === null) {
scrollRaf.current = requestAnimationFrame(() => {
scrollRaf.current = null;
setScrollTop(pendingTop.current);
});
}
}}
style={{ flex: 1, height: VIEW_H, overflowY: "auto", padding: 8, position: "relative", touchAction: "none" }}
>
{rows.length === 0 ? (
<div style={{ color: "rgba(255,255,255,0.55)", fontSize: 11, textAlign: "center", marginTop: 12 }}>
ペタルなし
</div>
) : (
<div style={{ height: totalHeight, position: "relative" }}>
<div style={{ position: "absolute", top: 0, left: 0, right: 0, transform: `translateY(${startOffset}px)`, willChange: "transform" }}>
{visibleRows.map((row) => (
<div key={row.key} style={{ height: row.kind === "header" ? HEADER_H : ROW_H }}>
{row.kind === "header" ? (
<div style={{
height: HEADER_H - 5, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
borderBottom: "1px solid rgba(255,255,255,.35)", color: row.color,
fontWeight: 700, textTransform: "capitalize", fontSize: 11,
}}>
<span style={{ width: 6, height: 6, borderRadius: "50%", background: row.color }} />
{row.label}
</div>
) : (
<div style={{ display: "grid", gridTemplateColumns: `repeat(${COLS}, ${CARD_W}px)`, gap: GAP }}>
{row.items.map((display) => (
<PetalCard
key={keyOf(display.item)}
display={display}
dragging={dragging}
onEquip={equipWithFly}
onItemPointerDown={onItemPointerDown}
/>
))}
</div>
)}
</div>
))}
</div>
</div>
)}
</div>
</div>
);
}

export default function InventoryPanel({
open, ...rest
}: Omit<InventoryPanelProps, "closing" | "gone"> & { open: boolean }) {
// ★アンマウントしない。閉じ終わったら visibility で隠すだけ(スクロール位置・Stackを保持)
const [gone, setGone] = useState(!open);
useEffect(() => {
if (open) { setGone(false); return; }
const t = setTimeout(() => setGone(true), CLOSE_MS);
return () => clearTimeout(t);
}, [open]);
return <InventoryPanelBody {...rest} closing={!open} gone={gone} />;
}