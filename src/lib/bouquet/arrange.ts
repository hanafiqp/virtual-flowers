import { between, pick, type Rng } from "../rng";
import {
  FLOWERS,
  THEMES,
  type FlowerId,
  type Locale,
  type ThemeId,
  THEME_IDS,
} from "./catalog";
import { generateMessage } from "./messages";
import type { BouquetData, Stem } from "./schema";

// Bouquet shape on the 3:4 canvas: flower heads sit in a dome above the wrap.
// The wrap's opening is around y = 0.62; heads fill the area above it.
const CENTER_X = 0.5;
const DOME_TOP = 0.16;
const DOME_BOTTOM = 0.6;
const DOME_HALF_WIDTH = 0.34;

const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

/**
 * Places the given stems in a dome: focal flowers in front and toward the
 * centre, fillers behind and around the edge. Keeps each stem's flower and
 * colour; only position, rotation, scale and stacking change.
 */
export function autoArrange(stems: readonly Pick<Stem, "flowerId" | "color">[], rng: Rng): Stem[] {
  const focal = stems.filter((s) => !FLOWERS[s.flowerId].filler);
  const filler = stems.filter((s) => FLOWERS[s.flowerId].filler);

  const out: Stem[] = [];
  // Fillers: spread on the outer ring, behind everything.
  filler.forEach((s, i) => {
    const t = filler.length === 1 ? 0.5 : i / (filler.length - 1);
    const angle = Math.PI * (0.94 - t * 0.88); // left to right along the top arc
    out.push({
      ...s,
      x: round4(clamp(CENTER_X + Math.cos(angle) * DOME_HALF_WIDTH * between(rng, 0.85, 1.05), 0.05, 0.95)),
      y: round4(clamp(DOME_BOTTOM - Math.sin(angle) * (DOME_BOTTOM - DOME_TOP) * between(rng, 0.85, 1.05), 0.05, 0.95)),
      rot: Math.round((angle - Math.PI / 2) * (-180 / Math.PI) * 0.6 * 10) / 10 || 0,
      scale: round3(between(rng, 0.85, 1.05)),
      z: i,
    });
  });

  // Focal flowers: sunflower-seed spiral inside the dome, largest in the middle.
  const golden = Math.PI * (3 - Math.sqrt(5));
  const n = focal.length;
  focal.forEach((s, i) => {
    const r = n === 1 ? 0 : Math.sqrt((i + 0.5) / n);
    const a = i * golden + between(rng, -0.25, 0.25);
    const x = CENTER_X + Math.cos(a) * r * (DOME_HALF_WIDTH - 0.06);
    const y = (DOME_TOP + DOME_BOTTOM) / 2 + 0.02 + Math.sin(a) * r * ((DOME_BOTTOM - DOME_TOP) / 2 - 0.04);
    out.push({
      ...s,
      x: round4(clamp(x, 0.08, 0.92)),
      y: round4(clamp(y, 0.08, 0.92)),
      rot: Math.round(((x - CENTER_X) * 70 + between(rng, -8, 8)) * 10) / 10 || 0,
      scale: round3(clamp(1.25 - r * 0.35 + between(rng, -0.05, 0.05), 0.5, 1.6)),
      // Outer flowers first so the centre ones overlap them.
      z: 100 + Math.round((1 - r) * 100) * 2 + i,
    });
  });
  return out;
}

/**
 * Renumbers z to 0..n-1, keeping the stacking order. "To front" keeps adding
 * 1 to the top z, so without this a long edit history would pass the limit.
 */
export function normalizeZ<T extends { z: number }>(stems: readonly T[]): T[] {
  const rank = new Map(stems.map((s, i) => [i, 0]));
  stems
    .map((s, i) => ({ z: s.z, i }))
    .sort((a, b) => a.z - b.z || a.i - b.i)
    .forEach(({ i }, r) => rank.set(i, r));
  return stems.map((s, i) => ({ ...s, z: rank.get(i)! }));
}

/** A random but tasteful bouquet for a theme (or a random theme). */
export function surprise(
  rng: Rng,
  locale: Locale,
  opts: { theme?: ThemeId; recipient?: string; sender?: string } = {},
): BouquetData {
  const theme = opts.theme ?? pick(rng, THEME_IDS);
  const def = THEMES[theme];
  const focalChoices = def.flowers.filter((f) => !FLOWERS[f].filler);
  const fillerChoices = def.flowers.filter((f) => FLOWERS[f].filler);

  // One or two focal kinds, each with one colour, like a florist would.
  const kinds = shuffle(rng, focalChoices).slice(0, rng() < 0.5 ? 1 : 2);
  const picks: Pick<Stem, "flowerId" | "color">[] = [];
  const focalCount = 5 + Math.floor(rng() * 5); // 5..9
  const colorOf = new Map<FlowerId, string>(kinds.map((k) => [k, pick(rng, FLOWERS[k].colors)]));
  for (let i = 0; i < focalCount; i++) {
    const k = kinds[i % kinds.length];
    picks.push({ flowerId: k, color: colorOf.get(k)! });
  }
  const fillerCount = fillerChoices.length ? 3 + Math.floor(rng() * 4) : 0; // 3..6
  for (let i = 0; i < fillerCount; i++) {
    const f = fillerChoices[i % fillerChoices.length];
    picks.push({ flowerId: f, color: FLOWERS[f].colors[0] });
  }

  const recipient = opts.recipient ?? "";
  const sender = opts.sender ?? "";
  return {
    style: "svg",
    locale,
    theme,
    recipient,
    sender,
    message: generateMessage(rng, theme, locale, { recipient }),
    wrap: pick(rng, def.wraps),
    ribbon: pick(rng, def.ribbons),
    stems: autoArrange(picks, rng),
  };
}

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function round3(n: number) {
  return Math.round(n * 1000) / 1000;
}
