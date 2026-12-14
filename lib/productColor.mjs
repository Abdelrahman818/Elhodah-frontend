const namedColors = {
  beige: "#E8DCCB",
  black: "#1F2937",
  blue: "#2563EB",
  brown: "#92400E",
  charcoal: "#36454F",
  cream: "#FFFDD0",
  green: "#15803D",
  gray: "#808080",
  grey: "#808080",
  gold: "#C8A24D",
  navy: "#1E3A8A",
  olive: "#697D18",
  orange: "#EA580C",
  pink: "#DB2777",
  purple: "#7E22CE",
  red: "#DC2626",
  "rose gold": "#B76E79",
  silver: "#C0C0C0",
  teal: "#0F766E",
  white: "#FFFFFF",
  yellow: "#FACC15",
};

const arabicColorNames = {
  beige: "بيج",
  black: "أسود",
  blue: "أزرق",
  brown: "بني",
  charcoal: "فحمي",
  cream: "كريمي",
  gold: "ذهبي",
  gray: "رمادي",
  grey: "رمادي",
  green: "أخضر",
  navy: "كحلي",
  olive: "زيتي",
  orange: "برتقالي",
  pink: "وردي",
  purple: "بنفسجي",
  red: "أحمر",
  "rose gold": "ذهبي وردي",
  silver: "فضي",
  teal: "تركوازي",
  white: "أبيض",
  yellow: "أصفر",
};

export function parseCustomProductColor(color) {
  const value = String(color ?? "").trim();
  const separator = value.indexOf("|");
  if (separator < 0) return null;

  const hex = value.slice(0, separator);
  const name = value.slice(separator + 1).trim();
  if (!/^#[\da-f]{6}$/i.test(hex) || !name) return null;

  return { name, value: hex.toUpperCase() };
}

export function getProductColorValue(color) {
  const normalized = String(color ?? "").trim().toLowerCase();
  const customColor = parseCustomProductColor(color);
  if (customColor) return customColor.value;

  return namedColors[normalized] ?? normalized;
}

export function getProductColorLabel(color) {
  const normalized = String(color ?? "").trim();
  const customColor = parseCustomProductColor(color);
  if (customColor) return customColor.name;

  return arabicColorNames[normalized.toLowerCase()] ?? normalized;
}
