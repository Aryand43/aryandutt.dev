"use client";

import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";

import { navItems } from "@/lib/site";

/**
 * Desktop nav. The underline grows from the left on hover and stays drawn on
 * the current section, so the header always says where you are.
 */
export function NavLinks() {
  const pathname = usePathname();

  return (
    <>
      {navItems.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`group relative py-1 text-sm transition-colors hover:text-ink ${
              active ? "text-ink" : "text-ink-muted"
            }`}
          >
            {item.label}
            <span
              aria-hidden
              className={`absolute inset-x-0 -bottom-px h-px origin-left bg-ink transition-transform duration-300 ease-out-quint group-hover:scale-x-100 ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </Link>
        );
      })}
    </>
  );
}
