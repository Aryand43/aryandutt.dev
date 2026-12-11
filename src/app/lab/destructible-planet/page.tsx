import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import { ArrowLeft } from "lucide-react";

import { DestructiblePlanet } from "@/components/lab/destructible-planet";
import { PageIntro } from "@/components/page-intro";
import {
  HITS_TO_DESTROY,
  MAX_PARTICLES,
  PARTICLES_ON_DESTROY,
  PARTICLES_PER_HIT,
} from "@/components/lab/destructible-planet/constants";

export const metadata: Metadata = {
  title: "Destructible planet",
  description:
    "A WebGL experiment: raycast impacts, a pooled particle system, and a staged break-up sequence.",
  alternates: { canonical: "/lab/destructible-planet" },
  // A sandbox, not portfolio content. Kept out of search results.
  robots: { index: false, follow: true },
};

const NOTES = [
  {
    label: "Impacts",
    body: `Clicks raycast against the mesh and use the world-space hit point as the emission origin, with the surface normal driving the cone direction. Every ${HITS_TO_DESTROY} hits triggers the break-up.`,
  },
  {
    label: "Particles",
    body: `A single pool of ${MAX_PARTICLES} particles in preallocated typed arrays, claimed through a ring buffer. Impacts emit ${PARTICLES_PER_HIT}, the break-up emits ${PARTICLES_ON_DESTROY}, and nothing is allocated inside the frame loop.`,
  },
  {
    label: "Cleanup",
    body: "Particles carry their own lifetime and retire themselves within about a second; debris clears after roughly two and a half. Nothing accumulates, however fast you click.",
  },
  {
    label: "Reduced motion",
    body: "With the OS setting on, the render loop switches to on-demand, rotation and drift stop, and impacts resolve to their end state without animating.",
  },
];

export default function DestructiblePlanetPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-16">
      <div className="pt-10">
        <Link
          href="/work"
          className="label inline-flex items-center gap-1.5 transition-colors hover:text-accent"
        >
          <ArrowLeft aria-hidden className="size-3" />
          Back to work
        </Link>
      </div>

      <PageIntro
        eyebrow="Lab"
        title="Destructible planet"
        description="Click the planet to land an impact. Each hit throws sparks from the point you struck; enough of them and the whole thing comes apart."
      />

      <div className="mt-10">
        <DestructiblePlanet />
      </div>

      <section className="mt-16">
        <h2 className="label border-b border-line-soft pb-4">How it works</h2>
        <dl className="mt-2">
          {NOTES.map((note) => (
            <div
              key={note.label}
              className="grid gap-x-8 gap-y-2 border-b border-line-soft py-6 lg:grid-cols-[10rem_1fr]"
            >
              <dt className="label lg:pt-1">{note.label}</dt>
              <dd className="max-w-2xl text-pretty leading-relaxed text-ink-muted">
                {note.body}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
