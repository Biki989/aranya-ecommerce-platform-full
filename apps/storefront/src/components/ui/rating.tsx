import { cn } from "@/lib/utils";

export function Rating({
  value,
  count,
  size = 12,
  className,
  showValue = false,
}: {
  value: number;
  count?: number;
  size?: number;
  className?: string;
  showValue?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} aria-label={`${value} out of 5 stars`}>
      <span className="inline-flex" role="img" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => {
          const fill = Math.max(0, Math.min(1, value - i));
          return (
            <svg key={i} width={size} height={size} viewBox="0 0 24 24" className="text-honey">
              <defs>
                <linearGradient id={`star-${i}-${Math.round(fill * 100)}`}>
                  <stop offset={`${fill * 100}%`} stopColor="currentColor" />
                  <stop offset={`${fill * 100}%`} stopColor="rgba(23,25,31,0.14)" />
                </linearGradient>
              </defs>
              <path
                d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z"
                fill={`url(#star-${i}-${Math.round(fill * 100)})`}
              />
            </svg>
          );
        })}
      </span>
      {showValue ? <span className="text-[11px] text-ink/55">{value.toFixed(1)}</span> : null}
      {typeof count === "number" ? (
        <span className="font-mono text-[10px] tracking-[0.08em] text-ink/45">({count})</span>
      ) : null}
    </span>
  );
}

export function Badge({
  children,
  tone = "ink",
  className,
}: {
  children: React.ReactNode;
  tone?: "ink" | "honey" | "cobalt" | "outline" | "porcelain";
  className?: string;
}) {
  const tones = {
    ink: "bg-ink text-porcelain",
    honey: "bg-honey text-ink",
    cobalt: "bg-cobalt text-white",
    outline: "border border-ink/25 text-ink",
    porcelain: "bg-porcelain text-ink",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center font-mono text-[9px] uppercase tracking-[0.18em] px-2 py-1",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
