"""Load staged snapshots with verified source files and explicit derivation metadata."""
from functools import cache
import hashlib
import json
from pathlib import Path

from shapely.geometry import shape

from .apply import apply_china_layer, apply_operations
from .feature import Feature


class MapSource:
    def __init__(self, folder):
        self.folder = folder
        self.catalog = {}
        for item in json.loads((folder / "maps.json").read_text(encoding="utf-8-sig")):
            name = item["name"]
            if name.startswith("world_") and name.endswith(".geojson"):
                year = int(name[6:-8].replace("bc", "-"))
                if -3000 <= year <= 2000:
                    self.catalog[year] = item
        self.patches = {
            int(path.name.split(".")[0]): json.loads(path.read_text(encoding="utf8"))
            for path in Path(__file__).parent.glob("*.patch.json")
        }
        china_dir = folder / "china_layers"
        self.china_layers = (
            {
                int(path.stem): json.loads(path.read_text(encoding="utf8"))
                for path in china_dir.glob("*.json")
            }
            if china_dir.exists()
            else {}
        )
        self.years = sorted(self.catalog.keys() | self.patches.keys() | self.china_layers.keys())
        self.building = set()

    @cache
    def raw(self, year):
        item = self.catalog[year]
        data = (self.folder / "geo" / f"{year}.json").read_bytes()
        if hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest() != item["sha"]:
            raise ValueError(f"Source checksum mismatch for {year}")
        features = []
        for entry in json.loads(data.decode("utf-8-sig"))["features"]:
            props = entry["properties"]
            name = props.get("NAME") or props.get("SUBJECTO") or props.get("PARTOF")
            if name and entry["geometry"]:
                features.append(Feature(name, props.get("SUBJECTO") or name, shape(entry["geometry"])))
        return features

    @cache
    def snapshot(self, year):
        if year not in self.patches:
            features = self.raw(year)
        else:
            if year in self.building:
                raise ValueError(f"Circular map patch dependency at {year}")
            self.building.add(year)
            try:
                patch = self.patches[year]
                base = patch.get("base", year)
                background = self.raw(year) if base == year else self.snapshot(base)
                features = apply_operations(background, patch["operations"], self.snapshot)
            except ValueError as error:
                raise ValueError(f"Patch {year}: {error}") from error
            finally:
                self.building.remove(year)
        if year in self.china_layers:
            features = apply_china_layer(features, self.china_layers[year])
        return features

    @cache
    def upstream(self, year):
        patch = self.patches.get(year, {})
        base = patch.get("base", year)
        years = {year} if base == year else set(self.upstream(base))
        for step in patch.get("operations", []):
            if "from" in step:
                years.update(self.upstream(step["from"]["year"]))
        return sorted(years)

    def metadata(self, year):
        def describe(source_year):
            item = self.catalog[source_year]
            return {"year": source_year, "sha": item["sha"], "url": item["download_url"]}

        patch = self.patches.get(year)
        china = self.china_layers.get(year)
        source = {"year": year, "geometrySources": [describe(y) for y in self.upstream(year)]}
        if patch:
            refs = list(patch["references"])
            if china and china.get("source") and china["source"] not in refs:
                refs.append(china["source"])
            source.update(notes=patch["notes"], references=refs,
                          baseYear=patch.get("base", year),
                          kind="corrected" if year in self.catalog else "reconstruction")
            if patch.get("errata"):
                source["errata"] = patch["errata"]
        elif china:
            source.update(notes=china["note"], references=[china["source"]],
                          baseYear=year,
                          kind="corrected" if year in self.catalog else "reconstruction")
        else:
            source.update(describe(year), kind="upstream")
        return source
