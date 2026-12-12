"""Apply reviewed snapshot changes before simplification at either map resolution."""

from dataclasses import replace
from shapely import make_valid
from shapely.geometry import Polygon, shape
from shapely.ops import unary_union
from .feature import Feature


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
