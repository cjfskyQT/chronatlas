"""Convert Historical Basemaps polygons to compact 0.01-degree macro and 0.001-degree detail rings (GPL-3.0)."""
from pathlib import Path
import argparse
import heapq
import json
import math

import cv2
import numpy as np

from map_patches.apply import polygons
from map_patches.source import MapSource


def ring_area_deg2(pts):
    """Approximate spherical-adjusted area in deg^2 using cos(midLat)."""
    if len(pts) < 3:
        return 0.0
    x = pts[:, 0]
    y = pts[:, 1]
    area = 0.5 * abs(float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))))
    mid_lat = float(np.mean(y))
    return area * max(0.15, math.cos(math.radians(mid_lat)))


def point_to_ring_dist(px, py, x0, y0, dx, dy, len2):
    """Signed distance from (px, py) to polygon boundary (positive inside, negative outside)."""
    t = np.clip(((px - x0) * dx + (py - y0) * dy) / len2, 0.0, 1.0)
    dist = math.sqrt(float(np.min((px - (x0 + t * dx)) ** 2 + (py - (y0 + t * dy)) ** 2)))
    # Ray-casting point-in-polygon
    x1 = x0 + dx
    y1 = y0 + dy
    cond = ((y0 > py) != (y1 > py)) & (px < dx * (py - y0) / np.where(dy == 0, 1e-12, dy) + x0)
    inside = bool(np.sum(cond) % 2 == 1)
    return dist if inside else -dist


def polylabel(pts):
    """Find pole of inaccessibility inside polygon pts (Nx2 ndarray)."""
    minx = float(pts[:, 0].min())
    miny = float(pts[:, 1].min())
    maxx = float(pts[:, 0].max())
    maxy = float(pts[:, 1].max())
    width = maxx - minx
    height = maxy - miny
    cell_size = min(width, height)
    if cell_size < 0.05:
        return (minx + maxx) * 0.5, (miny + maxy) * 0.5

    x0 = pts[:, 0]
    y0 = pts[:, 1]
    x1 = np.roll(x0, -1)
    y1 = np.roll(y0, -1)
    dx = x1 - x0
    dy = y1 - y0
    len2 = np.where(dx * dx + dy * dy == 0, 1e-12, dx * dx + dy * dy)

    h = cell_size * 0.5
    precision = max(0.05, cell_size * 0.04)
    sqrt2 = math.sqrt(2.0)

    def make_cell(cx, cy, ch):
        d = point_to_ring_dist(cx, cy, x0, y0, dx, dy, len2)
        return (-(d + ch * sqrt2), d, cx, cy, ch)

    # Seed with centroid and bbox center
    cx0 = float(np.mean(x0))
    cy0 = float(np.mean(y0))
    best_cell = make_cell(cx0, cy0, 0.0)
    bbox_cell = make_cell((minx + maxx) * 0.5, (miny + maxy) * 0.5, 0.0)
    if bbox_cell[1] > best_cell[1]:
        best_cell = bbox_cell

    pq = []
    x = minx
    while x < maxx:
        y = miny
        while y < maxy:
            heapq.heappush(pq, make_cell(x + h, y + h, h))
            y += cell_size
        x += cell_size

    iters = 0
    while pq and iters < 250:
        iters += 1
        neg_max, d, cx, cy, ch = heapq.heappop(pq)
        if d > best_cell[1]:
            best_cell = (neg_max, d, cx, cy, ch)
        if -neg_max - best_cell[1] <= precision:
            continue
        ch2 = ch * 0.5
        if ch2 < precision * 0.5:
            continue
        for ox in (-ch2, ch2):
            for oy in (-ch2, ch2):
                heapq.heappush(pq, make_cell(cx + ox, cy + oy, ch2))

    return best_cell[2], best_cell[3]


def write_snapshot(snapshots, year, target):
    detail_target = target / "detail"
    areas = []
    detail_areas = []
    for feature in snapshots.snapshot(year):
        label, owner = feature.name, feature.owner
        rings = []
        detail_rings = []
        minx, miny, maxx, maxy = 180.0, 90.0, -180.0, -90.0
        best_outer = None
        best_outer_area = -1.0
        total_area = 0.0
        for polygon in polygons(feature.geometry):
            for r_idx, ring in enumerate((polygon.exterior, *polygon.interiors)):
                points = np.array(ring.coords, np.float32)[:, :2].copy()
                simple = cv2.approxPolyDP(points, .075, True)
                if len(simple) >= 3:
                    rings.append(np.rint(simple*100).astype(int).ravel().tolist())
                fine = cv2.approxPolyDP(points, .015, True).reshape(-1, 2)
                if len(fine) >= 3:
                    minx = min(minx, float(fine[:, 0].min()))
                    maxx = max(maxx, float(fine[:, 0].max()))
                    miny = min(miny, float(fine[:, 1].min()))
                    maxy = max(maxy, float(fine[:, 1].max()))
                    detail_rings.append(np.rint(fine*1000).astype(int).ravel().tolist())
                    if r_idx == 0:
                        a = ring_area_deg2(fine)
                        total_area += a
                        if a > best_outer_area:
                            best_outer_area = a
                            best_outer = fine
        if rings:
            areas.append([label, owner, rings, feature.style] if feature.style else [label, owner, rings])
        if detail_rings:
            if best_outer is not None:
                lx, ly = polylabel(best_outer)
            else:
                lx, ly = (minx + maxx) * 0.5, (miny + maxy) * 0.5
            lx = max(-180.0, min(180.0, lx))
            ly = max(-90.0, min(90.0, ly))
            bbox = [math.floor(minx*100)/100, math.floor(miny*100)/100,
                    math.ceil(maxx*100)/100, math.ceil(maxy*100)/100]
            anchor = [round(lx, 2), round(ly, 2), round(total_area, 1)]
            item = [label, owner, bbox, anchor, detail_rings]
            detail_areas.append([*item, feature.style] if feature.style else item)
    assert areas, year
    assert detail_areas, year
    (target / f"{year}.json").write_text(json.dumps(areas, separators=(",", ":")), encoding="utf8")
    (detail_target / f"{year}.json").write_text(json.dumps(detail_areas, separators=(",", ":")), encoding="utf8")

def build(folder, target):
    snapshots = MapSource(folder)
    (target / "detail").mkdir(parents=True, exist_ok=True)
    sources = []
    for year in snapshots.years:
        write_snapshot(snapshots, year, target)
        sources.append(snapshots.metadata(year))
    (target / "sources.json").write_text(json.dumps(sources, ensure_ascii=False, separators=(",", ":"))+"\n", encoding="utf8")
    # Keep explicit historical sovereignty barriers so nearest() never jumps ahead
    # (e.g. 1750 must stay on 1715 British American colonies rather than 1783 USA).
    world_transitions = {-1750, -1250, -750, -250, 1099, 1187, 1204, 1261, 1453, 1569, 1648, 1683, 1713, 1772, 1783, 1795, 1806, 1807, 1812, 1815, 1861, 1918, 1919, 1920, 1923, 1939, 1940, 1941, 1942, 1943, 1944, 1945, 1960, 1990, 1992, 1993}
    transitions = sorted({year for year in snapshots.years if year not in snapshots.catalog} | (world_transitions & set(snapshots.years)))
    (target / "years.js").write_text(
        f"export const years = {snapshots.years};\nexport const transitionYears = {transitions};\n",
        encoding="utf8",
    )
    print(f"Built {len(snapshots.years)} snapshots at both resolutions.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Directory containing maps.json and geo/<year>.json")
    parser.add_argument("--output", type=Path, default=Path(__file__).parent / "dist" / "maps")
    args = parser.parse_args()
    build(args.source, args.output)
