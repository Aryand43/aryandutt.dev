import type { ComponentPropsWithoutRef } from "react";
import { Link } from "next-view-transitions";

type Variant = "primary" | "secondary";

const VARIANTS: Record<Variant, string> = {
  primary: "border-ink bg-ink text-(--color-base) hover:bg-ink/85",
  secondary: "border-line text-ink hover:border-ink-faint",
};

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.97]";

export function ButtonLink({
  href,
  variant = "secondary",
  external,
  className = "",
  children,
  ...props
}: {
  href: string;
  variant?: Variant;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
} & Omit<ComponentPropsWithoutRef<"a">, "href">) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`;

  if (external || href.startsWith("mailto:") || href.startsWith("http")) {
    return (
      <a
        href={href}
        className={classes}
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noreferrer noopener" }
          : {})}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
