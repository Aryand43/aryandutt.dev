export const skillGroups = [
  { title: "Languages", items: ["C++", "Python", "Julia", "SQL", "TypeScript"] },
  {
    title: "Data and ML",
    items: ["NumPy", "Pandas", "scikit-learn", "PyTorch", "ClickHouse", "PostgreSQL"],
  },
  {
    title: "Infrastructure",
    items: ["Ansible", "HAProxy", "Docker", "CMake", "FastAPI", "Django"],
  },
] as const;

export type Honor = {
  name: string;
  issuer?: string;
  date: string;
  association?: string;
  detail?: string;
};

/** Reverse chronological. */
export const honors: Honor[] = [
  {
    name: "2nd Place, IMC Tech Race",
    issuer: "IMC Trading",
    date: "Sep 2026",
    detail: "Solved all 100 problems, ranked 2nd on completion time.",
  },
  {
    name: "1st Place, NTU InnovateX Hackathon 2026",
    issuer: "NTU Centre in Computational Technologies for Finance (CCTF) and SNZ",
    date: "Aug 2026",
    detail: "Winning team on the Payments and Financial Infrastructure track.",
  },
  {
    name: "Finalist, USAII Global AI Hackathon 2026",
    issuer: "United States Artificial Intelligence Institute (USAII)",
    date: "Jun 2026",
    detail: "Undergraduate level.",
  },
  {
    name: "Citadel Securities Discover Program",
    issuer: "Citadel and Citadel Securities",
    date: "Feb 2026",
    detail: "Invite only.",
  },
];

export type Organization = {
  name: string;
  role: string;
  period: string;
  /** Omitted where the organisation is not attached to a parent institution. */
  association?: string;
  /** One line of context, where the role needs it. */
  detail?: string;
};

/** Student organisations and leadership roles within NTU. */
export const organizations: Organization[] = [
  {
    name: "Singapore-MIT Alliance for Research and Technology",
    role: "Visiting Student",
    period: "Oct 2026 to Present",
    detail: "Selected to conduct research under Prof. Rajeev Ram, MIT EECS.",
  },
  {
    name: "Nanyang FinTech Catalyst",
    role: "FinTech Research Head and Quant Finance Associate",
    period: "Aug 2026 to Present",
  },
  {
    name: "IEEE NTU",
    role: "Director of Technology",
    period: "Aug 2025 to May 2026",
  },
  {
    name: "Innovation Lab, NTU College of Computing and Data Science",
    role: "Mentor",
    period: "Aug 2025 to May 2026",
  },
];

export type Recommendation = {
  quote: string;
  name: string;
  title: string;
  relationship: string;
  date: string;
};

export const recommendations: Recommendation[] = [
  {
    quote:
      "Aryan is exceptionally motivated, hard-working, and a quick learner always looking to expand his skill set. Having worked directly with Aryan, I'd happily recommend him to anyone looking for a bright, challenge-seeking team member.",
    name: "Richard Cloete",
    title:
      "Computer Scientist at Harvard University, Galileo Project, SEASWARM",
    relationship: "Managed Aryan directly",
    date: "Nov 2025",
  },
  {
    quote:
      "Even as a first-year undergraduate, Aryan brings the precision of a seasoned engineer and the foresight of a research strategist. His ability to independently lead full-stack development, integrate external APIs, and build explainable analytics pipelines was exceptional.",
    name: "Muhammed Sajid",
    title: "Assistant Professor at BITS Pilani",
    relationship: "Was Aryan's mentor",
    date: "Nov 2025",
  },
  {
    quote:
      "Aryan made a strong impact during his internship at BioMetallica, where he helped engineer a semi-automated bioreactor and inventory management systems that improved uptime, efficiency, and scalability in our e-waste recovery workflows. Aryan combines technical excellence with initiative, adaptability, and problem-solving ability.",
    name: "KwaDwo Konadu Ansah Antwi, Ph.D",
    title: "CEO at BioMetallica",
    relationship: "Managed Aryan directly",
    date: "Sep 2025",
  },
];
export const publications = [
  {
    title:
      "On the Limits of Bounded Filtering: What Ranking and Refusal Each Remove from Jailbreak Harm",
    authors: "A. Dutt, A. K. Pradhan, R. Mao, A. Chattopadhyay",
    venue: "arXiv preprint arXiv:2607.18295",
    year: "2026",
    href: "https://arxiv.org/abs/2607.18295",
  },
];
