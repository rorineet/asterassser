import { useState } from "react";
import type { CSSProperties } from "react";
import type { Biome } from "../game/constants";
import ConstellationBackdrop from "./ConstellationBackdrop"; // ★星座アニメをインポート

const MAP_LABEL: Record<string, string> = {
garden: "Garden", desert: "Desert", ocean: "Ocean",
jungle: "Jungle", hel: "Hel",
};

interface Props {
selectedMap: Biome;
onSelectMap: (b: Biome) => void;
onStart: () => void;
}

// ── ロゴ設定 ──
const LOGO_TEXT = "Asteras.io";
const N = LOGO_TEXT.length;
const CENTER = (N - 1) / 2;
const TILT_STEP = 4; // 中心から1文字あたりの傾き(deg)
const BASE_DELAY = 0.25; // 最初の文字が出るまでの秒数
const DELAY_STEP = 0.07; // 端からの距離1あたりの遅延秒数

export default function StartScreen({ selectedMap, onSelectMap, onStart }: Props) {
const [playerName, setPlayerName] = useState("Player");
const maps: Biome[] = ["garden", "desert", "ocean", "jungle", "hel"];

return (
<div
className="fixed inset-0 bg-black text-white select-none flex flex-col md:flex-row overflow-hidden"
style={{ fontFamily: "'Ubuntu', sans-serif" }}
>
{/* ── LEFT / TOP: ロゴエリア ── */}
<div className="relative w-full md:w-1/2 h-[35vh] md:h-full flex items-center justify-center px-4">
{/* ★星座アニメーションを背景に敷く */}
<ConstellationBackdrop />

{/* テキストは z-10 で手前に出す */}
<div className="relative z-10 flex flex-col items-center md:items-start">
<div className="overflow-hidden pb-6 px-12 pt-4">
<h1
className="flex items-end leading-none font-black tracking-tighter"
style={{
fontSize: "clamp(3.5rem, 10vw, 8rem)",
color: "transparent",
WebkitTextStroke: "2px rgba(255,255,255,0.95)",
textShadow: "0 0 20px rgba(255,255,255,0.15)",
}}
>
{LOGO_TEXT.split("").map((char, i) => {
const tilt = (i - CENTER) * TILT_STEP;
const delay = BASE_DELAY + Math.min(i, N - 1 - i) * DELAY_STEP;
return (
<span
key={i}
className="animate-sprout"
style={{
animationDelay: `${delay}s`,
"--tilt": `${tilt}deg`,
} as CSSProperties}
>
{char}
</span>
);
})}
</h1>
</div>
<div
className="text-white/30 text-[10px] md:text-xs tracking-[0.4em] uppercase mt-2 animate-fade-in px-12"
style={{ animationDelay: "1.2s" }}
>
Cultivate. Fight. Evolve.
</div>
</div>
</div>

{/* ── RIGHT / BOTTOM: UIパネルエリア ── */}
<div className="w-full md:w-1/2 h-[65vh] md:h-full flex items-center justify-center p-6 md:p-12">
<div
className="w-full max-w-md flex flex-col items-center gap-8 animate-fade-in"
style={{ animationDelay: "0.8s" }}
>
<input
type="text"
value={playerName}
onChange={(e) => setPlayerName(e.target.value.slice(0, 16))}
maxLength={16}
placeholder="ENTER NAME"
className="w-64 bg-black/40 border border-white/30 rounded-md px-4 py-3 text-white text-center text-lg font-bold tracking-wide outline-none focus:border-white focus:bg-black/60 transition-all placeholder-white/20"
/>
<div className="grid grid-cols-5 gap-3 w-full">
{maps.map((b) => (
<MapBtn
key={b}
biome={b}
selected={selectedMap === b}
onClick={() => onSelectMap(b)}
/>
))}
</div>
<button
onClick={onStart}
className="mt-4 w-64 py-3 bg-transparent border-2 border-white text-white font-bold text-xl tracking-[0.2em] rounded-md transition-all hover:bg-white hover:text-black active:scale-95"
>
READY
</button>
<div className="text-white/20 text-[10px] text-center font-mono mt-6">
[WASD] Move &nbsp; [SPACE] Attack &nbsp; [SHIFT] Defend
</div>
</div>
</div>
</div>
);
}

function MapBtn({ biome, selected, onClick }: { biome: Biome; selected: boolean; onClick: () => void }) {
const label = MAP_LABEL[biome];
return (
<button
onClick={onClick}
className={`w-full py-2.5 rounded-sm font-bold text-sm tracking-wider transition-all border ${
selected
? "bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.4)]"
: "bg-transparent text-white/70 border-white/30 hover:border-white hover:text-white hover:bg-white/5"
}`}
>
{label}
</button>
);
}
