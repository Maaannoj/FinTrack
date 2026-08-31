// Small area sparkline. Pure SVG, no interactivity.
export function AreaSpark({
  data,
  width = 520,
  height = 120,
  stroke = "#2E6B57",
  fill = "rgba(46,107,87,0.12)",
}: {
  data: number[];
  width?: number;
  height?: number;
  stroke?: string;
  fill?: string;
}) {
  const n = data.length;
  const pad = 6;
  const w = width;
  const h = height;
  const max = Math.max(1, ...data);
  const stepX = n > 1 ? (w - pad * 2) / (n - 1) : 0;

  const x = (i: number) => pad + i * stepX;
  const y = (v: number) => h - pad - (v / max) * (h - pad * 2);

  const linePts = data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const areaPath =
    n > 0
      ? `M ${x(0).toFixed(1)},${(h - pad).toFixed(1)} L ` +
        data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" L ") +
        ` L ${x(n - 1).toFixed(1)},${(h - pad).toFixed(1)} Z`
      : "";

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" role="img" aria-label="Spending trend">
      {n > 0 && <path d={areaPath} fill={fill} />}
      {n > 1 && <polyline points={linePts} fill="none" stroke={stroke} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
      {n > 0 && <circle cx={x(n - 1)} cy={y(data[n - 1])} r={3} fill={stroke} />}
    </svg>
  );
}
