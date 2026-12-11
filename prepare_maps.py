"""Convert Historical Basemaps polygons to compact 0.01-degree rings (GPL-3.0)."""
from pathlib import Path
import hashlib
import json
import sys

import cv2
import numpy as np

target = Path(__file__).parent / "dist" / "maps"
target.mkdir(exist_ok=True)
folder = Path(sys.argv[1])
index = json.loads((folder / "maps.json").read_text())
years = []
for item in index:
    name = item["name"]
    if not name.startswith("world_") or not name.endswith(".geojson"):
        continue
    year = int(name[6:-8].replace("bc", "-"))
    if not -3000 <= year <= 2000:
        continue
    file = folder / "geo" / f"{year}.json"
    if not file.exists():
        print("Missing", year)
        continue
    data = file.read_bytes()
    assert hashlib.sha1(f"blob {len(data)}\0".encode()+data).hexdigest() == item["sha"], year
    areas = []
    for feature in json.loads(data.decode("utf-8-sig"))["features"]:
        shape = feature["geometry"]
        props = feature["properties"]
        label = props.get("NAME") or props.get("SUBJECTO") or props.get("PARTOF")
        if not label or not shape:
            continue
        polygons = shape["coordinates"]
        if shape["type"] == "Polygon":
            polygons = [polygons]
        rings = []
        for polygon in polygons:
            for ring in polygon:
                if len(ring) < 3:
                    continue
                points = np.array(ring, np.float32)[:, :2].copy()
                simple = cv2.approxPolyDP(points, .075, True)
                if len(simple) < 3:
                    continue
                rings.append(np.rint(simple*100).astype(int).ravel().tolist())
        if rings:
            areas.append([label, props.get("SUBJECTO") or label, rings])
    assert areas, year
    (target / f"{year}.json").write_text(json.dumps(areas, separators=(",", ":")), encoding="utf8")
    years.append(year)
    item["year"] = year
sources = [{"year": item["year"], "sha": item["sha"], "url": item["download_url"]}
           for item in index if "year" in item]
(target/"sources.json").write_text(json.dumps(sources,indent=2))
(target/"years.js").write_text(f"export const years = {sorted(years)};\n")
print(len(years), sorted(years))
