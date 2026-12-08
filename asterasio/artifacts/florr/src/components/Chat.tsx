import { useState, useRef, useEffect, useCallback } from "react";
import { MOB_NAMES, RARITY_LIST } from "../game/constants";

const FONT = "'Ubuntu', sans-serif";
const FONT_MONO = "'Ubuntu Mono', 'Courier New', monospace";

// ── 調整ダイヤル ──
const SHOW_DURATION = 12000; // ms: 送信ログが完全表示される時間
const FADE_DURATION = 1500; // ms: その後のフェード時間
const DISPLAY_MAX = 10; // ログ同時表示の安全上限(積み上がり防止)
const HISTORY_MAX = 20; // 送信履歴の保存件数
const RECALL_MAX = 10; // ↑キーで遡れる最大件数
const CHAT_WIDTH = 160; // px
// 入力許可文字: 英数字と、コマンドに必要な記号(スペース / _ - .)
// 日本語などは入力時点で弾かれる
const INPUT_FILTER = /[^A-Za-z0-9 /_.\-]/g;
interface ChatProps {
messages: { id: string; text: string; color: string; time?: number }[];
onCommand: (cmd: string) => void;
registerClose?: (fn: () => void) => void;
}

type Suggestion = { full: string; hint: string };

function getSuggestions(input: string): Suggestion[] {
const trimmed = input.trim();
if (!trimmed.startsWith("/")) return [];
const lower = trimmed.toLowerCase();
const CMDS = ["/spawn ", "/muteki ", "/ghost ", "/flower health ", "/speed ", "/boss hp ", "/slot ", "/help ","/revive", "/spawn bot ", "/bots clear"
];
if (!lower.includes(" ")) {
return CMDS.filter(c => c.startsWith(lower)).map(c => ({ full: c + " ", hint: c }));
}
if (lower.startsWith("/spawn ")) {
const after = trimmed.slice("/spawn ".length).trimStart();
const parts = after.split(" ");
if (parts.length <= 1) {
const partial = parts[0].toLowerCase();
return RARITY_LIST.filter(r => r.startsWith(partial)).map(r => ({ full: `/spawn ${r}`, hint: `/spawn ${r} <モブ名>` }));
}
const typedRarity = parts[0].toLowerCase();
const mobPartial = parts.slice(1).join(" ").toLowerCase();
if ((RARITY_LIST as string[]).includes(typedRarity)) {
return MOB_NAMES.filter(n => n.toLowerCase().startsWith(mobPartial)).slice(0, 8)
.map(n => ({ full: `/spawn ${typedRarity} ${n}`, hint: `/spawn ${typedRarity} ${n}` }));
}
return MOB_NAMES.filter(n => n.toLowerCase().startsWith(after.toLowerCase())).slice(0, 8)
.map(n => ({ full: `/spawn ${n}`, hint: `/spawn <rarity> ${n}` }));
}
if (lower.startsWith("/boss hp")) {
const after = trimmed.slice("/boss hp".length).trimStart().toLowerCase();
return [...RARITY_LIST, "off"].filter(r => r.startsWith(after)).map(r => ({ full: `/boss hp ${r}`, hint: `/boss hp ${r}` }));
}
if (lower.startsWith("/flower health")) return [{ full: "/flower health ", hint: "/flower health <数値>" }];
if (lower.startsWith("/speed")) return [{ full: "/speed ", hint: "/speed <倍率 (例: 2)>" }];
if (lower.startsWith("/slot")) {
const after = trimmed.slice("/slot".length).trimStart();
if (!after) return [1, 3, 5, 8, 10].map(n => ({ full: `/slot ${n}`, hint: `/slot ${n} (ペタル ${n} 個)` }));
return [];
}
return [];
}

export default function Chat({ messages, onCommand, registerClose }: ChatProps) {
const [open, setOpen] = useState(false);
const [input, setInput] = useState(""); // 下書き(閉じても保持)
const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
const [selIdx, setSelIdx] = useState(0);
  const [tick, setTick] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const openRef = useRef(false);
  const inputValRef = useRef("");
  const historyRef = useRef<string[]>([]); // 送信履歴(上限HISTORY_MAX)

useEffect(() => { openRef.current = open; }, [open]);
useEffect(() => { inputValRef.current = input; }, [input]);

// 閉じる(下書きは保持!)
const closeChat = useCallback(() => {
openRef.current = false;
setOpen(false);
  setSuggestions([]);
  }, []);

const openChat = useCallback(() => {
openRef.current = true;
setOpen(true);
setTimeout(() => inputRef.current?.focus(), 20);
}, []);

useEffect(() => { registerClose?.(closeChat); }, [closeChat, registerClose]);

// ── Enterで入力開始(Tキーは廃止) ──
useEffect(() => {
const onKey = (e: KeyboardEvent) => {
if (openRef.current) return;
if (document.activeElement?.tagName === "INPUT") return;
if (e.key === "Enter") {
e.preventDefault();
e.stopPropagation();
openChat();
}
};
window.addEventListener("keydown", onKey, { capture: true });
return () => window.removeEventListener("keydown", onKey, { capture: true });
}, [openChat]);

// ── チャット外タップで入力中止(下書き保持) ──
useEffect(() => {
if (!open) return;
const onDown = (e: PointerEvent) => {
if (rootRef.current && !rootRef.current.contains(e.target as Node)) closeChat();
};
window.addEventListener("pointerdown", onDown);
return () => window.removeEventListener("pointerdown", onDown);
}, [open, closeChat]);

// ── フェード用ティッカー(表示中ログがある間だけ) ──
useEffect(() => {
const hasVisible = messages.some(m => {
if (!m.time) return true;
return Date.now() - m.time < SHOW_DURATION + FADE_DURATION;
});
if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
if (hasVisible) tickRef.current = setInterval(() => setTick(t => t + 1), 200);
return () => { if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; } };
}, [messages]);

const submit = () => {
const cmd = inputValRef.current.trim();
if (!cmd) { closeChat(); return; }
const h = historyRef.current;
h.push(cmd);
if (h.length > HISTORY_MAX) h.splice(0, h.length - HISTORY_MAX);
setInput("");
inputValRef.current = "";
setSuggestions([]);
onCommand(cmd);
closeChat();
};

const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
if (e.key === "Escape") { e.preventDefault(); closeChat(); return; }
if (e.key === "Enter") {
if (e.nativeEvent.isComposing || (e.nativeEvent as KeyboardEvent & { keyCode: number }).keyCode === 229) return;
e.preventDefault();
e.stopPropagation();
submit();
return;
}
if (e.key === "Tab") {
e.preventDefault();
if (suggestions.length > 0) { setInput(suggestions[selIdx].full); setSuggestions([]); }
return;
}
};

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const v = e.target.value.replace(INPUT_FILTER, "");
  setInput(v);
  setSuggestions(getSuggestions(v));
  setSelIdx(0);
  };

// ── ログ(12秒表示→1.5秒フェード。新着で上へ押し上げ) ──
const now = Date.now();
void tick;
const visible = messages.filter(m => {
if (!m.time) return true;
return now - m.time < SHOW_DURATION + FADE_DURATION;
}).slice(-DISPLAY_MAX);

return (
<div ref={rootRef} className="absolute bottom-0 left-0 pb-2 pl-2 z-20 select-none" style={{ width: CHAT_WIDTH }}>
{/* メッセージログ */}
<div className="flex flex-col gap-0.5 mb-1 pointer-events-none">
{visible.map(m => {
let opacity = 1;
if (m.time) {
const age = now - m.time;
if (age >= SHOW_DURATION) opacity = Math.max(0, 1 - (age - SHOW_DURATION) / FADE_DURATION);
}
return (
<div
key={m.id}
className="px-1.5 py-0.5 bg-black/50"
style={{ color: m.color, fontFamily: FONT_MONO, fontSize: 11, opacity, transition: "opacity 0.2s", wordBreak: "break-word", borderRadius: 2 }}
>
{m.text}
</div>
);
})}
</div>

{open ? (
<div className="flex flex-col gap-1">
{suggestions.length > 0 && (
<div className="overflow-hidden bg-white border border-black" style={{ borderRadius: 3 }}>
{suggestions.map((s, i) => (
<div
key={s.full}
className="px-2 py-1 cursor-pointer"
style={{
background: i === selIdx ? "rgba(0,0,0,0.1)" : "transparent",
color: i === selIdx ? "#000" : "rgba(0,0,0,0.55)",
fontFamily: FONT_MONO, fontSize: 11,
}}
onMouseDown={e => { e.preventDefault(); setInput(s.full); setSuggestions([]); inputRef.current?.focus(); }}
>
{s.hint}
</div>
))}
</div>
)}
  {/* 送信履歴: 入力中のみ表示・通常スクロール・クリックで下書きに召回 */}
  {historyRef.current.length > 0 && (
  <div
  data-scroll-area
  className="overflow-y-auto border border-black bg-white"
  style={{ borderRadius: 3, maxHeight: 96, touchAction: "pan-y" }}
  >
  {historyRef.current.slice(-RECALL_MAX).map((h, i) => (
  <div
  key={`${i}-${h}`}
  className="px-2 py-0.5 cursor-pointer hover:bg-black/10"
  style={{ color: "rgba(0,0,0,0.65)", fontFamily: FONT_MONO, fontSize: 10, wordBreak: "break-all" }}
  onMouseDown={e => {
  e.preventDefault(); // 入力欄のフォーカスを維持
  setInput(h);
  setSuggestions(getSuggestions(h));
  inputRef.current?.focus();
  }}
  >
  {h}
  </div>
  ))}
  </div>
  )}
  <div className="flex items-center gap-1 bg-white border-2 border-black px-1.5 py-1" style={{ borderRadius: 3 }}>
<span style={{ color: "rgba(0,0,0,0.45)", fontFamily: FONT_MONO, fontSize: 11 }}>&gt;</span>
<input
ref={inputRef}
value={input}
onChange={handleChange}
onKeyDown={handleKey}
style={{ flex: 1, background: "transparent", color: "#000", fontFamily: FONT_MONO, fontSize: 11, outline: "none", border: "none", minWidth: 0 }}
autoComplete="off"
spellCheck={false}
/>
</div>
</div>
) : (
/* ── 非入力: 黒半透明の箱に黒枠白文字プレースホルダ(常時表示) ── */
<div
onClick={openChat}
className="px-1.5 py-1 cursor-pointer bg-black/50"
style={{
borderRadius: 3,
color: "#ffffff",
fontFamily: FONT,
fontSize: 10,
lineHeight: 1.5,
textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
}}
>
Press [Enter] or click here to chat
</div>
)}
</div>
);
}