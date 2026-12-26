import { useId } from "react";
import { FLOWERS, RIBBONS, WRAPS, type RibbonId, type WrapId } from "@/lib/bouquet/catalog";
import { PHOTO_H, PHOTO_W, tagText } from "@/lib/bouquet/photo";
import type { Stem } from "@/lib/bouquet/schema";

// Draws a florist-style bouquet from real cut-out photos on a 340 x 460 canvas.
// Server-safe (no hooks except useId); interactive bits are passed in as props.

export interface PhotoBouquetProps {
  stems: readonly Stem[];
  wrap: WrapId;
  ribbon?: RibbonId | null; // null/undefined: not tied yet
  tag?: string | null; // text on the little tag, e.g. "untuk Sari"
  onStemClick?: (index: number) => void;
  dropIndex?: number | null; // animate this stem dropping in
  className?: string;
  title?: string;
}

function Foliage({ count }: { count: number }) {
  // The "florist" adds greenery as the bouquet grows.
  return (
    <>
      {count >= 1 && (
        <>
          <image href="/flowers/acacia-1.webp" x="10" y="92" width="118" height="170" transform="rotate(-38 69 177)" />
          <image href="/flowers/acacia-2.webp" x="216" y="88" width="104" height="178" transform="rotate(34 268 177)" />
        </>
      )}
      {count >= 3 && <image href="/flowers/sprig-fern.webp" x="38" y="20" width="118" height="172" transform="rotate(-20 97 106)" />}
      {count >= 4 && <image href="/flowers/sprig-lace.webp" x="184" y="22" width="116" height="172" transform="rotate(18 242 108)" />}
    </>
  );
}

export function PhotoBouquet({ stems, wrap, ribbon, tag, onStemClick, dropIndex, className, title }: PhotoBouquetProps) {
  const uid = useId().replace(/:/g, "");
  const id = (n: string) => `${n}-${uid}`;
  const url = (n: string) => `url(#${id(n)})`;
  // One CSS filter value: an inline style would otherwise replace the SVG shadow filter.
  const paperStyle = { filter: `${url("paper")} ${WRAPS[wrap].photo?.filter ?? ""}`.trim() };
  // Back row first so the front row overlaps it.
  const order = stems.map((s, i) => ({ s, i })).sort((a, b) => a.s.y - b.s.y || a.s.z - b.s.z);
  const backPath = "M22 190 C40 120 92 72 170 62 C248 72 300 120 318 190 L196 392 L144 392 Z";
  const frontPath = "M44 252 C92 284 248 284 296 252 L206 446 L134 446 Z";
  const lipPath = "M44 252 C92 284 248 284 296 252 L288 270 C240 300 100 300 52 270 Z";
  const bow = ribbon ? RIBBONS[ribbon].photo : null;

  return (
    <svg viewBox={`0 0 ${PHOTO_W} ${PHOTO_H}`} className={className} role="img" aria-label={title} style={{ overflow: "visible" }}>
      {title && <title>{title}</title>}
      <defs>
        <pattern id={id("kraft")} patternUnits="userSpaceOnUse" width="260" height="260">
          <image href="/flowers/kraft.webp" width="260" height="260" />
        </pattern>
        {/* One grade over every photo so pictures from different cameras match */}
        <filter id={id("grade")} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#3a2414" floodOpacity=".28" />
          <feColorMatrix type="saturate" values=".82" />
          <feColorMatrix type="matrix" values="1.02 0.03 0 0 0.012  0 0.98 0.02 0 0.006  0 0 0.9 0 0  0 0 0 1 0" />
        </filter>
        <filter id={id("paper")} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#3a2414" floodOpacity=".25" />
        </filter>
        <linearGradient id={id("foldBack")} x1="0" y1="0" x2="1" y2="0">
          {[[0, "#000", 0.22], [0.22, "#fff", 0.18], [0.38, "#000", 0.12], [0.5, "#fff", 0.22], [0.66, "#000", 0.1], [0.82, "#fff", 0.14], [1, "#000", 0.25]].map(([o, c, a]) => (
            <stop key={String(o)} offset={o as number} stopColor={c as string} stopOpacity={a as number} />
          ))}
        </linearGradient>
        <linearGradient id={id("foldFront")} x1="0" y1="0" x2="1" y2="0.15">
          {[[0, "#000", 0.28], [0.3, "#fff", 0.16], [0.48, "#000", 0.06], [0.56, "#fff", 0.2], [0.78, "#000", 0.12], [1, "#000", 0.3]].map(([o, c, a]) => (
            <stop key={String(o)} offset={o as number} stopColor={c as string} stopOpacity={a as number} />
          ))}
        </linearGradient>
        <linearGradient id={id("lip")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
      </defs>

      {/* Back sheet */}
      <g style={paperStyle}>
        <path d={backPath} fill={url("kraft")} />
        <path d={backPath} fill={url("foldBack")} style={{ mixBlendMode: "soft-light" }} />
      </g>

      <g className="vf-sway">
        <g filter={url("grade")}>
          <Foliage count={stems.length} />
        </g>
        <g filter={url("grade")}>
          {order.map(({ s, i }) => {
            const p = FLOWERS[s.flowerId].photo;
            if (!p) return null;
            const w = p.w * s.scale;
            const h = w / p.ar;
            const cx = s.x * PHOTO_W;
            const cy = s.y * PHOTO_H;
            return (
              <g
                key={`${i}-${s.flowerId}`}
                className={dropIndex === i ? "vf-drop" : undefined}
                onClick={onStemClick ? () => onStemClick(i) : undefined}
                style={onStemClick ? { cursor: "pointer" } : undefined}
              >
                <image href={p.src} x={cx - w / 2} y={cy - h / 2} width={w} height={h} transform={`rotate(${s.rot} ${cx} ${cy})`} />
              </g>
            );
          })}
        </g>
      </g>

      {/* Front sheet with a folded lip */}
      <g style={paperStyle}>
        <path d={frontPath} fill={url("kraft")} />
        <path d={frontPath} fill={url("foldFront")} style={{ mixBlendMode: "soft-light" }} />
        <path d={lipPath} fill={url("kraft")} />
        <path d={lipPath} fill={url("lip")} style={{ mixBlendMode: "soft-light" }} />
        <path d="M44 252 L134 446 M296 252 L206 446" stroke="#5b3d22" strokeOpacity=".22" strokeWidth="1.2" />
      </g>

      {bow && <image href={bow} x="104" y="318" width="132" height="98" filter={url("paper")} />}

      {tag && (
        <g transform="rotate(-8 214 410)">
          <path d="M196 404 L254 404 L262 414 L254 424 L196 424 Z" fill="#fbf6ec" stroke="#d9cdbb" strokeWidth=".8" filter={url("paper")} />
          <circle cx="255" cy="414" r="2" fill="#d9cdbb" />
          <text x="201" y="418" fontSize="7.5" fill="#4a3a30" wordSpacing="3" style={{ fontFamily: "var(--font-vf-tag), cursive" }}>
            {tagText(tag)}
          </text>
        </g>
      )}
    </svg>
  );
}
