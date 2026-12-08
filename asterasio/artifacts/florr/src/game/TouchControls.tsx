import { useRef, useState } from "react";
import type { MutableRefObject, PointerEvent as RPointerEvent } from "react";
import type { InputState } from "./types";

const BASE = 112;  // ジョイスティックの土台の直径(px)
const KNOB = 48;   // つまみの直径(px)
const DEAD = 0.22; // 中心付近の、反応しない範囲(土台の半径に対する割合)
const AXIS = 0.38; // 8方向の判定(sin 22.5°)。小さくすると、斜めに入りやすい
const FULL = 0.9;  // この倒し具合で、最高速(土台の半径に対する割合)


export default function TouchControls({ inputRef }: { inputRef: MutableRefObject<InputState> }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const pid = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const release = () => {
    pid.current = null;
    setKnob({ x: 0, y: 0 });
    const i = inputRef.current;
    i.up = i.down = i.left = i.right = false;
    i.lookX = 0; i.lookY = 0; i.moveX = 0; i.moveY = 0;

  };

  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const el = baseRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const R = r.width / 2;
    let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
    const len = Math.hypot(dx, dy);
    if (len > R) { dx = (dx / len) * R; dy = (dy / len) * R; }
    setKnob({ x: dx, y: dy });
    const nx = dx / R, ny = dy / R, n = Math.hypot(nx, ny);
    const i = inputRef.current;
    i.lookX = n < DEAD ? 0 : nx / n;
    i.lookY = n < DEAD ? 0 : ny / n;
    const power = n < DEAD ? 0 : Math.min(1, (n - DEAD) / (FULL - DEAD));
    i.moveX = n < DEAD ? 0 : (nx / n) * power;
    i.moveY = n < DEAD ? 0 : (ny / n) * power;
    
    if (n < DEAD) { i.up = i.down = i.left = i.right = false; return; }
    i.right = nx / n > AXIS; i.left = nx / n < -AXIS;
    i.down = ny / n > AXIS;  i.up = ny / n < -AXIS;
  };

  const hold = (key: "attack" | "defend") => ({
    onPointerDown: (e: RPointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); inputRef.current[key] = true; },
    onPointerUp: () => { inputRef.current[key] = false; },
    onPointerCancel: () => { inputRef.current[key] = false; },
  });

  const btn = "pointer-events-auto absolute rounded-full border border-white/30 bg-white/15 text-white/80 flex items-center justify-center active:bg-white/35";

  return (
    <div
      className="absolute inset-0 z-20 pointer-events-none select-none"
      style={{ WebkitUserSelect: "none", WebkitTouchCallout: "none", touchAction: "none" }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        ref={baseRef}
        className="pointer-events-auto absolute rounded-full border border-white/30 bg-white/10"
        style={{ left: 24, bottom: 24, width: BASE, height: BASE, touchAction: "none" }}
        onPointerDown={(e) => { if (pid.current !== null) return; pid.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
        onPointerMove={(e) => { if (e.pointerId === pid.current) move(e); }}
        onPointerUp={(e) => { if (e.pointerId === pid.current) release(); }}
        onPointerCancel={(e) => { if (e.pointerId === pid.current) release(); }}
      >
        <div
          className="absolute rounded-full bg-white/40"
          style={{ width: KNOB, height: KNOB, left: BASE / 2 - KNOB / 2 + knob.x, top: BASE / 2 - KNOB / 2 + knob.y, pointerEvents: "none" }}
        />
      </div>

      <div className={btn} style={{ right: 20, bottom: 20, width: 76, height: 76, fontSize: 14, touchAction: "none" }} {...hold("attack")}>A</div>
      <div className={btn} style={{ right: 104, bottom: 52, width: 60, height: 60, fontSize: 12, touchAction: "none" }} {...hold("defend")}>B</div>
    </div>
  );
}