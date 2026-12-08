import re, sys
from pathlib import Path
# 使い方: python3 set_reload.py <petalStats.ts> rose=3.5+1.5 dahlia=1.5+1.5
#   名前=リロード+セカンドリロード(秒)。全レアリティを同じ値にする
#   レアリティごとに変えるとき: bubble=common:2.0+0.7,unusual:1.8+0.6,...,unique:0.1+0
#   元のファイルは .bak2 に残る
p = Path(sys.argv[1])
t = p.read_text(encoding="utf-8")
Path(str(p) + ".bak2").write_text(t, encoding="utf-8")
ENTRY = re.compile(r"(\w+): \{ damage: ([\d.]+), health: ([\d.]+), reload: [\d.]+(?:, specialStats: \{([^}]*)\})? \}")
for arg in sys.argv[2:]:
    name, v = arg.split("=")
    if ":" in v:
        table = {k: tuple(x.split("+")) for k, x in (item.split(":") for item in v.split(","))}
    else:
        table = None
        uni = tuple(v.split("+"))
    m = re.search(r"\n  %s: \{.*?\n  \}," % re.escape(name), t, re.S)
    if not m:
        print("見つからない:", name)
        continue
    cnt = [0]
    def fix(e):
        rar = e.group(1)
        pair = table.get(rar) if table else uni
        if pair is None:
            return e.group(0)
        r, s = pair
        cnt[0] += 1
        ss = e.group(4) or ""
        ss = re.sub(r"secondReload: [\d.]+,?\s*", "", ss).strip().strip(",")
        ss = "secondReload: " + s + (", " + ss if ss else "")
        return f"{rar}: {{ damage: {e.group(2)}, health: {e.group(3)}, reload: {r}, specialStats: {{{ss}}} }}"
    new = ENTRY.sub(fix, m.group(0))
    t = t.replace(m.group(0), new, 1)
    print(f"OK {name}: {cnt[0]}レアリティ")
p.write_text(t, encoding="utf-8")