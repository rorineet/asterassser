import re, sys
from pathlib import Path
R = "common unusual rare epic legendary mythic ultra super omega unique".split()
S = re.compile(r"^(.*)_(" + "|".join(R + ["any"]) + r")\.svg$")
def sp(f):
    m = S.match(f)
    return (m.group(1), m.group(2)) if m else (f[:-4], None)
def nm(d): return {p.name for p in d.glob("*.svg")}
def vs(b, fs):
    v = {sp(f)[1] for f in fs if sp(f)[0] == b and sp(f)[1]}
    return sorted(v, key=lambda x: R.index(x) if x in R else 99)
def opt(n): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
rm = set((opt("--remove") or "").split(",")) - {""}
em = opt("--emit")
a = [x for x in sys.argv[1:] if not x.startswith("--") and x not in (opt("--remove"), em)]
pe, ts = Path(a[0]), Path(a[1])
t = ts.read_text(encoding="utf-8", errors="replace")
df = dict(re.findall(r"name: '([^']+)', file: '([^']+)'", t))
inc = [x.strip().strip("\"'") for x in re.search(r"INCLUDED_PETALS: string\[\] = \[(.*?)\]", t, re.S).group(1).split(",") if x.strip()]
use = [n for n in inc if n not in rm]
bs = {sp(df[n])[0] for n in use if n in df}
ui, ig, old = nm(pe / "ui"), nm(pe / "ingame"), nm(pe)
uok = lambda b: bool(vs(b, ui)) or b + ".svg" in ui
print(f"使うペタル {len(use)}種 / 削除指定 {len(rm)}種")
for n in use:
    if n not in df: print("  !! 定義なし:", n)
vb = sorted({sp(f)[0] for f in ui if sp(f)[1]})
print("\n[uiのレアリティ違い]")
for b in vb: print(f"  {b}: {vs(b, ui)}" + ("" if b in bs else " (使わない)"))
print("\n[ingameの名前を直す]")
for f in sorted(f for f in ig if sp(f)[1]): print(f"  {f} -> {sp(f)[0]}.svg")
print("\nuiに無い:", sorted(b for b in bs if not uok(b)))
print("\ningameに無い:", sorted(b for b in bs if b + ".svg" not in ig))
rd = {b for b in bs if uok(b) and b + ".svg" in ig}
ok = [f for f in old if sp(f)[0] in rd]
kp = [f for f in old if sp(f)[0] in bs and sp(f)[0] not in rd]
un = [f for f in old if sp(f)[0] not in bs]
print(f"\n旧ファイル {len(old)}枚: 削除OK {len(ok)} / まだ残す {len(kp)} / 未使用 {len(un)}")
if em:
    L = ["// 自動生成(petal_report.py --emit)。手で編集しない", "export const UI_PETAL_VARIANTS: Record<string, string[]> = {"]
    L += ['  "' + b + '": [' + ", ".join('"' + v + '"' for v in vs(b, ui)) + "]," for b in vb]
    Path(em).write_text("\n".join(L + ["};"]) + "\n", encoding="utf-8")
    print(f"\n書き出し: {em} ({len(vb)}種)")
