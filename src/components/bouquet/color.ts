// Tiny colour helpers for shading petals. Input and output are #rrggbb.
function parse(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  return "#" + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
}

/** amount > 0 mixes toward white, < 0 toward black. */
export function shade(hex: string, amount: number): string {
  const c = parse(hex);
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  return toHex(c.map((v) => v + (target - v) * t) as [number, number, number]);
}

/** True for light colours, so we can draw darker outlines on them. */
export function isLight(hex: string): boolean {
  const [r, g, b] = parse(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 200;
}
