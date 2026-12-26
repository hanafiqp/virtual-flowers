// Everything a bouquet can be made of. IDs and flower colours here are saved
// in the database, so never rename or remove an ID or a colour; only add new
// ones. (Removing one makes old bouquets fail validation when edited.)

export const LOCALES = ["id", "en"] as const;
export type Locale = (typeof LOCALES)[number];

type Label = Record<Locale, string>;

export const FLOWER_IDS = [
  "rose",
  "tulip",
  "daisy",
  "sunflower",
  "lily",
  "peony",
  "lavender",
  "babys-breath",
  "eucalyptus",
] as const;
export type FlowerId = (typeof FLOWER_IDS)[number];

export interface FlowerDef {
  id: FlowerId;
  label: Label;
  colors: readonly string[]; // allowed petal colors; first is the default
  filler?: boolean; // greenery and small flowers that go behind the focal flowers
}

export const FLOWERS: Record<FlowerId, FlowerDef> = {
  rose: { id: "rose", label: { id: "Mawar", en: "Rose" }, colors: ["#e11d48", "#f9a8d4", "#fef3c7", "#ffffff", "#f97316"] },
  tulip: { id: "tulip", label: { id: "Tulip", en: "Tulip" }, colors: ["#f43f5e", "#facc15", "#c084fc", "#fb923c", "#ffffff"] },
  daisy: { id: "daisy", label: { id: "Aster", en: "Daisy" }, colors: ["#ffffff", "#fde68a", "#fbcfe8"] },
  sunflower: { id: "sunflower", label: { id: "Bunga matahari", en: "Sunflower" }, colors: ["#facc15", "#f59e0b"] },
  lily: { id: "lily", label: { id: "Lili", en: "Lily" }, colors: ["#ffffff", "#fbcfe8", "#fed7aa"] },
  peony: { id: "peony", label: { id: "Peoni", en: "Peony" }, colors: ["#f9a8d4", "#fda4af", "#ffffff", "#e879f9"] },
  lavender: { id: "lavender", label: { id: "Lavender", en: "Lavender" }, colors: ["#a78bfa", "#c4b5fd"], filler: true },
  "babys-breath": { id: "babys-breath", label: { id: "Baby's breath", en: "Baby's breath" }, colors: ["#ffffff", "#fce7f3"], filler: true },
  eucalyptus: { id: "eucalyptus", label: { id: "Daun eukaliptus", en: "Eucalyptus" }, colors: ["#86a789", "#5f8d6b"], filler: true },
};

export const WRAP_IDS = ["kraft", "blush", "cream", "midnight", "ocean", "lilac"] as const;
export type WrapId = (typeof WRAP_IDS)[number];
export const WRAPS: Record<WrapId, { label: Label; paper: string; shade: string }> = {
  kraft: { label: { id: "Kertas cokelat", en: "Kraft" }, paper: "#d6b48a", shade: "#b8925f" },
  blush: { label: { id: "Merah muda", en: "Blush" }, paper: "#fbcfe8", shade: "#f0a6c8" },
  cream: { label: { id: "Krem", en: "Cream" }, paper: "#fdf6e3", shade: "#eadbb8" },
  midnight: { label: { id: "Hitam", en: "Midnight" }, paper: "#334155", shade: "#1e293b" },
  ocean: { label: { id: "Biru laut", en: "Ocean" }, paper: "#bfdbfe", shade: "#93c5fd" },
  lilac: { label: { id: "Ungu muda", en: "Lilac" }, paper: "#e9d5ff", shade: "#d0b0f5" },
};

export const RIBBON_IDS = ["red", "gold", "white", "pink", "navy", "sage"] as const;
export type RibbonId = (typeof RIBBON_IDS)[number];
export const RIBBONS: Record<RibbonId, { label: Label; color: string }> = {
  red: { label: { id: "Merah", en: "Red" }, color: "#dc2626" },
  gold: { label: { id: "Emas", en: "Gold" }, color: "#d4a017" },
  white: { label: { id: "Putih", en: "White" }, color: "#f8fafc" },
  pink: { label: { id: "Merah muda", en: "Pink" }, color: "#ec4899" },
  navy: { label: { id: "Biru tua", en: "Navy" }, color: "#1e3a8a" },
  sage: { label: { id: "Hijau", en: "Sage" }, color: "#6b8f71" },
};

export const THEME_IDS = ["love", "birthday", "thanks", "sorry", "graduation", "get-well", "friendship"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export interface ThemeDef {
  label: Label;
  emoji: string;
  flowers: readonly FlowerId[]; // flowers that suit the theme, used by Surprise me
  wraps: readonly WrapId[];
  ribbons: readonly RibbonId[];
  background: string; // CSS gradient for the recipient page
}

export const THEMES: Record<ThemeId, ThemeDef> = {
  love: { label: { id: "Cinta", en: "Love" }, emoji: "💕", flowers: ["rose", "peony", "tulip", "babys-breath", "eucalyptus"], wraps: ["blush", "cream", "midnight"], ribbons: ["red", "pink", "gold"], background: "linear-gradient(135deg,#fff1f2 0%,#fce7f3 50%,#fbcfe8 100%)" },
  birthday: { label: { id: "Ulang tahun", en: "Birthday" }, emoji: "🎂", flowers: ["sunflower", "tulip", "daisy", "peony", "eucalyptus"], wraps: ["kraft", "lilac", "ocean"], ribbons: ["gold", "pink", "navy"], background: "linear-gradient(135deg,#fefce8 0%,#fef3c7 50%,#fde68a 100%)" },
  thanks: { label: { id: "Terima kasih", en: "Thank you" }, emoji: "🙏", flowers: ["sunflower", "daisy", "lily", "lavender", "eucalyptus"], wraps: ["kraft", "cream"], ribbons: ["sage", "gold", "white"], background: "linear-gradient(135deg,#f0fdf4 0%,#ecfccb 50%,#fef9c3 100%)" },
  sorry: { label: { id: "Minta maaf", en: "Sorry" }, emoji: "🥺", flowers: ["lily", "tulip", "lavender", "babys-breath", "eucalyptus"], wraps: ["cream", "lilac", "ocean"], ribbons: ["white", "sage", "navy"], background: "linear-gradient(135deg,#f5f3ff 0%,#ede9fe 50%,#e0e7ff 100%)" },
  graduation: { label: { id: "Wisuda", en: "Graduation" }, emoji: "🎓", flowers: ["sunflower", "rose", "lily", "babys-breath", "eucalyptus"], wraps: ["midnight", "kraft", "cream"], ribbons: ["gold", "navy", "white"], background: "linear-gradient(135deg,#eff6ff 0%,#e0e7ff 50%,#fef3c7 100%)" },
  "get-well": { label: { id: "Cepat sembuh", en: "Get well" }, emoji: "🌤️", flowers: ["daisy", "sunflower", "tulip", "lavender", "eucalyptus"], wraps: ["ocean", "cream", "kraft"], ribbons: ["sage", "gold", "white"], background: "linear-gradient(135deg,#ecfeff 0%,#e0f2fe 50%,#fef9c3 100%)" },
  friendship: { label: { id: "Sahabat", en: "Friendship" }, emoji: "🤝", flowers: ["daisy", "tulip", "sunflower", "babys-breath", "eucalyptus"], wraps: ["kraft", "ocean", "lilac"], ribbons: ["pink", "gold", "sage"], background: "linear-gradient(135deg,#fdf4ff 0%,#fae8ff 50%,#e0f2fe 100%)" },
};

export const LIMITS = {
  minStems: 1,
  maxStems: 24,
  name: 40,
  message: 600,
  reportReason: 300,
} as const;

// Canvas is a fixed 3:4 box; stem x/y are fractions of its width/height.
export const CANVAS_ASPECT = 3 / 4;
