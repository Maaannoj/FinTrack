// Donut ring from weighted slices. Pure SVG, theme-aware.
export function Donut({
  slices,
  size = 168,
  thickness = 26,
  centerTop,
  centerBottom,
}: {
  slices: { color: string; amount: number }[];
  size?: number;
  thickness?: number;
  centerTop?: string;
  centerBottom?: string;
}) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.amount, 0);
  const cx = size / 2;
  const cy = size / 2;

  let offset = 0;
  const arcs =
    total > 0
      ? slices.map((s, i) => {
          const len = (s.amount / total) * c;
          const el = (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })
      : null;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="By category">
      <g transform={`rotate(-90 ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r={r} fill="none" className="stroke-rule-soft" strokeWidth={thickness} />
        {arcs}
      </g>
      {centerTop && (
        <text x={cx} y={cy - 2} textAnchor="middle" className="display fill-ink" fontSize="19" fontWeight="700">
          {centerTop}
        </text>
      )}
      {centerBottom && (
        <text x={cx} y={cy + 16} textAnchor="middle" className="fill-ink-soft" fontSize="11.5">
          {centerBottom}
        </text>
      )}
    </svg>
  );
}
