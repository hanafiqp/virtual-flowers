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
  // Photo flowers (florist flow, style "photo"). Appended 2026-12.
  "p-rose-deep",
  "p-peony-red",
  "p-rose-pink",
  "p-rose-cabbage",
  "p-rose-peach",
  "p-anemone-red",
  "p-anemone-blue",
  "p-gerbera-pink",
  "p-gerbera-orange",
  "p-lily-orange",
  "p-dahlia",
  "p-aster-yellow",
] as const;
export type FlowerId = (typeof FLOWER_IDS)[number];

export interface FlowerDef {
  id: FlowerId;
  label: Label;
  colors: readonly string[]; // allowed petal colors; first is the default
  filler?: boolean; // greenery and small flowers that go behind the focal flowers
  /** Real cut-out photo (style "photo"). `ar` = width / height, `w` = width on the 340-wide canvas. */
  photo?: { src: string; ar: number; w: number };
}

const photo = (id: FlowerId, idL: string, en: string, color: string, file: string, ar: number, w: number): FlowerDef =>
  ({ id, label: { id: idL, en }, colors: [color], photo: { src: `/flowers/${file}.webp`, ar, w } });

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
  "p-rose-deep": photo("p-rose-deep", "Mawar merah tua", "Deep red rose", "#8e1b33", "rose-deep", 531 / 560, 112),
  "p-peony-red": photo("p-peony-red", "Peoni merah", "Red peony", "#c81e1e", "peony-red", 560 / 550, 120),
  "p-rose-pink": photo("p-rose-pink", "Mawar pink", "Pink rose", "#d94f8c", "rose-pink", 559 / 560, 110),
  "p-rose-cabbage": photo("p-rose-cabbage", "Mawar taman", "Garden rose", "#e47a9b", "rose-cabbage", 560 / 525, 116),
  "p-rose-peach": photo("p-rose-peach", "Mawar peach", "Peach rose", "#f08a4b", "rose-peach", 560 / 462, 112),
  "p-anemone-red": photo("p-anemone-red", "Anemon merah", "Red anemone", "#e0201b", "anemone-red", 502 / 560, 80),
  "p-anemone-blue": photo("p-anemone-blue", "Anemon biru", "Blue anemone", "#6b63d6", "anemone-blue", 1, 80),
  "p-gerbera-pink": photo("p-gerbera-pink", "Gerbera pink", "Pink gerbera", "#f0a3b5", "gerbera-pink", 327 / 560, 62),
  "p-gerbera-orange": photo("p-gerbera-orange", "Gerbera oranye", "Orange gerbera", "#f2561d", "gerbera-orange", 1, 104),
  "p-lily-orange": photo("p-lily-orange", "Lili oranye", "Orange lily", "#f19437", "lily-orange", 560 / 523, 118),
  "p-dahlia": photo("p-dahlia", "Dahlia", "Dahlia", "#e9e24a", "dahlia", 558 / 560, 108),
  "p-aster-yellow": photo("p-aster-yellow", "Aster kuning", "Yellow aster", "#f5c518", "aster-yellow", 560 / 551, 96),
};

/** Flowers drawn as SVG (classic editor) vs. photo flowers (florist flow). */
export const SVG_FLOWER_IDS = FLOWER_IDS.filter((f) => !FLOWERS[f].photo);
export const PHOTO_FLOWER_IDS = FLOWER_IDS.filter((f) => FLOWERS[f].photo);

export const WRAP_IDS = ["kraft", "blush", "cream", "midnight", "ocean", "lilac", "tissue", "kraft-dark"] as const;
export type WrapId = (typeof WRAP_IDS)[number];
export const WRAPS: Record<WrapId, { label: Label; paper: string; shade: string; photo?: { filter: string } }> = {
  kraft: { label: { id: "Kertas cokelat", en: "Kraft" }, paper: "#d6b48a", shade: "#b8925f" },
  blush: { label: { id: "Merah muda", en: "Blush" }, paper: "#fbcfe8", shade: "#f0a6c8" },
  cream: { label: { id: "Krem", en: "Cream" }, paper: "#fdf6e3", shade: "#eadbb8" },
  midnight: { label: { id: "Hitam", en: "Midnight" }, paper: "#334155", shade: "#1e293b" },
  ocean: { label: { id: "Biru laut", en: "Ocean" }, paper: "#bfdbfe", shade: "#93c5fd" },
  lilac: { label: { id: "Ungu muda", en: "Lilac" }, paper: "#e9d5ff", shade: "#d0b0f5" },
  // Photo wraps: the kraft photo with a CSS filter. "kraft" is shared by both styles.
  tissue: { label: { id: "Tisu putih", en: "White tissue" }, paper: "#f4efe6", shade: "#ddd3c4", photo: { filter: "brightness(1.4) saturate(.12) contrast(1.08)" } },
  "kraft-dark": { label: { id: "Kraft tua", en: "Dark kraft" }, paper: "#9c7650", shade: "#7a5734", photo: { filter: "brightness(.72) saturate(1.15) contrast(1.05)" } },
};
export const SVG_WRAP_IDS = WRAP_IDS.filter((w) => !WRAPS[w].photo);
export const PHOTO_WRAP_IDS = ["kraft", "tissue", "kraft-dark"] as const satisfies readonly WrapId[];

export const RIBBON_IDS = ["red", "gold", "white", "pink", "navy", "sage", "satin-pink", "satin-red", "satin-cream"] as const;
export type RibbonId = (typeof RIBBON_IDS)[number];
export const RIBBONS: Record<RibbonId, { label: Label; color: string; photo?: string }> = {
  red: { label: { id: "Merah", en: "Red" }, color: "#dc2626" },
  gold: { label: { id: "Emas", en: "Gold" }, color: "#d4a017" },
  white: { label: { id: "Putih", en: "White" }, color: "#f8fafc" },
  pink: { label: { id: "Merah muda", en: "Pink" }, color: "#ec4899" },
  navy: { label: { id: "Biru tua", en: "Navy" }, color: "#1e3a8a" },
  sage: { label: { id: "Hijau", en: "Sage" }, color: "#6b8f71" },
  // Photo ribbons: one real satin bow, recoloured.
  "satin-pink": { label: { id: "Pita pink", en: "Pink satin" }, color: "#d9768f", photo: "/flowers/bow-pink.webp" },
  "satin-red": { label: { id: "Pita merah", en: "Red satin" }, color: "#9e2b25", photo: "/flowers/bow-red.webp" },
  "satin-cream": { label: { id: "Pita krem", en: "Cream satin" }, color: "#e9dcc4", photo: "/flowers/bow-cream.webp" },
};
export const SVG_RIBBON_IDS = RIBBON_IDS.filter((r) => !RIBBONS[r].photo);
export const PHOTO_RIBBON_IDS = RIBBON_IDS.filter((r) => RIBBONS[r].photo);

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

export const STYLES = ["svg", "photo"] as const;
export type BouquetStyle = (typeof STYLES)[number];

export const LIMITS = {
  minStems: 1,
  maxStems: 24,
  name: 40,
  message: 600,
  reportReason: 300,
} as const;

// Florist flow: flowers fill fixed slots, so 3..9 stems.
export const PHOTO_LIMITS = { minStems: 3, maxStems: 9 } as const;

// Canvas is a fixed 3:4 box; stem x/y are fractions of its width/height.
export const CANVAS_ASPECT = 3 / 4;
