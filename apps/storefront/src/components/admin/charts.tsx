import { formatINR } from "@/lib/money";

export function RevenueChart({ data }: { data: { day: string; total: number }[] }) {
  const width = 720;
  const height = 190;
  const pad = 8;
  const max = Math.max(1, ...data.map((d) => d.total));
  const points = data.map((d, i) => {
    const x = pad + (i / Math.max(1, data.length - 1)) * (width - pad * 2);
    const y = height - pad - (d.total / max) * (height - pad * 2);
    return { x, y, ...d };
  });
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L${width - pad},${height - pad} L${pad},${height - pad} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Revenue over the last 30 days">
      <defs>
        <linearGradient id="rev-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#DB921F" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#DB921F" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((t) => (
        <line
          key={t}
          x1={pad}
          x2={width - pad}
          y1={pad + (height - pad * 2) * t}
          y2={pad + (height - pad * 2) * t}
          stroke="#17191F"
          strokeOpacity="0.07"
          strokeDasharray="2 5"
        />
      ))}
      <path d={area} fill="url(#rev-area)" />
      <path d={line} fill="none" stroke="#DB921F" strokeWidth="1.6" />
      {points.map((p, i) =>
        i === points.length - 1 ? (
          <g key={p.day}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="#17191F" />
            <text x={p.x - 6} y={p.y - 8} textAnchor="end" fontSize="9" fontFamily="monospace" fill="#17191F">
              {formatINR(p.total)}
            </text>
          </g>
        ) : null
      )}
      <text x={pad} y={height - 1} fontSize="8" fontFamily="monospace" fill="#17191F" opacity="0.4">
        {data[0]?.day.slice(5)}
      </text>
      <text x={width - pad} y={height - 1} textAnchor="end" fontSize="8" fontFamily="monospace" fill="#17191F" opacity="0.4">
        {data[data.length - 1]?.day.slice(5)}
      </text>
    </svg>
  );
}

export function BarList({
  items,
  format = (v) => String(v),
}: {
  items: { label: string; value: number }[];
  format?: (v: number) => string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate text-[12px] text-ink/75">{item.label}</span>
            <span className="shrink-0 font-mono text-[10px] text-ink/55">{format(item.value)}</span>
          </div>
          <div className="mt-1 h-[3px] w-full bg-ink/8">
            <div className="h-full bg-cobalt" style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
