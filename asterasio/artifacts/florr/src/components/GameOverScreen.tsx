import { useEffect, useState } from "react";

interface GameOverProps {
  onClose?: () => void;     // 画面を閉じる(死んだまま。/revive で復活できる)
  onContinue?: () => void;  // スタート画面に戻る
}

// ── 調整用の値 ──
const BACKDROP_FADE_MS = 1200; // 周りの黒いやつがフェードインする時間
const BUTTON_DELAY_MS = 900;   // ボタンが出始めるまでの待ち時間
const BUTTON_FADE_MS = 600;    // ボタンがフェードインする時間
const BOX_RADIUS = 4;          // 四角の角の丸み
const BORDER_PX = 3;           // 四角の縁の太さ
const BORDER_ALPHA = 0.2;      // 縁の黒の濃さ

const FONT = "'Ubuntu', 'Segoe UI', sans-serif";

// 文字に黒い縁を付ける(8方向に影を重ねる)
const OUTLINE =
  "-2px 0 #000, 2px 0 #000, 0 -2px #000, 0 2px #000, -2px -2px #000, 2px -2px #000, -2px 2px #000, 2px 2px #000";

function ActionButton({
  label, color, enabled, onClick,
}: { label: string; color: string; enabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={!enabled}
      style={{
        minWidth: 160,
        padding: "12px 22px",
        background: color,
        border: `${BORDER_PX}px solid rgba(0,0,0,${BORDER_ALPHA})`,
        borderRadius: BOX_RADIUS,
        color: "#fff",
        fontFamily: FONT,
        fontSize: 22,
        fontWeight: 700,
        textShadow: OUTLINE,
        cursor: enabled ? "pointer" : "default",
        transition: "transform 0.08s",
      }}
      onMouseDown={(e) => { if (enabled) e.currentTarget.style.transform = "scale(0.96)"; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
    >
      {label}
    </button>
  );
}

// ゲームは止めない。黒い背景とボタン(Close / Continue)だけを出す。
// 値が渡されなくても(プレビューで単体表示しても)落ちないように、初期値を入れてある
export default function GameOverScreen({
  onClose = () => {}, onContinue = () => {},
}: GameOverProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), BUTTON_DELAY_MS + BUTTON_FADE_MS / 2);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        userSelect: "none",
        pointerEvents: "none", // 背景はクリックを通す(チャットなどを使えるように)
      }}
    >
      <style>{`
        @keyframes goBackdrop { from { opacity: 0; } to { opacity: 1; } }
        @keyframes goButtons  { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      {/* 周りの黒いやつ(フェードイン) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.45), rgba(0,0,0,0.8))",
          animation: `goBackdrop ${BACKDROP_FADE_MS}ms ease-out both`,
        }}
      />

      {/* ボタン(少し遅れてフェードイン) */}
      <div
        style={{
          position: "relative",
          display: "flex",
          gap: 14,
          flexWrap: "wrap",
          justifyContent: "center",
          pointerEvents: ready ? "auto" : "none",
          animation: `goButtons ${BUTTON_FADE_MS}ms ease-out ${BUTTON_DELAY_MS}ms both`,
        }}
      >
        <ActionButton label="Close" color="#6b6b6b" enabled={ready} onClick={onClose} />
        <ActionButton label="Continue" color="#1dd129" enabled={ready} onClick={onContinue} />
      </div>
    </div>
  );
}
