"""Read offline Bambu G-code, render its extrusions and export the website data."""
import argparse
import json
import math
import re
from pathlib import Path

from PIL import Image, ImageDraw

SITE = Path(__file__).resolve().parents[2]
CASES = {
    "layer": [("layer012", "0.12 mm"), ("base", "0.20 mm"), ("layer028", "0.28 mm")],
    "walls": [("base", "2 圈"), ("walls3", "3 圈"), ("walls4", "4 圈")],
    "support": [("base", "关闭"), ("supportOn", "开启（自动）")],
}
CAPTIONS = {
    "layer": "图像由实际 G-code 挤出走线重绘。三档使用相同视角与比例，观察斜顶的层线间距。首层固定为 0.20 mm。",
    "walls": "图像由实际 G-code 走线重绘，均俯视 Z = 6.00 mm 的同一截面。青色是外墙，黄色是内墙，灰蓝色为填充。",
    "support": "图像由实际 G-code 挤出走线重绘。橙色为普通自动支撑及其接触面。总层数含支撑独立层，两档试块尺寸相同。",
}


def text_field(text, pattern):
    m = re.search(pattern, text, flags=re.MULTILINE)
    if not m:
        raise ValueError(f"Missing G-code field {pattern}")
    return m.group(1)


def stats(text):
    header = text.split("; HEADER_BLOCK_END")[0]
    duration = text_field(header, r'total estimated time: ([^\n]+)')
    return {
        "layers": int(text_field(header, r'; total layer number: (\d+)')),
        "grams": float(text_field(header, r'; total filament weight \[g\] : ([\d.]+)')),
        "seconds": sum(int(t) * {"h": 3600, "m": 60, "s": 1}[unit]
                       for t, unit in re.findall(r'(\d+)([hms])', duration)),
    }


def extrusions(text):
    """The fixture uses absolute XY and relative E. Approximate XY arcs to 0.1 mm segments."""
    x = y = height = None
    feature, layer_size = "", .2
    assert "M83 ; use relative distances for extrusion" in text
    moves = []
    for line in text.splitlines():
        if line.startswith("; Z_HEIGHT:"):
            height = float(line.split(":")[1])
        elif line.startswith("; LAYER_HEIGHT:"):
            layer_size = float(line.split(":")[1])
        elif line.startswith("; FEATURE:"):
            feature = line.split(":")[1].strip()
        elif height is not None:
            command = line.partition(";")[0].split()
            if not command or command[0] not in ("G0", "G1", "G2", "G3"):
                continue
            fields = {s[0]: float(s[1:]) for s in command[1:] if s[0] in "XYEIJ"}
            xx, yy = fields.get("X", x), fields.get("Y", y)
            if x is not None and y is not None and fields.get("E", 0) > 0 and (x, y) != (xx, yy) and feature not in ("Custom", ""):
                if not all(120 < v < 166 for v in (x, y, xx, yy)):
                    raise ValueError("Unexpected extrusion outside the fixture plus support margin")
                chain = [(x, y)]
                if command[0] in ("G2", "G3"):
                    cx, cy = x + fields["I"], y + fields["J"]
                    start = math.atan2(y - cy, x - cx)
                    end = math.atan2(yy - cy, xx - cx)
                    sign = 1 if command[0] == "G3" else -1
                    span = sign * ((sign * (end - start)) % (2 * math.pi))
                    radius = math.hypot(x - cx, y - cy)
                    count = max(1, math.ceil(radius * abs(span) / .1))
                    for n in range(1, count):
                        angle = start + span * n / count
                        chain.append((cx + radius * math.cos(angle), cy + radius * math.sin(angle)))
                chain.append((xx, yy))
                moves.extend((height, *a, *b, feature, layer_size) for a, b in zip(chain, chain[1:]))
            x, y = xx, yy
    if not moves:
        raise ValueError("No extrusion paths found")
    return moves


def render(moves, kind, path):
    size = (576, 378)
    multiplier = 2
    img = Image.new("RGBA", tuple(i * multiplier for i in size))
    pen = ImageDraw.Draw(img)
    if kind == "walls":
        lines = [m for m in moves if abs(m[0] - 6) < .001]
        if not lines or not any(m[5] == "Inner wall" for m in lines):
            raise ValueError("Missing Z=6 wall section")
        def project(x, y, z):
            return (288 + (x - 136.5) * 16.5) * multiplier, (189 - (y - 137) * 16.5) * multiplier
    else:
        lines = sorted(moves, key=lambda m: (m[0], .4 * (m[1] + m[3]) - .9 * (m[2] + m[4])))
        def project(x, y, z):
            dx, dy = x - 142.5, y - 137
            return ((278 + 11.1 * (.9165 * dx + .4 * dy)) * multiplier,
                    (189 + 11.1 * (.14 * dx - .321 * dy - .936 * (z - 10))) * multiplier)

    for z, x, y, xx, yy, feature, layer_size in lines:
        if kind == "walls":
            base, width = {"Inner wall": ((248, 175, 74), 5.8), "Outer wall": ((33, 184, 154), 5.8)}.get(feature, ((109, 143, 152), 4.9))
        else:
            orientation = abs(yy - y) / max(.001, math.hypot(xx - x, yy - y))
            if feature.startswith("Support"):
                base = (222, 151, 60) if "interface" not in feature.lower() else (255, 198, 112)
            elif feature in ("Top surface", "Bridge"):
                base = (88, 204, 179)
            elif feature in ("Outer wall", "Overhang wall"):
                base = tuple(round(c * (1 - .27 * orientation)) for c in (60, 181, 157))
            else:
                base = (43, 151, 129)
            width = max(2.6, 11.1 * layer_size * 1.16) if "wall" in feature.lower() else 4.7
        xy = [project(x, y, z), project(xx, yy, z)]
        dark = tuple(round(n * .65) for n in base)
        pen.line(xy, fill=dark, width=round(width * multiplier))
        pen.line(xy, fill=base, width=max(1, round(width * multiplier * .74)))
    img.resize(size, Image.Resampling.LANCZOS).save(path, "WEBP", quality=88, method=6)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("output", type=Path, help="Same folder passed to generate.py")
    args = p.parse_args()
    data = SITE / "src/data"
    images = data / "slice-previews"
    images.mkdir(exist_ok=True, parents=True)
    imports, cases = [], []
    for key, samples in CASES.items():
        case = []
        for run, label in samples:
            source = (args.output / run / "plate_1.gcode").read_text()
            version = text_field(source, r'^; BambuStudio ([\d.]+)')
            sample = stats(source)
            lines = extrusions(source)
            support = any(move[5].startswith("Support") for move in lines)
            if support != (run == "supportOn"):
                raise ValueError(f"Unexpected support in {run}")
            name = key + run[0].upper() + run[1:]
            render(lines, key, images / (name + ".webp"))
            imports.append(f"import {name} from './slice-previews/{name}.webp';")
            entry = {"label": label, **sample}
            case.append(json.dumps(entry, ensure_ascii=False)[:-1] + f', "image": {name}' + "}")
        version = ".".join(str(int(v)) for v in version.split("."))
        cases.append(f"""  {key}: {{
    model: '悬臂斜顶试块 · 29 × 18 × 20 mm',
    profile: 'X2D · 0.4 mm 喷嘴 · Bambu PLA Basic · 纹理 PEI 板',
    version: 'Bambu Studio {version}',
    caption: '{CAPTIONS[key]}',
    samples: [
      """ + ",\n      ".join(case) + "\n    ]\n  }")
    (data / "slices.js").write_text("// Generated by scripts/slices/extract.py from real Bambu Studio G-code.\n" +
        "\n".join(imports) + "\n\nexport const sliceComparisons = {\n" + ",\n".join(cases) + "\n};\n")


if __name__ == "__main__":
    main()
