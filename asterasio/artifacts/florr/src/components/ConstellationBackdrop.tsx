import { useEffect, useRef } from "react";

// Starborne Garden 星座アニメ(React移植版 / ロゴ背景専用)
// 親要素(ロゴ領域)全体にリップル操作が効く。canvas自体はpointer-events:none。
const CONFIG = {
particleCount: 140, // デモ500 → 140(O(N²)接続判定を約1/13に)
connectRadius: 70,
maxLineWidth: 2.2,
minLineWidth: 0.3,
lineAlphaFactor: 0.55,
decayRate: 0.98,
reconnectionTime: 1500,
cameraZ: 400,
trailFade: 0.12, // トレイルの濃さ(destination-out)
};

interface P {
n: number; a: number; baseRadius: number; omega: number;
theta: number; speed: number; hue: number;
reconnectTimer: number; rippleX: number; rippleY: number;
screenX: number; screenY: number; scale: number;
}

function makeParticle(): P {
const baseRadius = Math.random() * 200 + 50; // [50,250] ユニット(orbitScale倍)
return {
n: Math.floor(Math.random() * 3) + 1,
a: Math.random() * 5 + 2,
baseRadius,
omega: Math.random() * 0.01 - 0.005,
theta: Math.random() * Math.PI * 2,
speed: Math.random() * 0.002 + 0.001,
hue: (baseRadius / 200) * 60 + 270, // 270〜330(紫〜ピンク)
reconnectTimer: 0,
rippleX: 0, rippleY: 0,
screenX: 0, screenY: 0, scale: 1,
};
}


export default function ConstellationBackdrop() {
const canvasRef = useRef<HTMLCanvasElement | null>(null);

useEffect(() => {
const canvas = canvasRef.current;
if (!canvas) return;
const ctx = canvas.getContext("2d");
if (!ctx) return;
const host = canvas.parentElement ?? canvas; // ロゴ領域コンテナ全体を操作対象に

let W = 0, H = 0, orbitScale = 1;
const dpr = Math.min(1.5, window.devicePixelRatio || 1);
const resize = () => {
const rect = host.getBoundingClientRect();
W = rect.width; H = rect.height;
canvas.width = Math.max(1, Math.floor(W * dpr));
canvas.height = Math.max(1, Math.floor(H * dpr));
// 小さい画面(モバイル上半分)では軌道を縮めて収める
orbitScale = Math.max(0.45, Math.min(1.1, Math.min(W, H) / 560));
};
resize();
window.addEventListener("resize", resize);

const particles: P[] = Array.from({ length: CONFIG.particleCount }, makeParticle);

// ── リップル操作(ロゴ領域内のみ) ──
let isDown = false, downTime = 0, lastX = 0, lastY = 0;
const onDown = (e: PointerEvent) => { isDown = true; downTime = Date.now(); lastX = e.clientX; lastY = e.clientY; };
const onMove = (e: PointerEvent) => {
if (!isDown) return;
const dx = e.clientX - lastX, dy = e.clientY - lastY;
lastX = e.clientX; lastY = e.clientY;
for (const p of particles) { p.rippleX += dx * 0.001; p.rippleY += dy * 0.001; }
};
const onUp = () => {
if (!isDown) return;
if (Date.now() - downTime < 500) {
for (const p of particles) {
p.rippleX += (Math.random() - 0.5) * 10;
p.rippleY += (Math.random() - 0.5) * 10;
}
} else {
for (const p of particles) p.reconnectTimer = CONFIG.reconnectionTime; // 長押しで線が消える
}
isDown = false;
};
host.addEventListener("pointerdown", onDown);
host.addEventListener("pointermove", onMove);
host.addEventListener("pointerup", onUp);
host.addEventListener("pointercancel", onUp);

let raf = 0;
let time = 0;
let last = performance.now();

const render = (now: number) => {
raf = requestAnimationFrame(render);
const dt = Math.min(50, now - last);
last = now;
time += dt;

// トレイル: destination-outでアルファだけ減衰(canvasは透明を保つ)
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.globalCompositeOperation = "destination-out";
ctx.fillStyle = `rgba(0,0,0,${CONFIG.trailFade})`;
ctx.fillRect(0, 0, W, H);
ctx.globalCompositeOperation = "source-over";

// 更新 + 投影(中心=ロゴ領域の中心)
for (const p of particles) {
p.theta += p.speed * (dt / 16);
const r = (p.baseRadius + p.a * Math.cos(p.n * p.theta + p.omega * time)) * orbitScale;
const x = Math.cos(p.theta) * r + p.rippleX;
const y = Math.sin(p.theta) * r + p.rippleY;
const z = Math.sin(p.theta * 0.7) * r * 0.3;
p.rippleX *= CONFIG.decayRate;
p.rippleY *= CONFIG.decayRate;
if (p.reconnectTimer > 0) p.reconnectTimer = Math.max(0, p.reconnectTimer - dt);
const scale = CONFIG.cameraZ / (CONFIG.cameraZ - z);
p.screenX = x * scale + W / 2;
p.screenY = y * scale + H / 2;
p.scale = scale;
}

// 接続線
const R = CONFIG.connectRadius;
for (let i = 0; i < particles.length; i++) {
const p1 = particles[i];
if (p1.reconnectTimer > 0) continue;
for (let j = i + 1; j < particles.length; j++) {
const p2 = particles[j];
if (p2.reconnectTimer > 0) continue;
const dx = p1.screenX - p2.screenX;
const dy = p1.screenY - p2.screenY;
const d2 = dx * dx + dy * dy;
if (d2 >= R * R) continue;
const t = 1 - Math.sqrt(d2) / R;
ctx.beginPath();
ctx.moveTo(p1.screenX, p1.screenY);
ctx.lineTo(p2.screenX, p2.screenY);
ctx.strokeStyle = `hsla(${(p1.hue + p2.hue) / 2}, 100%, 70%, ${t * CONFIG.lineAlphaFactor})`;
ctx.lineWidth = CONFIG.minLineWidth + (CONFIG.maxLineWidth - CONFIG.minLineWidth) * t;
ctx.stroke();
}
}

// 粒子本体
for (const p of particles) {
ctx.beginPath();
ctx.arc(p.screenX, p.screenY, 1.2 * p.scale, 0, Math.PI * 2);
ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, 0.8)`;
ctx.fill();
}
};
raf = requestAnimationFrame(render);

return () => {
cancelAnimationFrame(raf);
window.removeEventListener("resize", resize);
host.removeEventListener("pointerdown", onDown);
host.removeEventListener("pointermove", onMove);
host.removeEventListener("pointerup", onUp);
host.removeEventListener("pointercancel", onUp);
};
}, []);

return (
<canvas
ref={canvasRef}
className="absolute inset-0 h-full w-full pointer-events-none"
aria-hidden="true"
/>
);
}