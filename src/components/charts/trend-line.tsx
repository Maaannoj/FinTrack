import { compactMoney } from "@/lib/money";

type Point = { label: string; spent: number; earned: number };

// Monthly spent vs earned line chart. Pure SVG, scales to container width.
export function TrendLine({ points }: { points: Point[] }) {
  const W = 660;
  const H = 240;
  const padL = 8;
  const padR = 8;
  const padT = 16;
  const padB = 34;

  const n = points.length;
  const max = Math.max(1, ...points.map((p) => Math.max(p.spent, p.earned)));
  const stepX = n > 1 ? (W - padL - padR) / (n - 1) : 0;

  const x = (i: number) => padL + i * stepX;
  const y = (v: number) => padT + (1 - v / max) * (H - padT - padB);

  const poly = (key: "spent" | "earned") =>
    points.map((p, i) => `${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");

  const gridVals = [0, 0.5, 1].map((f) => f * max);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Spent versus earned by month">
      {/* gridlines */}
      {gridVals.map((gv, i) => (
        <g key={i}>
          <line x1={padL} x2={W - padR} y1={y(gv)} y2={y(gv)} stroke="#DFE3DA" strokeWidth={1} />
          <text x={padL} y={y(gv) - 4} fontSize="10.5" fill="#8B958E">
            {compactMoney(gv)}
          </text>
        </g>
      ))}

      {/* earned (green) */}
      {n > 1 && (
        <polyline points={poly("earned")} fill="none" stroke="#2E6B57" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      )}
      {/* spent (red) */}
      {n > 1 && (
        <polyline points={poly("spent")} fill="none" stroke="#A63A2B" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      )}

      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.earned)} r={2.6} fill="#2E6B57" />
          <circle cx={x(i)} cy={y(p.spent)} r={2.6} fill="#A63A2B" />
          <text x={x(i)} y={H - 12} textAnchor="middle" fontSize="11" fill="#5C6862">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
