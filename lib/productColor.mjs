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

export function getProductColorValue(color) {
  const normalized = String(color ?? "").trim().toLowerCase();
  return namedColors[normalized] ?? normalized;
}

export function getProductColorLabel(color) {
  const normalized = String(color ?? "").trim();
  return arabicColorNames[normalized.toLowerCase()] ?? normalized;
}
