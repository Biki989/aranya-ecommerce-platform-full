import Link from "next/link";
import { cn } from "@/lib/utils";

type CommonProps = {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "light" | "outline" | "cobalt" | "ghost";
  size?: "md" | "sm";
  full?: boolean;
};

const base = "btn";

const variants: Record<string, string> = {
  primary: "btn-primary",
  light: "btn-light",
  outline: "btn-outline",
  cobalt: "btn-cobalt",
  ghost: "btn-outline border-transparent",
};

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  full,
  ...props
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(base, variants[variant], size === "sm" && "btn-sm", full && "btn-full", className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  children,
  className,
  variant = "primary",
  size = "md",
  full,
  href,
  ...props
}: CommonProps & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link
      href={href}
      className={cn(base, variants[variant], size === "sm" && "btn-sm", full && "btn-full", className)}
      {...props}
    >
      {children}
    </Link>
  );
}
