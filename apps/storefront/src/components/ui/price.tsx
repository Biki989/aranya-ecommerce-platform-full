import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

export function Price({
  cents,
  compareAt,
  className,
  size = "md",
  dark = false,
}: {
  cents: number;
  compareAt?: number | null;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  dark?: boolean;
}) {
  const sizes = {
    sm: "text-[13px]",
    md: "text-[15px]",
    lg: "text-[19px]",
    xl: "text-[26px]",
  };
  return (
    <span className={cn("inline-flex items-baseline gap-2", className)}>
      <span
        className={cn(
          "font-body font-semibold tnum",
          sizes[size],
          dark ? "text-porcelain" : "text-ink"
        )}
      >
        {formatINR(cents)}
      </span>
      {compareAt && compareAt > cents ? (
        <span
          className={cn(
            "tnum line-through decoration-[1px]",
            size === "xl" ? "text-[15px]" : "text-[12px]",
            dark ? "text-porcelain/50" : "text-ink/40"
          )}
        >
          {formatINR(compareAt)}
        </span>
      ) : null}
    </span>
  );
}

export function TaxNote({ dark, className }: { dark?: boolean; className?: string }) {
  return (
    <p
      className={cn(
        "font-mono text-[9px] uppercase tracking-[0.16em]",
        dark ? "text-porcelain/45" : "text-ink/45",
        className
      )}
    >
      Inclusive of GST
    </p>
  );
}
