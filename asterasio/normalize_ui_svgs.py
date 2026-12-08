#!/usr/bin/env python3
"""ui/ のペタルSVGを、全部同じ正方形の画像枠(viewBox)にそろえる。

使い方:
  python3 normalize_ui_svgs.py <uiフォルダ>            # 調べるだけ(何も書き換えない)
  python3 normalize_ui_svgs.py <uiフォルダ> --apply    # バックアップを作って書き換える
  オプション:
    --margin 1.5            枠の余白(エディタ座標の単位。大きいほどペタルが小さく見える)
    --exclude a.svg,b.svg   指定したファイルは触らない(他と形式が違うファイル用)
    --valign bottom|center  枠の中での縦の置き方。bottom=下端そろえ(既定) / center=上下中央

仕組み: 全ファイル共通の正方形の枠を作り、各SVGの中身を左右中央で入れ直す(パスは触らない)。
  極端に大きいファイルは自動で除外。元ファイルは <ui>_backup に残り、2回目以降はそこから読む。
"""
import re
import shutil
import statistics
import sys
from pathlib import Path

SVG_TAG = re.compile(r"<svg\b[^>]*>", re.S)
TRANSLATE = re.compile(r'<g\s+transform="translate\((-?[\d.]+)[ ,]\s*(-?[\d.]+)\)"')
VIEWBOX = re.compile(r'viewBox="([^"]*)"')
OUTLIER_RATIO = 3.0


def read_box(text):
    """(tx, ty, エディタ座標でのbox(x0,y0,x1,y1)) を返す。読めなければ None。"""
    tag = SVG_TAG.search(text)
    tr = TRANSLATE.search(text)
    vb = VIEWBOX.search(tag.group(0)) if tag else None
    if not (tag and tr and vb):
        return None
    tx, ty = float(tr.group(1)), float(tr.group(2))
    vx, vy, vw, vh = [float(v) for v in re.split(r"[ ,]+", vb.group(1).strip())]
    x0, y0 = vx - tx, vy - ty  # viewBox座標 v = 元の座標 a + translate
    return tx, ty, (x0, y0, x0 + vw, y0 + vh)


def size_of(box):
    return max(box[2] - box[0], box[3] - box[1])


def get_opt(name, default=None):
    if name in sys.argv:
        i = sys.argv.index(name)
        if i + 1 < len(sys.argv):
            return sys.argv[i + 1]
    return default


def main():
    apply = "--apply" in sys.argv
    margin = float(get_opt("--margin", 1.5))
    exclude = set((get_opt("--exclude", "") or "").split(",")) - {""}
    valign = get_opt("--valign", "bottom")
    if valign not in ("bottom", "center"):
        print("--valign は bottom か center を指定してください。")
        sys.exit(1)
    skip_vals = {str(get_opt("--margin")), str(get_opt("--exclude")), str(get_opt("--valign"))}
    args = [a for a in sys.argv[1:] if not a.startswith("--") and a not in skip_vals]
    if not args:
        print(__doc__)
        sys.exit(1)
    folder = Path(args[0])
    if not folder.is_dir():
        print(f"フォルダが見つかりません: {folder}")
        sys.exit(1)

    backup = folder.with_name(folder.name + "_backup")
    src = backup if backup.is_dir() else folder
    if src == backup:
        print(f"元ファイルは {backup} から読みます(何度でもやり直せます)")
    print(f"縦の置き方: {'上下中央' if valign == 'center' else '下端そろえ'}")

    boxes, unreadable = {}, []
    for f in sorted(src.glob("*.svg")):
        info = read_box(f.read_text(encoding="utf-8", errors="replace"))
        if info is None:
            unreadable.append(f.name)
        else:
            boxes[f] = info
    if not boxes:
        print("対象のSVGが読めませんでした。")
        sys.exit(1)

    med = statistics.median(size_of(b[2]) for b in boxes.values())
    held_out = {}
    for f, b in list(boxes.items()):
        s = size_of(b[2])
        if f.name in exclude or s > med * OUTLIER_RATIO:
            held_out[f.name] = s
            del boxes[f]

    print(f"読めたSVG: {len(boxes)}枚 / 読めなかった: {len(unreadable)}枚 / 除外: {len(held_out)}枚")
    print(f"ファイルの大きさの中央値: {med:.1f}")
    for n in unreadable:
        print(f"  読めない(手動対応): {n}")
    for n, s in held_out.items():
        print(f"  除外(手動対応): {n}  大きさ {s:.1f}")

    maxW = max(b[2][2] - b[2][0] for b in boxes.values())
    maxH = max(b[2][3] - b[2][1] for b in boxes.values())
    S = max(maxW, maxH) + 2 * margin
    print(f"一番広い幅 {maxW:.1f} / 一番高い高さ {maxH:.1f}  →  正方形の枠 {S:.1f}(余白 {margin})")
    print("いちばん大きい5枚:")
    for f, b in sorted(boxes.items(), key=lambda kv: -size_of(kv[1][2]))[:5]:
        print(f"  {f.name}  {size_of(b[2]):.1f}")

    if S > med * 2.5:
        print(f"\n!! 枠({S:.1f})が中央値({med:.1f})の2.5倍を超えています。このままだと全ペタルが小さく見えます。")
        print("   上の「いちばん大きい5枚」の先頭を --exclude で除外して、もう一度調べてください。")
        if apply:
            print("   安全のため書き換えは中止しました。")
            sys.exit(1)

    if not apply:
        print("\n(調べただけです。書き換えるには --apply を付けて実行)")
        return

    if not backup.is_dir():
        shutil.copytree(folder, backup)
        print(f"\nバックアップを作成: {backup}")

    for f, (tx, ty, box) in boxes.items():
        # 中身を枠に入れる(左右は中央、縦は valign)
        X0 = (box[0] + box[2]) / 2 - S / 2
        Y0 = box[3] + margin - S if valign == "bottom" else (box[1] + box[3]) / 2 - S / 2
        text = f.read_text(encoding="utf-8", errors="replace")
        tag = SVG_TAG.search(text).group(0)
        new = VIEWBOX.sub(f'viewBox="{X0 + tx:.5f} {Y0 + ty:.5f} {S:.5f} {S:.5f}"', tag)
        new = re.sub(r'(?<![\w-])(width|height)="[^"]*"', lambda m: f'{m.group(1)}="{S:.3f}"', new)
        (folder / f.name).write_text(text.replace(tag, new, 1), encoding="utf-8")
    print(f"{len(boxes)}枚を書き換えました。ブラウザを強制リロードして確認してください。")


if __name__ == "__main__":
    main()
