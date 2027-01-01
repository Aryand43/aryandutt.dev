import type { Metadata } from "next";

import { CopyEmail } from "@/components/copy-email";
import { PageIntro } from "@/components/page-intro";
import { ButtonLink } from "@/components/ui/button-link";
import { resumeRequestHref, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${siteConfig.name} by email, LinkedIn or Google Scholar. Résumé available on request.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-16">
      <PageIntro title="Contact" />

      <dl className="border-t border-line-soft">
        <div className="grid gap-x-8 gap-y-3 border-b border-line-soft py-7 sm:grid-cols-[10rem_1fr]">
          <dt className="label sm:pt-1.5">Email</dt>
          <dd>
            <a
              href={`mailto:${siteConfig.email}`}
              className="break-all text-lg font-medium transition-colors hover:text-accent"
            >
              {siteConfig.email}
            </a>
            <div className="mt-4">
              <CopyEmail email={siteConfig.email} />
            </div>
          </dd>
        </div>

        <div className="grid gap-x-8 gap-y-3 border-b border-line-soft py-7 sm:grid-cols-[10rem_1fr]">
          <dt className="label sm:pt-1.5">LinkedIn</dt>
          <dd>
            <a
              href={siteConfig.links.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="text-lg font-medium transition-colors hover:text-accent"
            >
              linkedin.com/in/aryan-dutt-
            </a>
          </dd>
        </div>

        <div className="grid gap-x-8 gap-y-3 border-b border-line-soft py-7 sm:grid-cols-[10rem_1fr]">
          <dt className="label sm:pt-1.5">Scholar</dt>
          <dd>
            <a
              href={siteConfig.links.scholar}
              target="_blank"
              rel="noreferrer noopener"
              className="text-lg font-medium transition-colors hover:text-accent"
            >
              Google Scholar
            </a>
          </dd>
        </div>

        <div className="grid gap-x-8 gap-y-3 border-b border-line-soft py-7 sm:grid-cols-[10rem_1fr]">
          <dt className="label sm:pt-1.5">Résumé</dt>
          <dd>
            <p className="max-w-md text-pretty leading-relaxed text-ink-muted">
              Not published here. Email me and I will send the current version.
            </p>
            <div className="mt-4">
              <ButtonLink href={resumeRequestHref}>Request by email</ButtonLink>
            </div>
          </dd>
        </div>
      </dl>
    </div>
  );
}
