import { useEffect, useState } from "react";
import Game from "./game/Game";
import StartScreen from "./components/StartScreen";
import AssetLoadingScreen from "./components/AssetLoadingScreen";
import HomeTopLeftIcons from "./components/HomeTopLeftIcons";
import { preloadAssets } from "./game/assets";
import type { AssetLoadProgress } from "./game/assets";
import { MOB_DEFS } from "./game/constants";
import { MOB_PARTS } from "./game/mobParts";
import { PETAL_DEFS } from "./game/petalStats";
import type { Biome } from "./game/constants";
import { allIngamePetalFiles, prefetchUiPetals } from "./game/petalFiles";
import { perfReport, showPerf } from "./game/perfReport";


type Screen = "start" | "playing";

export default function App() {
const [screen, setScreen] = useState<Screen>("start");
const [selectedMap, setSelectedMap] = useState<Biome>("garden");
const [assetsReady, setAssetsReady] = useState(false); // 読み込み完了(退場演出開始)
const [loadingDone, setLoadingDone] = useState(false); // 退場演出完了
const [postLoadFade, setPostLoadFade] = useState(false); // ホーム側の黒カーテン
const [gameKey, setGameKey] = useState(0);
const [loadProgress, setLoadProgress] = useState<AssetLoadProgress>({
percent: 0,
completed: 0,
total: 1,
label: "loading assets…",
});

// ── アセット先読み(完了したら assetsReady → 糸の退場演出が始まる) ──
useEffect(() => {
const mobFiles = [...new Set(Object.values(MOB_DEFS).map((d) => d.file))];
  const petalFiles = allIngamePetalFiles();
  console.time("assets");
  performance.setResourceTimingBufferSize(3000);
  const t0 = performance.now();
  preloadAssets(mobFiles, petalFiles, MOB_PARTS, setLoadProgress).then(() => {
      console.timeEnd("assets");
   // showPerf(perfReport(performance.now() - t0)); // 診断用。測り終わったらこの行を消す // 読み込み時間の計測(開発中だけ。あとで消してOK)
    setAssetsReady(true);
    setTimeout(prefetchUiPetals, 1000); // スロット・インベントリ用の画像を裏で先読み
  });
}, []);

// ── ホーム切替後に黒カーテンを1枚噛ませる ──
useEffect(() => {
if (loadingDone) setPostLoadFade(true);
}, [loadingDone]);

// ── 退場演出が完了するまではローディング画面を維持 ──
if (!loadingDone) {
return (
<AssetLoadingScreen
progress={loadProgress}
released={assetsReady}
onExitComplete={() => setLoadingDone(true)}
/>
);
}

return (
<>
{postLoadFade && (
<div
className="fixed inset-0 z-[999] bg-black pointer-events-none"
style={{ animation: "black-curtain-out 0.6s ease-out both" }}
onAnimationEnd={() => setPostLoadFade(false)}
/>
)}
<HomeTopLeftIcons screen={screen} />
{screen === "playing" ? (
  <Game
    key={gameKey}
    selectedMap={selectedMap}
    onBack={() => setScreen("start")}
    onRetry={() => setGameKey((k) => k + 1)} />
) : (
<StartScreen
selectedMap={selectedMap}
onSelectMap={setSelectedMap}
onStart={() => setScreen("playing")}
/>
)}
</>
);
}