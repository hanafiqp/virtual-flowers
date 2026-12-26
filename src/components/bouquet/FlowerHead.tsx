import type { FlowerId } from "@/lib/bouquet/catalog";
import { isLight, shade } from "./color";

// Each flower head is drawn in a 100x100 box centred on (0,0): x and y run
// from -50 to 50. The bouquet places and scales the heads.

interface Props {
  flowerId: FlowerId;
  color: string;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function FlowerHead({ flowerId, color }: Props) {
  const dark = shade(color, -0.25);
  const darker = shade(color, -0.45);
  const light = shade(color, 0.35);
  const line = isLight(color) ? shade(color, -0.3) : shade(color, -0.4);

  switch (flowerId) {
    case "rose":
      return (
        <g>
          {range(5).map((i) => (
            <ellipse key={i} cx={0} cy={-18} rx={17} ry={22} fill={dark} stroke={line} strokeWidth={1}
              transform={`rotate(${i * 72})`} />
          ))}
          <circle r={24} fill={color} stroke={line} strokeWidth={1} />
          <path d="M-14 4 C-16 -12 0 -20 12 -10 C20 -2 14 12 2 14 C-8 15 -12 6 -6 0 C-1 -5 7 -3 6 3"
            fill="none" stroke={darker} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M-20 10 C-10 22 14 22 21 6" fill="none" stroke={darker} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
          <ellipse cx={-7} cy={-12} rx={6} ry={3} fill={light} opacity={0.45} transform="rotate(-30)" />
        </g>
      );

    case "tulip":
      return (
        <g transform="translate(0 4)">
          <path d="M-22 -6 C-26 -30 -12 -40 -4 -34 L0 10 C-14 14 -22 8 -22 -6Z" fill={dark} stroke={line} strokeWidth={1} />
          <path d="M22 -6 C26 -30 12 -40 4 -34 L0 10 C14 14 22 8 22 -6Z" fill={dark} stroke={line} strokeWidth={1} />
          <path d="M-14 -4 C-16 -28 -6 -42 0 -42 C6 -42 16 -28 14 -4 C12 12 -12 12 -14 -4Z" fill={color} stroke={line} strokeWidth={1} />
          <path d="M-6 -30 C-8 -18 -8 -6 -4 4" fill="none" stroke={light} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
        </g>
      );

    case "daisy":
      return (
        <g>
          {range(14).map((i) => (
            <ellipse key={i} cx={0} cy={-22} rx={6.5} ry={17} fill={color} stroke={line} strokeWidth={0.8}
              transform={`rotate(${(i * 360) / 14})`} />
          ))}
          <circle r={11} fill="#f59e0b" stroke="#b45309" strokeWidth={1} />
          <circle r={6} fill="#fbbf24" />
        </g>
      );

    case "sunflower":
      return (
        <g>
          {range(18).map((i) => (
            <path key={i} d="M0 -44 C7 -34 7 -24 0 -16 C-7 -24 -7 -34 0 -44Z" fill={i % 2 ? color : dark}
              stroke={shade(color, -0.35)} strokeWidth={0.8} transform={`rotate(${i * 20 + (i % 2) * 10})`} />
          ))}
          <circle r={19} fill="#6b3f1d" stroke="#3f2410" strokeWidth={1.2} />
          {range(16).map((i) => (
            <circle key={i} cx={Math.cos(i * 2.4) * Math.sqrt(i) * 3.8} cy={Math.sin(i * 2.4) * Math.sqrt(i) * 3.8}
              r={1.6} fill="#a16207" />
          ))}
        </g>
      );

    case "lily":
      return (
        <g>
          {range(6).map((i) => (
            <g key={i} transform={`rotate(${i * 60 + (i % 2) * 6})`}>
              <path d="M0 -6 C10 -18 10 -36 0 -46 C-10 -36 -10 -18 0 -6Z" fill={i % 2 ? color : shade(color, -0.08)}
                stroke={line} strokeWidth={1} />
              <path d="M0 -10 L0 -38" stroke={shade(color, -0.35)} strokeWidth={1} opacity={0.6} />
              {range(3).map((j) => (
                <circle key={j} cx={(j - 1) * 2.5} cy={-16 - j * 4} r={0.9} fill={darker} opacity={0.7} />
              ))}
            </g>
          ))}
          {range(5).map((i) => (
            <g key={i} transform={`rotate(${i * 72 + 20})`}>
              <line x1={0} y1={0} x2={0} y2={-20} stroke="#a3a35a" strokeWidth={1.2} />
              <ellipse cx={0} cy={-21} rx={1.8} ry={3} fill="#b45309" />
            </g>
          ))}
        </g>
      );

    case "peony":
      return (
        <g>
          {range(8).map((i) => (
            <circle key={`o${i}`} cx={0} cy={-22} r={15} fill={dark} stroke={line} strokeWidth={0.8}
              transform={`rotate(${i * 45})`} />
          ))}
          {range(7).map((i) => (
            <circle key={`m${i}`} cx={0} cy={-14} r={13} fill={color} stroke={line} strokeWidth={0.8}
              transform={`rotate(${i * 51 + 20})`} />
          ))}
          {range(5).map((i) => (
            <circle key={`i${i}`} cx={0} cy={-7} r={9} fill={light} stroke={line} strokeWidth={0.6}
              transform={`rotate(${i * 72 + 10})`} />
          ))}
          <circle r={6} fill={color} />
        </g>
      );

    case "lavender":
      return (
        <g>
          <path d="M0 48 L0 -40" stroke="#6b8f71" strokeWidth={2} />
          {range(9).map((i) => (
            <g key={i}>
              <ellipse cx={-4} cy={-38 + i * 8} rx={3.6} ry={5} fill={i % 2 ? color : dark} transform={`rotate(-25 -4 ${-38 + i * 8})`} />
              <ellipse cx={4} cy={-34 + i * 8} rx={3.6} ry={5} fill={i % 2 ? dark : color} transform={`rotate(25 4 ${-34 + i * 8})`} />
            </g>
          ))}
        </g>
      );

    case "babys-breath":
      return (
        <g>
          {[[-24, -30], [-8, -40], [10, -36], [26, -24], [-30, -8], [0, -20], [18, -8], [-14, -14], [32, -40], [-36, -28]].map(
            ([x, y], i) => (
              <g key={i}>
                <path d={`M0 40 Q${x / 2} ${y / 3} ${x} ${y}`} fill="none" stroke="#7f9f7a" strokeWidth={1} />
                <circle cx={x} cy={y} r={4.2} fill={color} stroke={shade(color, -0.2)} strokeWidth={0.6} />
                <circle cx={x + 4} cy={y + 4} r={3} fill={color} stroke={shade(color, -0.2)} strokeWidth={0.5} />
              </g>
            ),
          )}
        </g>
      );

    case "eucalyptus":
      return (
        <g>
          <path d="M0 48 C2 20 -2 -10 0 -44" fill="none" stroke="#5b6b56" strokeWidth={2} />
          {range(7).map((i) => {
            const y = 36 - i * 12;
            const side = i % 2 ? 1 : -1;
            return (
              <ellipse key={i} cx={side * 9} cy={y} rx={9 - i * 0.6} ry={8 - i * 0.5} fill={i % 2 ? color : shade(color, -0.12)}
                stroke={shade(color, -0.3)} strokeWidth={0.8} />
            );
          })}
        </g>
      );
    default:
      // Photo flowers are drawn by the florist renderer, not here.
      return null;
  }
}
