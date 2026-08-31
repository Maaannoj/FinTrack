type Series = { color: string; points: number[] };

// Generic multi-series line chart with a light grid. Theme-aware.
export function Line({
  series,
  labels,
  format,
  suffix = "",
}: {
  series: Series[];
  labels: string[];
  format?: (n: number) => string;
  suffix?: string;
}) {
  const W = 660;
  const H = 220;
  const padL = 8;
  const padR = 8;
  const padT = 16;
  const padB = 30;
  const all = series.flatMap((s) => s.points);
  const max = Math.max(1, ...all);
  const min = Math.min(0, ...all);
  const n = Math.max(labels.length, ...series.map((s) => s.points.length));
  const stepX = n > 1 ? (W - padL - padR) / (n - 1) : 0;
  const x = (i: number) => padL + i * stepX;
  const y = (v: number) => padT + (1 - (v - min) / (max - min || 1)) * (H - padT - padB);
  const gridVals = [min, (min + max) / 2, max];
  const fmt = format || ((v: number) => `${Math.round(v)}${suffix}`);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Trend line">
      {gridVals.map((gv, i) => (
        <g key={i}>
          <line x1={padL} x2={W - padR} y1={y(gv)} y2={y(gv)} className="stroke-rule-soft" strokeWidth={1} />
          <text x={padL} y={y(gv) - 4} className="fill-ink-faint" fontSize="10.5">
            {fmt(gv)}
          </text>
        </g>
      ))}
      {series.map((s, si) => (
        <g key={si}>
          {n > 1 && (
            <polyline
              points={s.points.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}
              fill="none"
              style={{ stroke: s.color }}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {s.points.map((v, i) => (
            <circle key={i} cx={x(i)} cy={y(v)} r={2.4} style={{ fill: s.color }} />
          ))}
        </g>
      ))}
      {labels.map((l, i) => (
        <text key={i} x={x(i)} y={H - 10} textAnchor="middle" className="fill-ink-soft" fontSize="11">
          {l}
        </text>
      ))}
    </svg>
  );
}
