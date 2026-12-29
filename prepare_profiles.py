"""Build the city map index and compact event previews for lazy loading."""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parent / "atlas-tools" / "pydeps"))
import numpy as np
from shapely import Polygon, contains_xy

dist = root / "dist"
data = dist / "data"

def read(path):
    return json.loads(path.read_text(encoding="utf8"))

def build_previews():
    manifest = read(data / "index.json")
    previews = {}
    for path in manifest["packs"]:
        pack = read(data / path)
        if pack.get("version") != 2:
            raise ValueError(f"Expected v2 data at {path}")
        for event in pack["events"]:
            if event.get("sources"):
                event["source"] = event.pop("sources")[0]["url"]
            for field in ["detail", "phases", "disputes", "causes", "effects"]:
                event.pop(field, None)
        previews[path] = pack
    manifest["summaries"] = previews
    (data / "index.json").write_text(
        json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8"
    )


build_previews()
cities = read(dist / "geography.json")["cities"]
years = json.loads(re.search(r"\[.*?\]", (dist / "maps/years.js").read_text()).group())
names = read(data / "polity_i18n.json")
x, y = np.array([row[:2] for row in cities]).T
labels = [None]
catalog = {}
timeline = []
snapshots = {}
meta = {}
for year in years:
    areas = read(dist / f"maps/detail/{year}.json")
    assignments = np.zeros(len(cities), dtype=int)
    for name, owner, bounds, *tail in areas:
        history = snapshots.setdefault(name, [])
        if not history or history[-1] != year:
            history.append(year)
        style = tail[2] if len(tail) > 2 and isinstance(tail[2], str) else ""
        if owner != name or style:
            meta.setdefault(name, {})[str(year)] = [owner, style]
        if names.get(name, {}).get("kind") != "polity":
            continue
        west, south, east, north = bounds
        indices = np.where((x >= west) & (x <= east) & (y >= south) & (y <= north))[0]
        if not len(indices):
            continue
        inside = np.zeros(len(indices), dtype=bool)
        rings = tail[1] if isinstance(tail[1], list) else tail[0]
        for ring in rings:
            if len(ring) >= 6:
                shape = Polygon(np.reshape(ring, (-1, 2)) / 1000)
                inside ^= contains_xy(shape, x[indices], y[indices])
        if name not in catalog:
            catalog[name] = len(labels)
            labels.append(name)
        assignments[indices[inside]] = catalog[name]
    timeline.append(assignments)
# A zero indicates a gap in the spatial sample. It never implies independence.
rows = []
for city, history in zip(cities, np.array(timeline).T.tolist()):
    changes = [[i, v] for i, v in enumerate(history) if i == 0 or history[i-1] != v]
    rows.append([*city[:3], city[4] if len(city)>4 else "", changes])
payload = {"years":years, "names":labels, "cities":rows, "snapshots":snapshots, "meta":meta}
(data / "cities.json").write_text(json.dumps(payload, ensure_ascii=False, separators=(",",":")), encoding="utf8")
print(len(rows), "modern locations,", len(years), "map years,", len(catalog), "mapped names")
