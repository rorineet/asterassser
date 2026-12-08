import { useEffect, useRef } from "react";

// 蝉蛹ライフサイクル織りアニメ(Canvas 2D移植版)
// released=true になると回転をやめ、各線が画面外へ直進して消える。完了時 onDone。
const PHASES = [
{ radius: 0.02, height: 0.10, noise: 0.10 },
{ radius: 0.03, height: 0.15, noise: 0.20 },
{ radius: 0.04, height: 0.20, noise: 0.30 },
{ radius: 0.03, height: 0.15, noise: 0.20 },
];
const POINTS_PER_LINE = 160;
const MAX_LINES = 32;
const FOCAL = 0.1;

// ── 退場演出の調整ダイヤル ──
const EXIT_DURATION = 1.05; // 解放→完了通知までの秒数
const EXIT_SPEED_MIN = 2000; // 解放時の初速(px/s)
const EXIT_SPEED_VAR = 2200; // 初速のランダム幅
const EXIT_ACCEL = 4.0; // 退場中の加速感(大きいほど「ブワーッ」)

interface WeaveLine {
pts: number[]; // 扁平 [x0,y0,x1,y1,...]
ox: number; oy: number; // 退場オフセット
vx: number; vy: number; // 退場速度
}

interface Props {
released: boolean;
onDone?: () => void;
}

export default function WeaveBackdrop({ released, onDone }: Props) {
const canvasRef = useRef<HTMLCanvasElement | null>(null);
const releasedRef = useRef(released);
const onDoneRef = useRef(onDone);
releasedRef.current = released;
onDoneRef.current = onDone;

useEffect(() => {
const canvas = canvasRef.current;
if (!canvas) return;
const ctx = canvas.getContext("2d");
if (!ctx) return;

let raf = 0;
let W = 0, H = 0;
const dpr = Math.min(1.25, window.devicePixelRatio || 1);
const resize = () => {
W = window.innerWidth;
H = window.innerHeight;
canvas.width = Math.max(1, Math.floor(W * dpr));
canvas.height = Math.max(1, Math.floor(H * dpr));
canvas.style.width = `${W}px`;
canvas.style.height = `${H}px`;
};
resize();
window.addEventListener("resize", resize);

let t = 0;
let life = 0;
let last = performance.now();
const lines: WeaveLine[] = [];
let releaseAt = -1;
let doneCalled = false;

// 1本生成して配列へ(織りフェーズ専用)
const genLine = () => {
const phase = PHASES[Math.floor(life * PHASES.length) % PHASES.length];
const radius = phase.radius + 0.01 * Math.sin(life * Math.PI * 2);
const height = phase.height + 0.05 * Math.cos(life * Math.PI * 2);
const pts: number[] = [];
const scale = Math.min(W, H) * 0.5;
for (let i = 0; i < POINTS_PER_LINE; i++) {
const _t = t + i * 0.04;
const r = Math.exp(radius * _t) * (1 + phase.noise * Math.sin(5 * _t + life * Math.PI * 2));
const x = r * Math.cos(_t) * (1 + 0.1 * Math.sin(3 * _t));
const y = r * Math.sin(_t) * (1 + 0.1 * Math.cos(2 * _t));
const z = height * _t + 5 * Math.sin(life * _t * 0.5);
const s = FOCAL / (FOCAL + z);
pts.push(W / 2 + x * s * scale, H / 2 + y * s * scale);
}
lines.push({ pts, ox: 0, oy: 0, vx: 0, vy: 0 });
if (lines.length > MAX_LINES) lines.shift();
};

// 初回描画前にトレイルを Warm-up(真っ黒から始まらないように)
for (let i = 0; i < MAX_LINES; i++) {
life = (life + 0.05 / 60 * (1 + Math.sin(life * Math.PI * 2))) % 1;
genLine();
t += 0.1;
}

const frame = (now: number) => {
raf = requestAnimationFrame(frame);
const dt = Math.min(0.05, (now - last) / 1000);
last = now;

const isReleased = releasedRef.current;

// ── 解放瞬間: 各線に「中心から外向き」の直進速度を割り振る ──
if (isReleased && releaseAt < 0) {
releaseAt = now;
for (const ln of lines) {
const mid = Math.floor(ln.pts.length / 4) * 2; // 中点付近の座標
let dx = ln.pts[mid] - W / 2;
let dy = ln.pts[mid + 1] - H / 2;
const d = Math.hypot(dx, dy);
if (d < 1) { const a = Math.random() * Math.PI * 2; dx = Math.cos(a); dy = Math.sin(a); }
else { dx /= d; dy /= d; }
const sp = EXIT_SPEED_MIN + Math.random() * EXIT_SPEED_VAR;
ln.vx = dx * sp;
ln.vy = dy * sp;
}
}

if (!isReleased) {
// ── 織りフェーズ: ライフサイクル進行 + 1本生成 ──
life = (life + 0.05 * dt * (1 + Math.sin(life * Math.PI * 2))) % 1;
genLine();
t += 0.1 * (dt * 60);
} else {
// ── 退場フェーズ: 回転停止、加速しながら直進 ──
const et = (now - releaseAt) / 1000;
const boost = 1 + EXIT_ACCEL * et;
for (const ln of lines) {
ln.ox += ln.vx * dt * boost;
ln.oy += ln.vy * dt * boost;
}
if (et >= EXIT_DURATION && !doneCalled) {
doneCalled = true;
onDoneRef.current?.();
}
}

// ── 描画 ──
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, W, H);
ctx.lineWidth = 1.2;
ctx.lineJoin = "round";
const n = lines.length;
for (let i = 0; i < n; i++) {
const ln = lines[i];
const age = (i + 1) / n;
ctx.strokeStyle = `rgba(255, 247, 220, ${0.05 + age * 0.35})`;
ctx.save();
ctx.translate(ln.ox, ln.oy);
ctx.beginPath();
ctx.moveTo(ln.pts[0], ln.pts[1]);
for (let j = 2; j < ln.pts.length; j += 2) ctx.lineTo(ln.pts[j], ln.pts[j + 1]);
ctx.stroke();
ctx.restore();
}
};

const handleVisibility = () => {
if (document.hidden) cancelAnimationFrame(raf);
else { last = performance.now(); raf = requestAnimationFrame(frame); }
};
document.addEventListener("visibilitychange", handleVisibility);
raf = requestAnimationFrame(frame);

return () => {
cancelAnimationFrame(raf);
window.removeEventListener("resize", resize);
document.removeEventListener("visibilitychange", handleVisibility);
};
}, []);

return (
<canvas
ref={canvasRef}
style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
/>
);
}