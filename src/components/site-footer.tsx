import { LocalTime } from "@/components/local-time";
import { resumeRequestHref, siteConfig } from "@/lib/site";

const LINK = "text-ink-muted transition-colors hover:text-ink";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line-soft">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink-faint">
          © {new Date().getFullYear()} {siteConfig.name}
          <LocalTime />
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <a href={`mailto:${siteConfig.email}`} className={LINK}>
            Email
          </a>
          <a
            href={siteConfig.links.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            className={LINK}
          >
            LinkedIn
          </a>
          <a
            href={siteConfig.links.scholar}
            target="_blank"
            rel="noreferrer noopener"
            className={LINK}
          >
            Scholar
          </a>
          <a href={resumeRequestHref} className={LINK}>
            Résumé on request
          </a>
        </nav>
      </div>
    </footer>
  );
}
