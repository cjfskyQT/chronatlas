from dataclasses import dataclass

from shapely.geometry.base import BaseGeometry


@dataclass(frozen=True)
class Feature:
    name: str
    owner: str
    geometry: BaseGeometry
    style: str = ""
