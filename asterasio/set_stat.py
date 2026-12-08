import re, sys
from pathlib import Path
# 使い方: python3 set_stat.py <petalStats.ts> <ペタル名> <キー> common:5,unusual:10,...
#   specialStats の数字を、レアリティごとに書き換える(無ければ追加)。元のファイルは .bak3 に残る
p = Path(sys.argv[1])
name, key = sys.argv[2], sys.argv[3]
table = {k: v for k, v in (item.split(":") for item in sys.argv[4].split(","))}
t = p.read_text(encoding="utf-8")
Path(str(p) + ".bak3").write_text(t, encoding="utf-8")
ENTRY = re.compile(r"(\w+): \{ damage: ([\d.]+), health: ([\d.]+), reload: ([\d.]+)(?:, specialStats: \{([^}]*)\})? \}")
m = re.search(r"\n  %s: \{.*?\n  \}," % re.escape(name), t, re.S)
if not m:
    print("見つからない:", name); sys.exit(1)
cnt = [0]
def fix(e):
    rar = e.group(1)
    if rar not in table:
        return e.group(0)
    cnt[0] += 1
    ss = e.group(5) or ""
    parts = [x.strip() for x in ss.split(",") if x.strip() and not x.strip().startswith(key + ":")]
    parts.insert(0, f"{key}: {table[rar]}")
    return f"{rar}: {{ damage: {e.group(2)}, health: {e.group(3)}, reload: {e.group(4)}, specialStats: {{{', '.join(parts)}}} }}"
new = ENTRY.sub(fix, m.group(0))
t = t.replace(m.group(0), new, 1)
p.write_text(t, encoding="utf-8")
print(f"OK {name}.{key}: {cnt[0]}レアリティ")