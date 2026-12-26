import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { RIBBONS, WRAPS, type RibbonId, type WrapId } from "@/lib/bouquet/catalog";
import type { Stem } from "@/lib/bouquet/schema";
import { FlowerHead } from "./FlowerHead";

// Draws a bouquet on a 300x400 canvas (3:4). Stem x/y (0..1) map onto it.
// Used read-only on the recipient page and interactively in the editor.

export const VIEW_W = 300;
export const VIEW_H = 400;
const HEAD = 74; // head size in canvas units at scale 1
const TIE = { x: 150, y: 318 }; // where the stems are tied

export interface BouquetViewProps {
  stems: readonly Stem[];
  wrap: WrapId;
  ribbon: RibbonId;
  selected?: number | null;
  onStemPointerDown?: (index: number, e: ReactPointerEvent<SVGGElement>) => void;
  /** Wraps each head, e.g. to animate it on the recipient page. */
  wrapHead?: (node: ReactNode, index: number, stem: Stem) => ReactNode;
  className?: string;
  title?: string;
}

export function BouquetView({ stems, wrap, ribbon, selected, onStemPointerDown, wrapHead, className, title }: BouquetViewProps) {
  const paper = WRAPS[wrap];
  const tie = RIBBONS[ribbon].color;
  // Draw in z order; keep the original index for selection and dragging.
  const order = stems.map((s, i) => ({ s, i })).sort((a, b) => a.s.z - b.s.z);

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className={className} role="img" aria-label={title}>
      {title && <title>{title}</title>}

      {/* Back paper, behind the flowers */}
      <path d="M38 150 C60 120 110 104 150 104 C190 104 240 120 262 150 L170 330 L130 330 Z" fill={paper.shade} />
      <path d="M38 150 C60 120 110 104 150 104 C190 104 240 120 262 150 L150 300 Z" fill={paper.paper} opacity={0.55} />

      {/* Stems */}
      <g stroke="#5f8d4e" strokeWidth={3} strokeLinecap="round" fill="none">
        {order.map(({ s, i }) => {
          const x = s.x * VIEW_W;
          const y = s.y * VIEW_H;
          return <path key={i} d={`M${x} ${y} Q${(x + TIE.x) / 2} ${(y + TIE.y) / 2 + 20} ${TIE.x} ${TIE.y}`} />;
        })}
        <path d="M150 318 L144 392 M150 318 L152 394 M150 318 L158 390" />
      </g>

      {/* Heads */}
      {order.map(({ s, i }) => {
        const head = (
          <g
            key={i}
            data-stem={i}
            transform={`translate(${s.x * VIEW_W} ${s.y * VIEW_H}) rotate(${s.rot}) scale(${(s.scale * HEAD) / 100})`}
            onPointerDown={onStemPointerDown ? (e) => onStemPointerDown(i, e) : undefined}
            style={onStemPointerDown ? { cursor: "grab" } : undefined}
          >
            {selected === i && <circle r={56} fill="none" stroke="#ec4899" strokeWidth={4} strokeDasharray="8 6" />}
            <FlowerHead flowerId={s.flowerId} color={s.color} />
            {/* Bigger invisible hit area for fingers */}
            {onStemPointerDown && <circle r={46} fill="transparent" />}
          </g>
        );
        return wrapHead ? <g key={i}>{wrapHead(head, i, s)}</g> : head;
      })}

      {/* Front paper */}
      <g pointerEvents="none">
        <path d="M52 236 C90 262 210 262 248 236 L176 392 L124 392 Z" fill={paper.paper} />
        <path d="M52 236 C90 262 210 262 248 236 L238 252 C200 276 100 276 62 252 Z" fill={paper.shade} opacity={0.7} />
        <path d="M150 262 L150 392" stroke={paper.shade} strokeWidth={2} opacity={0.5} />
        <path d="M52 236 L124 392 L134 392 L70 246 Z" fill={paper.shade} opacity={0.45} />

        {/* Ribbon */}
        <path d="M150 322 C128 300 104 304 110 322 C114 338 136 330 150 322 Z" fill={tie} stroke="rgba(0,0,0,.2)" />
        <path d="M150 322 C172 300 196 304 190 322 C186 338 164 330 150 322 Z" fill={tie} stroke="rgba(0,0,0,.2)" />
        <path d="M146 326 L132 362 L142 358 L148 368 Z M154 326 L168 362 L158 358 L152 368 Z" fill={tie} stroke="rgba(0,0,0,.2)" />
        <rect x={142} y={314} width={16} height={16} rx={5} fill={tie} stroke="rgba(0,0,0,.25)" />
      </g>
    </svg>
  );
}
