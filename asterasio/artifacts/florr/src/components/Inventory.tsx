import type { PetalTemplate } from "../game/gameState";
import { petalImg } from "../game/assets";

interface InventoryProps {
  onClose: () => void;
  onEquip: (template: PetalTemplate) => void;
}

// Available petals in this version (basic + infinite-heal leaf)
const INVENTORY_PETALS: Array<PetalTemplate & { displayName: string; description: string }> = [
  {
    name: "basic",
    file: "basic.svg",
    displayName: "Basic",
    description: "基本のペタル",
    damage: 15,
    heal: 0,
    radius: 10,
    health: 10, reload: 2.5, rarity: "common",
  },
  {
    name: "leaf",
    file: "leaf.svg",
    displayName: "Leaf",
    description: "体力回復 (無限)",
    damage: 8,
    heal: 9999,
    radius: 11,
    health: 20, reload: 2.5, rarity: "common",
  },
];

export default function Inventory({ onClose, onEquip }: InventoryProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: "rgba(30, 80, 160, 0.96)",
          border: "2px solid rgba(120,180,255,0.5)",
          borderRadius: 12,
          minWidth: 300,
          maxWidth: 420,
          boxShadow: "0 8px 40px rgba(0,0,0,0.7)",
          fontFamily: "'Ubuntu', 'Segoe UI', sans-serif",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 14px 8px",
            borderBottom: "1px solid rgba(120,180,255,0.25)",
          }}
        >
          <span style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>Inventory</span>
          <button
            onClick={onClose}
            style={{
              background: "#cc3333",
              border: "none",
              borderRadius: 6,
              color: "#fff",
              fontWeight: "bold",
              fontSize: 14,
              width: 24, height: 24,
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >✕</button>
        </div>

        {/* Subtitle */}
        <div style={{ padding: "6px 14px", color: "rgba(200,220,255,0.7)", fontSize: 11 }}>
          クリックしてペタルを装備
        </div>

        {/* Petal grid */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            padding: "8px 14px 16px",
          }}
        >
          {INVENTORY_PETALS.map((p) => {
            const img = petalImg(p.file);
            const hasImg = img && img.complete && img.naturalWidth > 0;
            return (
              <button
                key={p.file + p.displayName}
                onClick={() => { onEquip(p); }}
                title={p.description}
                style={{
                  width: 70, height: 80,
                  background: "rgba(10, 40, 100, 0.85)",
                  border: "2px solid rgba(100, 160, 255, 0.45)",
                  borderRadius: 10,
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  padding: 4,
                  transition: "border-color 0.15s, background 0.15s",
                  color: "#fff",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(150,200,255,0.9)";
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(30,80,180,0.95)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(100,160,255,0.45)";
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(10,40,100,0.85)";
                }}
              >
                {hasImg ? (
                  <img src={img.src} style={{ width: 38, height: 38, objectFit: "contain" }} alt={p.displayName} />
                ) : (
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.25)" }} />
                )}
                <span style={{ fontSize: 10, color: "rgba(220,235,255,0.9)", textAlign: "center", lineHeight: 1.2 }}>
                  {p.displayName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer hint */}
        <div
          style={{
            borderTop: "1px solid rgba(120,180,255,0.2)",
            padding: "8px 14px",
            color: "rgba(160,190,230,0.6)",
            fontSize: 10,
          }}
        >
          [Z] でインベントリを閉じる
        </div>
      </div>
    </div>
  );
}
