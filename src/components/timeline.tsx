import type { Experience } from "@/lib/data/experience";

/** Compact preview: who, what, when. The full record lives on /experience. */
export function TimelinePreview({ items }: { items: Experience[] }) {
  return (
    <ol>
      {items.map((role) => (
        <li
          key={role.slug}
          className="grid gap-x-8 gap-y-1 border-b border-line-soft py-5 sm:grid-cols-[1fr_auto]"
        >
          <div>
            <p className="font-medium text-ink">{role.company}</p>
            <p className="mt-0.5 text-sm text-ink-muted">{role.role}</p>
          </div>
          <p className="label pt-1 sm:text-right">{role.period}</p>
        </li>
      ))}
    </ol>
  );
}
