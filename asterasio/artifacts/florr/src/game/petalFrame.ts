import type { CSSProperties } from "react";

// ペタルの背景(レアリティ色 + 内側の黒い縁)の調整値
export const PETAL_FRAME_BORDER_PX = 6;       // 縁の太さ(px)
export const PETAL_FRAME_BORDER_ALPHA = 0.15; // 縁の黒の濃さ(0=透明 〜 1=真っ黒)

export function petalFrameStyle(color: string): CSSProperties {
  return {
    background: color,
    border: `${PETAL_FRAME_BORDER_PX}px solid rgba(0,0,0,${PETAL_FRAME_BORDER_ALPHA})`,
  };
}