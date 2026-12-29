const aliases = new Map([
  ["People's Republic of China", "China"],
  ["People’s Republic of China", "China"],
  ["United States of America", "United States"]
]);

// Use the same style key for a country's official name and short name.
export function polityColorKey(name) {
  return aliases.get(name) ?? name;
}

export function territoryFillOpacity(name, owner, kind, style, regional = false) {
  if (regional) return 0.38;
  if (name === "Tibet" && polityColorKey(owner) === "China") return 0.35;
  if (style === "administration") return 0.09;
  if (style === "approximate") return 0.25;
  if (kind === "culture" || style === "culture") return 0.31;
  if (kind === "peoples" || style === "peoples") return 0.25;
  return 0.35;
}
