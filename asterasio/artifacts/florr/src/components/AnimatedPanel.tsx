import { useEffect, useState } from "react";

interface Props {
open: boolean;
children: React.ReactNode;
duration?: number;
style?: React.CSSProperties; // top/left など「置き場所」の指定をここに渡す
zIndex?: number; // ボタン列より必ず低い値を渡すこと
}

export default function AnimatedPanel({ open, children, duration = 220, style, zIndex = 5 }: Props) {
const [mounted, setMounted] = useState(open);
const [visible, setVisible] = useState(false);

  useEffect(() => {
  if (open) {
  setMounted(true);
  let id2 = 0;
  const id1 = requestAnimationFrame(() => {
  id2 = requestAnimationFrame(() => setVisible(true));
  });
  return () => { cancelAnimationFrame(id1); cancelAnimationFrame(id2); };
  } else {
  setVisible(false);
  const t = setTimeout(() => setMounted(false), duration);
  return () => clearTimeout(t);
  }
  }, [open, duration]);

if (!mounted) return null;

return (
// 外側: overflow hiddenの「窓」。中身の自然な高さぶんだけ場所を確保する
<div style={{ ...style, zIndex, overflow: "hidden", pointerEvents: visible ? "auto" : "none" }}>
{/* 内側: これがtranslateYで上下にスライドする実体。窓の外に出ている間は見えない */}
<div
style={{
transform: visible ? "translateY(0%)" : "translateY(-100%)",
transition: `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)`,
}}
>
{children}
</div>
</div>
);
}