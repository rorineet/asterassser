import { useState, useEffect } from "react";
import { Settings, User, ScrollText, Trophy, Castle, Bug, Star, Feather, Fish, Compass } from "lucide-react";
import SettingsPanel from "./SettingsPanel";
import AccountPanel from "./AccountPanel";
import ChangelogPanel from "./ChangelogPanel";
import AchievementsPanel from "./AchievementsPanel";
import GuildPanel from "./GuildPanel";
import MobGalleryPanel from "./MobGalleryPanel";
import AnimatedPanel from "./AnimatedPanel";



function DiscordIcon({
  size = 20,
  color = "#fff",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.128 12.3 12.3 0 0 1-1.873.891.076.076 0 0 0-.04.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.673-3.548-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.418 2.157-2.418 1.211 0 2.176 1.095 2.157 2.418 0 1.334-.955 2.419-2.157 2.419Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.418 2.157-2.418 1.211 0 2.176 1.095 2.157 2.418 0 1.334-.946 2.419-2.157 2.419Z" />
    </svg>
  );
}

    function IconBtn({
    color,
    onClick,
    children,
    label,
    spinOnHover,
    }: {
    color: string;
    onClick?: () => void;
    children: React.ReactNode;
    label: string;
    spinOnHover?: boolean;
    }) {
    const [hover, setHover] = useState(false);
    return (
    <div
    style={{ position: "relative", display: "inline-block" }}
    onMouseEnter={() => setHover(true)}
    onMouseLeave={() => setHover(false)}
    >
      <button
      onClick={onClick}
      tabIndex={-1}
      style={{
      width: 40,
      height: 40,
      borderRadius: 8,
      background: color,
      border: "2px solid #0D2205",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      }}
      >
    <div
    style={{
    display: "flex",
    transform: spinOnHover && hover ? "rotate(180deg)" : "rotate(0deg)",
    transition: "transform 0.35s ease",
    }}
    >
    {children}
    </div>
    </button>
  {hover && (
  <div
  style={{
  position: "absolute",
  top: "calc(100% + 10px)",
  left: "50%",
  transform: "translateX(-50%)",
  background: "rgba(0,0,0,0.50)",
  border: "1.5px solid #000",
  borderRadius: 4,
  padding: "3px 8px",
  color: "#fff",
  fontSize: 12,
  fontWeight: 600,
  whiteSpace: "nowrap",
  pointerEvents: "none",
  zIndex: 20,
  textShadow: "-1px -1px 0  #000, -1px 1px 0 #000, 1px 1pxx 0 #000",
  }}
  >
  {label}
  </div>
  )}
  </div>
  );
  }



// 新規追加
function SlideGroup({ show, children }: { show: boolean; children: React.ReactNode }) {
const [mounted, setMounted] = useState(show);
const [visible, setVisible] = useState(show);

useEffect(() => {
if (show) {
setMounted(true);
let id2 = 0;
const id1 = requestAnimationFrame(() => {
id2 = requestAnimationFrame(() => setVisible(true));
});
return () => { cancelAnimationFrame(id1); cancelAnimationFrame(id2); };
} else {
setVisible(false);
const t = setTimeout(() => setMounted(false), 180);
return () => clearTimeout(t);
}
}, [show]);

if (!mounted) return null;

return (
<div
style={{
position: "absolute", top: 0, left: 0,
display: "flex", gap: 10,
transform: visible ? "translateY(0)" : "translateY(-60px)",
transition: "transform 0.18s ease",
pointerEvents: visible ? "auto" : "none",
}}
>
{children}
</div>
);
}



type PanelKey = "settings" | "account" | "changelog" | "achievements" | "guild" | "mobGallery" | null;

    export default function HomeTopLeftIcons({ screen }: { screen: "start" | "playing" }) {
    const [openPanel, setOpenPanel] = useState<PanelKey>(null);

    // 画面が切り替わったら、settings以外のパネルは強制的に閉じる
    useEffect(() => {
    setOpenPanel(p => (p === "settings" ? p : null));
    }, [screen]);

    const togglePanel = (key: PanelKey) => setOpenPanel(p => (p === key ? null : key));

    return (
    <>
    <div className="absolute top-3 left-3 flex" style={{ gap: 10, zIndex: 10 }}>
    <IconBtn color="#778899" label="setting" spinOnHover onClick={() => togglePanel("settings")}>
    <Settings size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>

    {/* Settingsの右側、ホーム/プレイ中でアイコン群がスライド入れ替わる領域 */}
    <div style={{ position: "relative", width: 300, height: 40 }}>
    <SlideGroup show={screen === "start"}>
    <IconBtn color="#7c3aed" label="account" onClick={() => togglePanel("account")}>
    <User size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
    <IconBtn color="#3cb371" label="changelog" onClick={() => togglePanel("changelog")}>
    <ScrollText size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
    <IconBtn color="#5865F2" label="discord link" onClick={() => window.open("https://discord.gg/t2pkwCYT6A", "_blank")}>
    <DiscordIcon />
    </IconBtn>
    </SlideGroup>

    <SlideGroup show={screen === "playing"}>
      <IconBtn color="#D45658" label="achievements" onClick={() => togglePanel("achievements")}>
    <Trophy size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
      <IconBtn color="#65D1D5" label="guild" onClick={() => togglePanel("guild")}>
    <Castle size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
      <IconBtn color="#D6CF5F" label="mob gallery" onClick={() => togglePanel("mobGallery")}>
    <Bug size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
    <IconBtn color="#A4E973" label="shop" onClick={() => console.log("shop")}>
    <Star size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
    <IconBtn color="#c77dd1" label="mount" onClick={() => console.log("mount")}>
    <Feather size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
    <IconBtn color="#2e86ab" label="fishing" onClick={() => console.log("fishing")}>
    <Fish size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
    <IconBtn color="#8b6b3d" label="expedition" onClick={() => console.log("expedition")}>
    <Compass size={22} color="#fff" strokeWidth={2.5} />
    </IconBtn>
    </SlideGroup>
    </div>
    </div>

    <AnimatedPanel open={openPanel === "settings"} zIndex={5} style={{ position: "fixed", top: 60, left: 12 }}>
    <SettingsPanel onClose={() => setOpenPanel(null)} />
    </AnimatedPanel>
    <AnimatedPanel open={openPanel === "account"} zIndex={5} style={{ position: "fixed", top: 60, left: 12 }}>
    <AccountPanel onClose={() => setOpenPanel(null)} />
    </AnimatedPanel>
      <AnimatedPanel open={openPanel === "changelog"} zIndex={5} style={{ position: "fixed", top: 60, left: 12 }}>
      <ChangelogPanel onClose={() => setOpenPanel(null)} />
      </AnimatedPanel>
      <AnimatedPanel open={openPanel === "achievements"} zIndex={5} style={{ position: "fixed", top: 60, left: 12 }}>
      <AchievementsPanel onClose={() => setOpenPanel(null)} />
      </AnimatedPanel>
      <AnimatedPanel open={openPanel === "guild"} zIndex={5} style={{ position: "fixed", top: 60, left: 12 }}>
      <GuildPanel onClose={() => setOpenPanel(null)} />
      </AnimatedPanel>
      <AnimatedPanel open={openPanel === "mobGallery"} zIndex={5} style={{ position: "fixed", top: 60, left: 12 }}>
      <MobGalleryPanel onClose={() => setOpenPanel(null)} />
      </AnimatedPanel>


  </>
  );
  }
