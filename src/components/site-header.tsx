import { Link } from "next-view-transitions";

import { navItems, siteConfig } from "@/lib/site";

/**
 * Server component with no client JS. The mobile menu is a native <details>,
 * so navigation works without hydration.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-base/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          className="text-sm font-medium text-ink transition-colors hover:text-accent"
        >
          {siteConfig.name}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 sm:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-ink-muted transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <details className="group relative sm:hidden">
          <summary className="-mr-2 flex size-11 cursor-pointer list-none items-center justify-center text-ink-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Toggle navigation menu</span>
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-4 fill-none stroke-current stroke-[1.5]"
            >
              <path d="M2 5h12M2 11h12" strokeLinecap="round" />
            </svg>
          </summary>
          <nav
            aria-label="Mobile"
            className="absolute right-0 top-12 flex w-44 flex-col rounded-lg border border-line bg-raise p-1.5 shadow-xl"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded px-3 py-2.5 text-sm text-ink-muted transition-colors hover:bg-base hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
