import type { Metadata } from "next";

import { PageIntro } from "@/components/page-intro";
import { ButtonLink } from "@/components/ui/button-link";
import { resumeRequestHref, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Résumé",
  description: `The résumé of ${siteConfig.name} is available on request by email.`,
  alternates: { canonical: "/resume" },
};

/** The résumé is shared by email only; no file is published on the site. */
export default function ResumePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pb-16">
      <PageIntro
        title="Résumé"
        description="Available on request. Email me and I will send the current version."
      >
        <div className="flex flex-wrap gap-2.5">
          <ButtonLink href={resumeRequestHref} variant="primary">
            Request by email
          </ButtonLink>
          <ButtonLink href="/experience">View experience</ButtonLink>
        </div>
      </PageIntro>
    </div>
  );
}
