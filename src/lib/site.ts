export const siteConfig = {
  name: "Aryan Dutt",
  role: "SWE Intern @ TikTok · CS @ NTU",
  location: "Singapore",
  summary:
    "Software engineer intern at TikTok, on distributed payment infrastructure. Computer science at NTU Singapore, previously research at the MIT Julia Lab.",
  description:
    "Aryan Dutt is a software engineer intern at TikTok and a computer science undergraduate at NTU Singapore, with research at the MIT Julia Lab and work across distributed systems, quantitative infrastructure, and scientific machine learning.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://aryandutt.dev",
  locale: "en_SG",
  email: "aryan.dutt.dev@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/aryan-dutt-/",
    scholar: "https://scholar.google.com/citations?user=AHbyWqQAAAAJ",
  },
} as const;

/**
 * The résumé is deliberately not published. Every route to it is this mailto,
 * so there is one place to change the wording.
 */
export const resumeRequestHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
  "Résumé request",
)}`;

export const navItems = [
  { href: "/work", label: "Work" },
  { href: "/experience", label: "Experience" },
  { href: "/about", label: "About" },
] as const;
