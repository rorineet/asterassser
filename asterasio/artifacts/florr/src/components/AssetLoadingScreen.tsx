import WeaveBackdrop from "./WeaveBackdrop";
import type { AssetLoadProgress } from "../game/assets";

interface Props {
progress: AssetLoadProgress;
released: boolean; // 読み込み完了=退場演出開始
onExitComplete: () => void; // 退場演出完了=ホームへ
}

export default function AssetLoadingScreen({ progress, released, onExitComplete }: Props) {
return (
<div className="fixed inset-0 overflow-hidden bg-black flex items-end justify-center pb-[10%]">
<WeaveBackdrop released={released} onDone={onExitComplete} />
<div
className={`relative w-[min(50vw,420px)] transition-opacity duration-300 ${released ? "opacity-0" : "opacity-100"}`}
role="progressbar"
aria-valuemin={0}
aria-valuemax={100}
aria-valuenow={progress.percent}
aria-label={`読み込み中: ${progress.label}`}
>
<div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
<div
className="h-full rounded-full bg-white transition-[width] duration-200 ease-out"
style={{ width: `${progress.percent}%` }}
/>
</div>
</div>
</div>
);
}