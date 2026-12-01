"""Slice one original sectioned ramp, with each experiment varying one parameter."""
import argparse
import json
import os
import struct
import subprocess
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

DEFAULT_APP = "/Applications/BambuStudio.app/Contents/MacOS/BambuStudio"
MACHINE = "Bambu Lab X2D 0.4 nozzle"
PROCESS = "0.20mm Standard @BBL X2D"
MATERIAL = "Bambu PLA Basic @BBL X2D 0.4 nozzle"
RUNS = {
    "layer012": ("layer_height", "0.12"), "base": ("layer_height", "0.20"),
    "layer028": ("layer_height", "0.28"), "walls3": ("wall_loops", "3"),
    "walls4": ("wall_loops", "4"), "supportOn": ("enable_support", "1"),
}


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def ramp(path):
    # Six-vertex X/Z cross-section, extruded 18 mm in Y. The tip overhangs by 12 mm.
    outline = [(0, 0), (17, 0), (17, 9), (29, 9), (29, 14), (0, 20)]
    front = [(x, 0, z) for x, z in outline]
    back = [(x, 18, z) for x, z in outline]
    cap = [(0, 1, 2), (0, 2, 5), (2, 3, 4), (2, 4, 5)]
    triangles = [[front[a], front[b], front[c]] for a, b, c in cap]
    triangles += [[back[c], back[b], back[a]] for a, b, c in cap]
    for i in range(6):
        j = (i + 1) % 6
        triangles.extend(((front[i], back[i], back[j]), (front[i], back[j], front[j])))
    with path.open("wb") as f:
        f.write(b"LayerLab calibration ramp".ljust(80, b"\0") + struct.pack("<I", len(triangles)))
        for triangle in triangles:
            f.write(struct.pack("<12fH", 0, 0, 0, *[v for point in triangle for v in point], 0))


def preset(profiles, kind, name):
    data = json.loads((profiles / kind / (name + ".json")).read_text())
    parent = data.pop("inherits", None)
    return (preset(profiles, kind, parent) if parent else {}) | data


def run(app, dest, *args):
    with (dest / "studio.log").open("w") as log:
        subprocess.run([app, "--debug", "2", *map(str, args), "--outputdir", str(dest)],
                       cwd=dest, stdout=log, stderr=subprocess.STDOUT, timeout=300, check=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path, help="Temporary folder for native projects, G-code and logs")
    parser.add_argument("--studio", type=Path, default=Path(os.getenv("BAMBU_STUDIO", DEFAULT_APP)))
    parser.add_argument("--profiles", type=Path)
    args = parser.parse_args()
    output = args.output.resolve()
    output.mkdir(exist_ok=True, parents=True)
    profiles = args.profiles or args.studio.parents[1] / "Resources/profiles/BBL"
    for kind, name in [("machine", MACHINE), ("process", PROCESS), ("filament", MATERIAL)]:
        write_json(output / (kind + ".json"), preset(profiles, kind, name))
    ramp(output / "ramp.stl")
    write_json(output / "plate.json", {"plates": [{"plate_name": "LayerLab calibration ramp", "need_arrange": False,
        "objects": [{"path": str(output / "ramp.stl"), "count": 1, "filaments": [1],
                     "assemble_index": [1], "pos_x": [128], "pos_y": [128], "pos_z": [0]}]}]})
    run(args.studio, output, "--load-assemble-list", output / "plate.json", "--load-settings",
        str(output / "machine.json") + ";" + str(output / "process.json"), "--load-filaments",
        output / "filament.json", "--export-3mf", "seed.3mf")
    with ZipFile(output / "seed.3mf") as archive:
        parts = {name: archive.read(name) for name in archive.namelist()}
    cfg_name = "Metadata/project_settings.config"
    base = json.loads(parts[cfg_name]) | {
        "curr_bed_type": "Textured PEI Plate", "extruder_nozzle_stats": ["Standard#1"] * 2,
        "extruder_max_nozzle_count": ["1"] * 2, "brim_type": "no_brim", "enable_prime_tower": "0",
        "layer_height": "0.20", "initial_layer_print_height": "0.20", "wall_loops": "2",
        "enable_support": "0", "support_type": "normal(auto)", "enable_arc_fitting": "0",
    }
    for name, (key, value) in RUNS.items():
        dest = output / name
        dest.mkdir(exist_ok=True)
        parts[cfg_name] = json.dumps(base | {key: value}).encode()
        with ZipFile(dest / "input.3mf", "w", ZIP_DEFLATED) as archive:
            for part, content in parts.items():
                archive.writestr(part, content)
        run(args.studio, dest, dest / "input.3mf", "--slice", "1")
        if json.loads((dest / "result.json").read_text())["return_code"] != 0:
            raise ValueError("Bambu Studio failed to slice " + name)
        print(name, (dest / "plate_1.gcode").stat().st_size, flush=True)


if __name__ == "__main__":
    main()
