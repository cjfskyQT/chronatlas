"""Apply reviewed snapshot changes before simplification at either map resolution."""

from dataclasses import replace
from shapely import make_valid
from shapely.geometry import MultiPolygon, Polygon, shape
from shapely.ops import unary_union
from .feature import Feature


def _bounds_overlap(a, b):
    return not (a[2] < b[0] or a[0] > b[2] or a[3] < b[1] or a[1] > b[3])


def apply_china_layer(features, layer):
    """Replace China-window features with a normalized overlay and carve overlaps."""
    replace_names = set(layer.get("replace", []))
    kept = [f for f in features if f.name not in replace_names]
    raw_items = [(entry, make_valid(shape(entry["geometry"]))) for entry in layer["features"]]
    all_bounds = unary_union([g for _, g in raw_items]).bounds
    nearby_kept = [
        part
        for f in kept
        if _bounds_overlap(f.geometry.bounds, all_bounds)
        for part in polygons(make_valid(f.geometry))
    ]
    seen_bg = unary_union(nearby_kept) if nearby_kept else Polygon()
    seen_overlay = Polygon()
    added = []
    for entry, geom in raw_items:
        g = geom
        if not seen_bg.is_empty:
            g = make_valid(g.difference(seen_bg))
        if not seen_overlay.is_empty:
            g = make_valid(g.difference(seen_overlay))
        parts = [p for p in polygons(g) if p.area >= 0.005]
        if not parts:
            raise ValueError(f"Empty China overlay result for {entry['name']}")
        clean = parts[0] if len(parts) == 1 else MultiPolygon(parts)
        seen_overlay = unary_union([seen_overlay, clean])
        added.append(
            Feature(entry["name"], entry.get("owner", entry["name"]), clean, entry.get("style", ""))
        )
    return kept + added


def polygons(geometry):
    if geometry.geom_type == "Polygon" and not geometry.is_empty:
        yield geometry
    elif hasattr(geometry, "geoms"):
        for part in geometry.geoms:
            yield from polygons(part)


def apply_operations(features, operations, snapshot):
    features = list(features)
    for step in operations:
        operation = step["op"]
        names = set(step.get("match", []))
        selected = [f for f in features if f.name in names]
        if names != {f.name for f in selected}:
            raise ValueError(f"Unknown patch selector: {sorted(names - {f.name for f in selected})}")
        if operation == "rename":
            features = [
                replace(f, name=step["name"], owner=step.get("owner", step["name"]),
                        style=step.get("style", f.style)) if f.name in names else f
                for f in features
            ]
            continue
        if operation == "remove":
            features = [f for f in features if f.name not in names]
            continue

        donor = step.get("from")
        if donor:
            geometry = [f.geometry for f in snapshot(donor["year"]) if f.name == donor["name"]]
            if not geometry:
                raise ValueError(f"Missing donor feature: {donor}")
        else:
            geometry = [f.geometry for f in selected]
        if "geometry" in step:
            geometry.append(shape(step["geometry"]))
        if not geometry:
            raise ValueError(f"Missing geometry for {operation}")
        result = unary_union([part for value in geometry for part in polygons(make_valid(value))])
        if "clip" in step:
            result = result.intersection(Polygon(step["clip"]))
        if result.is_empty:
            raise ValueError(f"Empty patch result: {step['name']}")

        if operation == "replace_geometry":
            features = [f for f in features if f.name not in names]
        elif operation == "partition":
            features = [
                replace(f, geometry=make_valid(f.geometry).difference(result)) if f.name in names else f
                for f in features
            ]
        elif operation != "add_feature":
            raise ValueError(f"Unknown patch operation: {operation}")
        if "carve" in step:
            carve = set(step["carve"])
            if carve - {f.name for f in features}:
                raise ValueError(f"Missing carve target: {carve}")
            features = [
                replace(f, geometry=make_valid(f.geometry).difference(result)) if f.name in carve else f
                for f in features
            ]
        features.append(Feature(step["name"], step.get("owner", step["name"]), result, step.get("style", "")))
    return features
