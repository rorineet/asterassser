import re, sys, shutil
from pathlib import Path
T = re.compile(r'<g\s+transform="translate\((-?[\d.]+)[ ,]\s*(-?[\d.]+)\)"')
args = sys.argv[1:]
S = 85.99
if "--size" in args:
    i = args.index("--size")
    S = float(args[i + 1])
    del args[i:i + 2]
a = [x for x in args if not x.startswith("--")]
bk = Path.home() / "workspace" / "_asset_backup" / "fit_orig"
bk.mkdir(parents=True, exist_ok=True)
for f in a:
    p = Path(f)
    s = p.read_text(encoding="utf-8", errors="replace")
    tag = re.search(r"<svg\b[^>]*>", s, re.S)
    tr, vb = T.search(s), re.search(r'viewBox="([^"]*)"', tag.group(0)) if tag else None
    if not (tag and tr and vb):
        print("読めない:", f); continue
    tx, ty = float(tr.group(1)), float(tr.group(2))
    vx, vy, vw, vh = [float(v) for v in re.split(r"[ ,]+", vb.group(1).strip())]
    cx, cy = vx - tx + vw / 2, vy - ty + vh / 2
    new = re.sub(r'viewBox="[^"]*"', f'viewBox="{cx - S / 2 + tx:.5f} {cy - S / 2 + ty:.5f} {S:.5f} {S:.5f}"', tag.group(0))
    new = re.sub(r'(?<![\w-])(width|height)="[^"]*"', lambda m: f'{m.group(1)}="{S:.3f}"', new)
    shutil.copy(p, bk / p.name)
    p.write_text(s.replace(tag.group(0), new, 1), encoding="utf-8")
    print(f"OK {f}  元 {vw:.1f}x{vh:.1f} -> {S}")