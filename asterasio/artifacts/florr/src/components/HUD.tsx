import type { SlotItem } from "../game/slotTypes";
import { useEffect, useLayoutEffect, useRef } from "react";
import { drawPlayer } from "../game/renderer";
import { petalFrameStyle, PETAL_FRAME_BORDER_ALPHA } from "../game/petalFrame";
import { RARITY_COLOR } from "../game/constants";
  
const FONT = "'Ubuntu', 'Segoe UI', sans-serif";
const HUD_TOP_OFFSET = 65; // ボタン列と被らない位置まで下げる(この数値だけ変えれば上下調整できます)
const SLOT_DARK = `rgba(0,0,0,${PETAL_FRAME_BORDER_ALPHA})`; // 暗い色(=今の枠の色)。もっと濃くしたいなら、数字を直接書き換える
const SLOT_SWEEP_TURNS = 6;      // リロードのあいだに、扇が何回転するか
const TOTEM_BADGE_SIDE: "top" | "bottom" = "top";
const TOTEM_BADGE_SIZE = 26;
const TOTEM_BADGE_COLOR = "#4cc84c";
const TOTEM_HIDE_OFFSET = TOTEM_BADGE_SIDE === "top" ? 18 : -18;
const SLOT_SWEEP_START_DEG = 0;  // 回転の始まりの角度(0=時計の12時の位置。そこから時計回り)
const SLOT_SWEEP_END_DEG = 0;    // リロード完了のときの角度(始まりと違う位置で終わらせたいときだけ変える)
const slotEase = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t); // ゆっくり → 加速 → ゆっくり

import { petalUiSrc } from "../game/assets";

interface HUDProps {
  health: number;
  maxHealth: number;
  shield?: number;     
  xp: number;
  xpNeeded: number;
  level: number;
  score: number;
  kills: number;
  muteki: boolean;
  attacking?: boolean;
  primarySlots: (SlotItem | null)[];
  secondarySlots: (SlotItem | null)[];
  onSlotPointerDown: (source: 'primary' | 'secondary', idx: number, item: SlotItem, e: React.PointerEvent) => void;
  onSlotShiftClick: (source: 'primary' | 'secondary', idx: number) => void;
  slotFxRef?: { current: ({ reload: number; hp: number; stacks?: number } | null)[] };

}

function PlayerFaceIcon({ size = 44 }: { size?: number }) {
const canvasRef = useRef<HTMLCanvasElement>(null);
const RES = size * 1.6; // 表示サイズより内部解像度を大きくして、顔をずらす余白を作る
useEffect(() => {
const canvas = canvasRef.current;
const ctx = canvas?.getContext("2d");
if (!canvas || !ctx) return;
ctx.clearRect(0, 0, canvas.width, canvas.height);
const cx = canvas.width / 2 + 10; // ← この数値だけで右にずらせる(数値を増減して調整)
const cy = canvas.height / 2;
drawPlayer(ctx, cx, cy, RES * 0.42, 0, false, false, false, 0);
}, [size, RES]);
return <canvas ref={canvasRef} width={RES} height={RES} style={{ width: size, height: size, pointerEvents: "none" }} />;
}


const SWAP_ANIM_MS = 220; // 入れ替えにかかる時間(ミリ秒)
// 絵を、(dx,dy)離れた位置から、元の位置まで動かす
function fly(img: HTMLElement | null, dx: number, dy: number, scale: number) {
  if (!img) return;
  img.style.zIndex = "50";
  const anim = img.animate(
    [{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }, { transform: "translate(0,0) scale(1)" }],
    { duration: SWAP_ANIM_MS, easing: "cubic-bezier(0.3, 0.1, 0.2, 1)" },
  );
  anim.onfinish = () => { img.style.zIndex = ""; };
}

function SlotCell({
item,
index,
source,
onPointerDown,
onShiftClick,
size,
fxRef,
}: {
item: SlotItem | null;
index: number;
source: 'primary' | 'secondary';
onPointerDown: (e: React.PointerEvent) => void;
onShiftClick: () => void;
size: number;
fxRef?: { current: ({ reload: number; hp: number; stacks?: number } | null)[] };
}) {
  const hpRef = useRef<HTMLDivElement>(null);
  const rlRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const badgeNumRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!fxRef || source !== "primary") return;
    let raf = 0;
    let last = 0;       // totem: 前回の数
    let shown = false;  // totem: 出ているか
    const tick = () => {
      const fx = fxRef.current[index];
      const hp = hpRef.current, rl = rlRef.current;
      
      if (hp && rl && fx) {
        hp.style.height = `${(1 - fx.hp) * 100}%`;
        const t = fx.reload;
        if (t >= 1) {
          rl.style.background = "none";
        } else {
          const e = slotEase(t);
          const total = SLOT_SWEEP_TURNS * 360 + (SLOT_SWEEP_END_DEG - SLOT_SWEEP_START_DEG);
          const edge = SLOT_SWEEP_START_DEG + total * e;
          const w = 360 * e;
          rl.style.background =
            `conic-gradient(from ${edge - w}deg, transparent 0deg ${w}deg, ${SLOT_DARK} ${w}deg 360deg)`;
        }
      }
      const badge = badgeRef.current, num = badgeNumRef.current;
      if (badge && num && fx) {
        const n = Math.round(fx.stacks ?? 0);
        const show = n > 0;
        if (show) {
          if (n !== last) {
            num.textContent = String(n);
            if (n > last) num.parentElement?.animate([{ transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 160 });
          }
          last = n;
        }
        if (show !== shown) {
          shown = show;
          badge.style.opacity = show ? "1" : "0";
          badge.style.transform = show ? "translate(-50%, 0)" : `translate(-50%, ${TOTEM_HIDE_OFFSET}px)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fxRef, index, source, item]);
  
  return (
    <div
      data-slot-source={source}
      data-slot-index={index}
      onPointerDown={item ? (e) => {
      if (e.pointerType === "mouse") e.preventDefault();
      onPointerDown(e);
      } : undefined}
      onClick={item ? (e) => { if (e.shiftKey) onShiftClick(); } : undefined}
      style={{
      width: size, height: size,
      borderRadius: 0,
      ...(item
      ? petalFrameStyle(RARITY_COLOR[item.rarity])
      : { border: "none", background: "rgba(120,120,120,0.30)" }),
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      cursor: item ? "grab" : "default",
      boxShadow: "none",
      userSelect: "none",
      touchAction: "none", // タッチでドラッグできるように(ブラウザのスクロールに奪わせない)
      }}
    >
      {item && source === "primary" && (
        <>
          <div ref={hpRef} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 0, background: SLOT_DARK, pointerEvents: "none" }} />
          <div ref={rlRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
        </>
      )}
      {item && source === "primary" && (item.name === "totem" || item.name === "root") && (
        <div
          ref={badgeRef}
          style={{
            position: "absolute", left: "50%",
            ...(TOTEM_BADGE_SIDE === "top" ? { bottom: "calc(100% + 4px)" } : { top: "calc(100% + 4px)" }),
            transform: `translate(-50%, ${TOTEM_HIDE_OFFSET}px)`, opacity: 0, zIndex: 40, pointerEvents: "none",
            transition: "opacity 0.25s ease, transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)",
          }}
        >
          <div style={{
            width: TOTEM_BADGE_SIZE, height: TOTEM_BADGE_SIZE, borderRadius: "50%",
            background: TOTEM_BADGE_COLOR, border: "3px solid rgba(0,0,0,0.2)", boxSizing: "border-box",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <div ref={badgeNumRef} style={{
              color: "#fff", fontSize: 13, fontWeight: 700,
              textShadow: "-1px 0 #000, 1px 0 #000, 0 -1px #000, 0 1px #000",
            }}>0</div>
          </div>
        </div>
      )}
      
      {item && (
        <img
          src={petalUiSrc(item.file, item.rarity)}
          onError={(e) => { const el = e.currentTarget; if (el.dataset.fb !== item.file) { el.dataset.fb = item.file; el.src = `/game-assets/petals/${encodeURIComponent(item.file)}`; } }}
          draggable={false}
          style={{
            width: size * 0.93,
            height: size * 0.93,
            objectFit: "contain",
            pointerEvents: "none",
            position: "relative"
          }}
          alt={item.file}
          //onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = "0"; }}
        />
      )}
      <span style={{
        position: "absolute",
        bottom: -14,
        fontSize: 9,
        color: "rgba(255,255,255,0.45)",
        fontFamily: "'Ubuntu Mono', monospace",
        pointerEvents: "none",
      }}>
        [{index + 1}]
      </span>
    </div>
  );
}

export default function HUD({
                            health, maxHealth, shield = 0, xp, xpNeeded, level, score, kills, muteki, attacking = false, slotFxRef,
  primarySlots, secondarySlots,
  onSlotPointerDown, onSlotShiftClick,
  }: HUDProps) {
  const hpPct = Math.max(0, Math.min(1, health / maxHealth));
  const shieldPct = Math.max(0, Math.min(1, shield / maxHealth));
  const xpPct = Math.max(0, Math.min(1, xp / xpNeeded));

  // 入れ替えのモーション: 控えとスロットのペタルが、お互いの場所へ飛んで入れ替わる
  const prevSlotsRef = useRef({ p: primarySlots, s: secondarySlots });
  useLayoutEffect(() => {
    const prev = prevSlotsRef.current;
    const key = (it: SlotItem | null | undefined) => (it ? `${it.name}|${it.rarity}` : "");
    for (let i = 0; i < primarySlots.length; i++) {
      const pp = key(prev.p[i]), ps = key(prev.s[i]), np = key(primarySlots[i]), ns = key(secondarySlots[i]);
      if (pp === ps || pp !== ns || ps !== np) continue; // 入れ替えではない
      const pCell = document.querySelector(`[data-slot-source="primary"][data-slot-index="${i}"]`) as HTMLElement | null;
      const sCell = document.querySelector(`[data-slot-source="secondary"][data-slot-index="${i}"]`) as HTMLElement | null;
      if (!pCell || !sCell) continue;
      const a = pCell.getBoundingClientRect(), b = sCell.getBoundingClientRect();
      const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
      const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      const k = b.width / a.width;
      fly(pCell.querySelector("img"), dx, dy, k);       // 控えから、スロットへ
      fly(sCell.querySelector("img"), -dx, -dy, 1 / k); // スロットから、控えへ
    }
    prevSlotsRef.current = { p: primarySlots, s: secondarySlots };
  }, [primarySlots, secondarySlots]);



  return (
    <>
      {/* ── Top-left: 本家風 名前バー + レベルバー ── */}
      <div
      className="absolute flex items-start gap-4 pointer-events-none select-none"
      style={{ top: HUD_TOP_OFFSET, left: 8 }}
      >
        <div style={{ width: 58, height: 58, position: "relative", flexShrink: 0 }}>
          <div style={{ position: "absolute", left: 20, top: 0 }}>
            <PlayerFaceIcon size={58} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          {/* 名前 + HP(緑塗り)。黒い帯だけ左に10px伸ばして、プレイヤーから繋がって見えるようにする */}
          <div
            className="relative overflow-hidden"
            style={{ width: 244, height: 36, borderRadius: 18, background: "#3F3E3A", border: "3px solid #0D2205", marginLeft: -10 }}
          >
            <div
              className="absolute left-0 top-0 h-full transition-all duration-150"
              style={{ width: `${hpPct * 100}%`, background: "#89DC50", borderRadius: 18 }}
            />
            <div
              className="absolute left-0 top-0 h-full transition-all duration-150"
              style={{ width: `${shieldPct * 100}%`, background: "rgba(255,255,255,0.6)", borderRadius: 18 }}
            />
            <div
              className="absolute inset-0 flex items-center justify-center text-white font-bold"
              style={{
                fontFamily: FONT,
                fontSize: 16,
                textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
              }}
            >
              Player
            </div>
            {muteki && <div className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-cyan-200 animate-pulse" style={{ fontSize: 12 }}>　</div>}
          </div>
          
          {/* レベル + XP(黄塗り、HPバーの中央下に配置) */}
          <div
            className="relative overflow-hidden"
            style={{ width: 182, height: 21, borderRadius: 10, background: "#3F3E3A", border: "3px solid #0D2205", marginLeft: 26 }}
          >
            <div
              className="absolute left-0 top-0 h-full"
              style={{ width: `${xpPct * 100}%`, background: "#F5C542", borderRadius: 10 }}
            />
            <div
              className="absolute inset-0 flex items-center justify-center text-white font-bold"
              style={{
                fontFamily: FONT,
                fontSize: 13,
                textShadow: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
              }}
            >
              Lv.{level}
            </div>
          </div>
      </div>
      </div>


      {/* ── Bottom: Build slots ── */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-auto select-none" style={{ gap: 0 }}>
        {/* Primary row */}
        <div style={{ display: "flex", gap: 8 }}>
          {primarySlots.map((item, i) => (
            <SlotCell
              key={i}
              item={item}
              index={i}
              source="primary"
              onPointerDown={(e) => item && onSlotPointerDown("primary", i, item, e)}
              onShiftClick={() => onSlotShiftClick("primary", i)}
              fxRef={slotFxRef}
              size={64}
            />
          ))}
        </div>

        {/* Secondary row */}
        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          {secondarySlots.map((item, i) => (
            <SlotCell
              key={i}
              item={item}
              index={i}
              source="secondary"
              onPointerDown={(e) => item && onSlotPointerDown("secondary", i, item, e)}
              onShiftClick={() => onSlotShiftClick("secondary", i)}
              size={44}
            />
          ))}
        </div>
      </div>

    </>
  );
}
