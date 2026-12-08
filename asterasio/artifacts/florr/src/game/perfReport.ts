// 読み込みの内訳をテキストにする(アドレスに ?perf を付けたときだけ使う)
export function perfReport(preloadMs: number): string {
  const rs = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  const by = new Map<string, { n: number; enc: number; dec: number }>();
  let enc = 0, dec = 0;
  for (const r of rs) {
    const m = /game-assets\/([^/]+)\/(?:(ingame|ui)\/)?/.exec(r.name);
    const key = m ? (m[1] === "petals" && m[2] ? `petals/${m[2]}` : m[1]) : "その他";
    const e = by.get(key) ?? { n: 0, enc: 0, dec: 0 };
    e.n++; e.enc += r.encodedBodySize; e.dec += r.decodedBodySize;
    by.set(key, e);
    enc += r.encodedBodySize; dec += r.decodedBodySize;
  }
  const kb = (b: number) => Math.round(b / 1024);
  const tail = (u: string) => { try { return decodeURIComponent(u.split("/").slice(-2).join("/")); } catch { return u; } };
  const lines = [...by.entries()].sort((a, b) => b[1].dec - a[1].dec)
    .map(([k, v]) => `${k}: ${v.n}枚 ${kb(v.dec)}KB`);
  const slow = [...rs].sort((a, b) => b.duration - a.duration).slice(0, 6)
    .map((r) => `${tail(r.name)} ${Math.round(r.duration)}ms ${kb(r.decodedBodySize)}KB`);
  return [
    `ページ全体 ${Math.round(performance.now())}ms / アセット読み込み ${Math.round(preloadMs)}ms`,
    `通信 ${rs.length}件 / 送信 ${kb(enc)}KB / 展開後 ${kb(dec)}KB` + (dec > enc * 1.5 ? "(圧縮あり)" : "(圧縮なし?)"),
    "--- 種類別(展開後の量) ---", ...lines,
    "--- 遅い順 ---", ...slow,
  ].join("\n");
}
export function showPerf(text: string): void {
  const pre = document.createElement("pre");
  pre.textContent = text;
  pre.style.cssText =
    "position:fixed;left:8px;top:8px;right:8px;z-index:99999;margin:0;padding:10px;" +
    "background:rgba(0,0,0,0.88);color:#fff;font:12px/1.4 monospace;white-space:pre-wrap;" +
    "border-radius:6px;max-height:90vh;overflow:auto";
  pre.onclick = () => pre.remove(); // タップで閉じる
  document.body.appendChild(pre);
}