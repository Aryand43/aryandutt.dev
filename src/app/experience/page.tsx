import type { Metadata } from "next";

import { PageIntro } from "@/components/page-intro";
import { Reveal } from "@/components/reveal";
import { education, experience } from "@/lib/data/experience";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Engineering and research roles across TikTok, Akro, InterSystems, the MIT Julia Lab, and NTU.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-16">
      <PageIntro
        title="Experience"
        description="Engineering and research roles, most recent first."
      />

      <ol className="relative border-t border-line-soft">
        {/* The spine: a faint track with an accent line that follows the scroll. */}
        <li
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-[11rem] hidden w-px bg-line-soft lg:block"
        >
          <span className="spine-fill absolute inset-0 bg-accent" />
        </li>

        {experience.map((role) => (
          <li key={role.slug}>
            <Reveal className="relative grid gap-x-8 gap-y-3 border-b border-line-soft py-8 lg:grid-cols-[10rem_1fr]">
              <span
                aria-hidden
                className="spine-dot absolute top-[2.45rem] left-[11rem] hidden size-[7px] -translate-x-[3px] rounded-full lg:block"
              />

              <div className="lg:pt-1">
                <p className="label">{role.period}</p>
              </div>

              <div>
                <h2 className="text-lg font-medium">{role.company}</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {role.role}
                  {role.mode ? ` · ${role.mode}` : null} · {role.location}
                </p>

                <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-ink-muted">
                  {role.summary}
                </p>

                <ul className="mt-4 space-y-2 empty:hidden">
                  {role.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="max-w-2xl text-pretty text-sm leading-relaxed text-ink-faint"
                    >
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <section className="pt-16">
        <h2 className="label border-b border-line-soft pb-4">Education</h2>
        <ul className="mt-2">
          {education.map((item) => (
            <li
              key={item.school}
              className="grid gap-x-8 gap-y-2 border-b border-line-soft py-7 lg:grid-cols-[10rem_1fr]"
            >
              <p className="label lg:pt-1">{item.period}</p>
              <div>
                <p className="font-medium">{item.school}</p>
                <p className="mt-1 text-sm text-ink-muted">{item.credential}</p>
                {item.detail ? (
                  <p className="mt-1 text-sm text-ink-faint">{item.detail}</p>
                ) : null}
                {item.coursework ? (
                  <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-ink-faint">
                    <span className="label">Selected coursework</span>{" "}
                    {item.coursework.join(", ")}.
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
