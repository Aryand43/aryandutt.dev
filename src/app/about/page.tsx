import type { Metadata } from "next";

import { PageIntro } from "@/components/page-intro";
import { education } from "@/lib/data/experience";
import {
  honors,
  organizations,
  recommendations,
  skillGroups,
} from "@/lib/data/profile";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aryan Dutt, software engineer intern at TikTok and computer science undergraduate at NTU Singapore, with research at the MIT Julia Lab and NTU SC3DP.",
  alternates: { canonical: "/about" },
};

const SECTION = "mt-16 scroll-mt-24";
const HEADING = "label border-b border-line-soft pb-4";
const ROW =
  "grid gap-x-8 gap-y-1 border-b border-line-soft py-5 sm:grid-cols-[1fr_auto]";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-16">
      <PageIntro title="About" />

      <section className="max-w-xl space-y-5 text-pretty leading-[1.75] text-ink-muted">
        <p>
          I&apos;m a computer science undergraduate at NTU Singapore, with a
          minor in Mathematics, and a software engineer intern at TikTok
          working on distributed payment infrastructure.
        </p>
        <p>
          At the MIT Julia Lab I worked under Dr. Chris Rackauckas on
          NeuralLyapunov.jl, in the part of scientific machine learning where
          numerical solvers and learned models have to agree with each other.
          At NTU&apos;s Singapore Centre for 3D Printing I returned on a
          research bursary to work on melt-pool monitoring in metal printing
          and, with Malvern Panalytical, on XRF models for mineralogical and
          elemental analysis.
        </p>
        <p>
          In industry I have built the AIS feature pipeline behind a
          production maritime risk model at Akro, an Ansible framework for
          high-availability InterSystems IRIS deployments, and transaction
          anomaly detection for digital banking at Tagit.
        </p>
        <p>
          Before university I served two years of National Service in
          Singapore&apos;s Protective Security Command, safeguarding critical
          national infrastructure.
        </p>
      </section>

      <section id="honors" className={SECTION}>
        <h2 className={HEADING}>Honours</h2>
        <ul>
          {honors.map((honor) => (
            <li key={honor.name} className={ROW}>
              <div>
                <p className="font-medium">{honor.name}</p>
                {honor.detail ? (
                  <p className="mt-0.5 text-sm text-ink-muted">{honor.detail}</p>
                ) : null}
              </div>
              <p className="label pt-1 sm:text-right">{honor.date}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="organizations" className={SECTION}>
        <h2 className={HEADING}>University</h2>
        <ul>
          {organizations.map((org) => (
            <li key={org.name} className={ROW}>
              <div>
                <p className="font-medium">{org.name}</p>
                <p className="mt-0.5 text-sm text-ink-muted">{org.role}</p>
                {org.detail ? (
                  <p className="mt-1 text-sm text-ink-faint">{org.detail}</p>
                ) : null}
              </div>
              <p className="label pt-1 sm:text-right">{org.period}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={SECTION}>
        <h2 className={HEADING}>Education</h2>
        <ul>
          {education.map((item) => (
            <li key={item.school} className={ROW}>
              <div>
                <p className="font-medium">{item.school}</p>
                <p className="mt-0.5 text-sm text-ink-muted">
                  {item.credential}
                </p>
              </div>
              <p className="label pt-1 sm:text-right">{item.period}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={SECTION}>
        <h2 className={HEADING}>Tools</h2>
        <dl>
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="grid gap-x-8 gap-y-1 border-b border-line-soft py-5 sm:grid-cols-[10rem_1fr]"
            >
              <dt className="font-medium">{group.title}</dt>
              <dd className="text-ink-muted">{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="recommendations" className={SECTION}>
        <h2 className={HEADING}>Recommendations</h2>
        <ul className="mt-8 space-y-10">
          {recommendations.map((rec) => (
            <li key={rec.name}>
              <figure className="max-w-2xl">
                <blockquote className="text-pretty leading-[1.75] text-ink-muted">
                  {rec.quote}
                </blockquote>
                <figcaption className="mt-3 text-sm">
                  <span className="font-medium">{rec.name}</span>
                  <span className="text-ink-faint">, {rec.title}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
