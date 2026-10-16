export type Experience = {
  slug: string;
  company: string;
  role: string;
  period: string;
  location: string;
  /** Employment type and work mode, as listed on the record. */
  engagement: string;
  kind: "research" | "engineering" | "service";
  summary: string;
  /** One concise impact statement for the compact timeline. */
  impact: string;
  highlights: string[];
  tags: string[];
  /** Surfaced in the compact list on the home page. */
  featured?: boolean;
};

/** Reverse chronological. */
export const experience: Experience[] = [
  {
    slug: "tiktok",
    company: "TikTok",
    role: "Incoming Software Engineer Intern",
    period: "Jan – May 2027",
    location: "Singapore",
    engagement: "Internship, on-site",
    kind: "engineering",
    summary:
      "Incoming Software Engineer Intern on the Global Live Transaction team, working on distributed payment infrastructure.",
    impact:
      "Joining the Global Live Transaction team as a Software Engineer Intern, on the distributed payment infrastructure that team owns.",
    highlights: [
      "Incoming Software Engineer Intern on the Global Live Transaction team.",
      "Distributed payment infrastructure. Starting January 2027.",
    ],
    tags: ["Distributed Systems", "Payments", "Infrastructure"],
    featured: true,
  },
  {
    slug: "akro",
    company: "Akro",
    role: "Member of Technical Staff",
    period: "Oct 2026 – Present",
    location: "Singapore",
    engagement: "Internship, hybrid",
    kind: "engineering",
    summary: "Probabilistic risk models for critical infrastructure.",
    impact:
      "Building probabilistic risk models for critical infrastructure, where the useful output is a calibrated distribution rather than a single number.",
    highlights: [
      "Building probabilistic risk models for critical infrastructure.",
    ],
    tags: [
      "Probabilistic Modelling",
      "Risk",
      "Critical Infrastructure",
      "Spec-Driven Development",
    ],
    featured: true,
  },
  {
    slug: "smart",
    company: "Singapore-MIT Alliance for Research and Technology",
    role: "Visiting Student",
    period: "Oct 2026 – Present",
    location: "Singapore",
    engagement: "Part-time, hybrid",
    kind: "research",
    summary:
      "Selected for a research appointment under Prof. Rajeev J. Ram of MIT EECS and the Research Laboratory of Electronics.",
    impact:
      "Selected for a visiting research appointment at SMART, under Prof. Rajeev J. Ram of MIT EECS and the Research Laboratory of Electronics.",
    highlights: [
      "Research appointment under Prof. Rajeev J. Ram, MIT EECS and the Research Laboratory of Electronics.",
    ],
    tags: ["Research", "SMART", "MIT RLE", "Spec-Driven Development"],
    featured: true,
  },
  {
    slug: "ntu-ura",
    company: "Nanyang Technological University",
    role: "Undergraduate Research Assistant",
    period: "Jul – Sep 2026",
    location: "Singapore",
    engagement: "Part-time, on-site",
    kind: "research",
    summary:
      "Awarded a competitive undergraduate bursary to return to SC3DP for two research projects.",
    impact:
      "Returned to SC3DP on a competitive undergraduate bursary, developing AI-driven XRF models for mineralogical and elemental analysis with Malvern Panalytical.",
    highlights: [
      "Awarded a competitive undergraduate bursary to return to SC3DP for two research projects.",
      "Developed AI-driven XRF models for mineralogical and elemental analysis with Malvern Panalytical.",
    ],
    tags: ["Research", "SC3DP", "XRF", "Harness Engineering", "Python"],
  },
  {
    slug: "intersystems",
    company: "InterSystems",
    role: "Software Engineer Intern",
    period: "May – Jul 2026",
    location: "Singapore",
    engagement: "Full-time, on-site",
    kind: "engineering",
    summary: "Infrastructure automation for the InterSystems IRIS data platform.",
    impact:
      "Built an Ansible-based automation framework for InterSystems IRIS that provisions databases, namespaces, web applications, and security settings across environments.",
    highlights: [
      "Built an Ansible-based automation framework for InterSystems IRIS.",
      "Automated provisioning of databases, namespaces, web applications, and security settings across environments.",
    ],
    tags: ["ObjectScript", "Ansible", "IRIS", "Infrastructure Automation"],
    featured: true,
  },
  {
    slug: "mit-julia-lab",
    company: "MIT Julia Lab",
    role: "Research Intern",
    period: "Jul 2025 – Mar 2026",
    location: "Cambridge, MA",
    engagement: "Part-time, remote",
    kind: "research",
    summary:
      "Research intern at the MIT Julia Lab under PI Dr. Chris Rackauckas.",
    impact:
      "Worked on NeuralLyapunov.jl in the MIT Julia Lab under Dr. Chris Rackauckas, in the part of scientific machine learning where numerical solvers and learned models have to agree with each other.",
    highlights: [
      "Research intern in the Julia Lab under PI Dr. Chris Rackauckas.",
      "Worked on NeuralLyapunov.jl.",
    ],
    tags: ["Julia", "SciML", "NeuralLyapunov.jl", "Numerics"],
    featured: true,
  },
  {
    slug: "ntu-sc3dp",
    company: "Nanyang Technological University",
    role: "Research Intern",
    period: "Jan – Jul 2025",
    location: "Singapore",
    engagement: "Part-time, hybrid",
    kind: "research",
    summary:
      "Research intern at SC3DP with Prof. Paulo Bartolo, prior to starting my undergraduate studies.",
    impact:
      "First research position, at the Singapore Centre for 3D Printing under Prof. Paulo Bartolo, taken up before undergraduate studies began.",
    highlights: [
      "Research intern at the Singapore Centre for 3D Printing (SC3DP) with Prof. Paulo Bartolo.",
      "Joined prior to starting undergraduate studies.",
    ],
    tags: ["Research", "SC3DP", "Additive Manufacturing", "Python"],
  },
  {
    slug: "seaqr",
    company: "SEAQR",
    role: "Software Engineer",
    period: "Mar – May 2025",
    location: "Singapore",
    engagement: "Internship, remote",
    kind: "engineering",
    summary:
      "SEAQR, since rebranded, is a robotics startup founded by Harvard University researchers building autonomous sensing and monitoring systems.",
    impact:
      "Software engineering at a robotics startup founded by Harvard University researchers, on autonomous sensing and monitoring systems.",
    highlights: [
      "Built software for autonomous sensing and monitoring systems.",
      "Recommendation letter from Dr. Richard Cloete, CEO of SEAQR Robotics and computer scientist at Harvard University.",
    ],
    tags: ["Robotics", "Autonomy", "Sensing", "Python"],
  },
  {
    slug: "tagit",
    company: "Tagit",
    role: "Software Engineer",
    period: "Jan – Mar 2025",
    location: "Singapore",
    engagement: "Internship, on-site",
    kind: "engineering",
    summary: "Transaction anomaly detection for digital banking products.",
    impact:
      "Architected a modular transaction anomaly detection system for digital banking, modelling outliers with per-user Isolation Forests and shipping the dashboard that let analysts act on what it flagged.",
    highlights: [
      "Architected a modular transaction anomaly detection system for digital banking workloads.",
      "Implemented per user Isolation Forest modelling and percentile based spike detection.",
      "Engineered rolling 7 day and 30 day behavioural features, merchant spend ratios, and temporal risk signals.",
      "Built a production ready Streamlit monitoring dashboard with exportable analytics and audit summaries.",
    ],
    tags: ["Anomaly Detection", "Isolation Forest", "scikit-learn", "Streamlit"],
    featured: true,
  },
  {
    slug: "biometallica",
    company: "BioMetallica",
    role: "Software Engineer",
    period: "Oct – Dec 2024",
    location: "Singapore",
    engagement: "Internship, on-site",
    kind: "engineering",
    summary: "Bioreactor telemetry and internal operations tooling for a biotech venture.",
    impact:
      "Instrumented bioreactor telemetry on Arduino Cloud and built the Digital Board around it, so reactor state became visible to the whole team rather than to whoever was standing next to it.",
    highlights: [
      "Architected Arduino Cloud bioreactor telemetry with real time control integration.",
      "Built the internal Digital Board system for workflow coordination and data visibility.",
      "Developed Integrated Management System infrastructure for scalable inventory optimisation.",
      "Delivered production grade systems architecture for industrial bioprocess monitoring.",
    ],
    tags: ["IoT", "Arduino Cloud", "Telemetry", "C++"],
  },
  {
    slug: "general-learning",
    company: "General Learning (YC F24)",
    role: "Software Engineer Intern",
    period: "Aug – Oct 2024",
    location: "London, UK",
    engagement: "Part-time, remote",
    kind: "engineering",
    summary: "Curriculum data infrastructure at a Y Combinator F24 education startup.",
    impact:
      "Built the Node.js scraping and taxonomy infrastructure behind A Level and GMAT curriculum data, normalising scraped syllabi into a hierarchy the backend could actually query.",
    highlights: [
      "Built Node.js scraping infrastructure with Axios and Cheerio, structuring A Level and GMAT curricula into production ready JSON.",
      "Designed slug generation and taxonomy pipelines for automated curriculum normalisation at scale.",
      "Automated syllabus ingestion workflows and CSV enrichment using the OpenAI API.",
      "Delivered structured data powering early stage backend operations prior to YC backing.",
    ],
    tags: ["Node.js", "Data Pipelines", "OpenAI API", "YC"],
  },
  {
    slug: "mha-singapore",
    company: "Ministry of Home Affairs, Singapore",
    role: "National Service, ProCom",
    period: "Nov 2022 – Oct 2024",
    location: "Singapore",
    engagement: "Full-time, on-site",
    kind: "service",
    summary:
      "Two years of National Service under the Protective Security Command, on critical infrastructure protection.",
    impact:
      "Served two years under the Protective Security Command on critical infrastructure protection, in an environment where operational discipline was the whole job.",
    highlights: [
      "Served under the Protective Security Command (ProCom).",
      "Supported high readiness security and critical infrastructure protection.",
    ],
    tags: ["National Service", "Critical Infrastructure", "Operations"],
  },
  {
    slug: "stealth-startup",
    company: "Stealth Startup",
    role: "Technology Intern",
    period: "Jun – Oct 2022",
    location: "Singapore",
    engagement: "Full-time, remote",
    kind: "engineering",
    summary:
      "Technical consulting and software development support across several early stage startups.",
    impact:
      "Provided technical consulting and software development support to multiple early stage startups, building prototypes and internal tools alongside founders.",
    highlights: [
      "Provided technical consulting and software development support to multiple early stage startups.",
      "Built prototypes and internal tools in collaboration with founders.",
    ],
    tags: ["Prototyping", "Internal Tools", "Consulting"],
  },
];

export type Education = {
  school: string;
  credential: string;
  detail?: string;
  coursework?: string[];
  period: string;
};

export const education: Education[] = [
  {
    school: "Nanyang Technological University",
    credential:
      "Bachelor of Computing (Honours), Data Science and Artificial Intelligence",
    detail: "Minor in Mathematics. Accelerated Bachelors Programme.",
    coursework: [
      "Data Structures and Algorithms",
      "Linear Algebra",
      "Probability and Statistics",
      "Computer Organisation and Architecture",
      "Discrete Mathematics",
      "Object-Oriented Programming",
      "Digital Logic",
      "Artificial Intelligence",
      "Operating Systems",
      "Computer Networks",
      "Software Engineering",
    ],
    period: "2025 – 2028",
  },
  {
    school: "International Baccalaureate",
    credential: "IB Diploma",
    period: "Aug 2020 – May 2022",
  },
];
