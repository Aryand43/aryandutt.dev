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
    period: "Jan – Apr 2027",
    location: "Singapore",
    engagement: "Internship, on-site",
    kind: "engineering",
    summary:
      "Joining the Global Live Transaction team to work on distributed payment infrastructure.",
    impact:
      "Joining the Global Live Transaction team as a software engineer intern, on the distributed payment infrastructure that team owns.",
    highlights: [
      "Incoming on the Global Live Transaction team.",
      "Distributed payment infrastructure. Starting January 2027.",
    ],
    tags: ["Distributed Systems", "Payments", "Infrastructure"],
    featured: true,
  },
  {
    slug: "akro",
    company: "Akro",
    role: "Member of Technical Staff, AI Engineer",
    period: "Oct 2026 – Present",
    location: "Singapore",
    engagement: "Hybrid",
    kind: "engineering",
    summary:
      "Selected as an SGInnovate Summation Programme Fellow. Developing machine learning features from AIS ship-position data for a maritime vessel risk model.",
    impact:
      "Building machine learning features from AIS ship-position data for a maritime vessel risk model, over a ClickHouse pipeline that makes billions of live positions testable region-wide.",
    highlights: [
      "Shaped the deployed risk models through three experiments: dropping a feature that failed on live data, setting a 60 day minimum scoring history, and a port-list release.",
      "Expanded coverage with 20+ tested features, among them going dark, loitering, stops at sea, spoofing, and ship-to-ship meetings, each planned up front and judged by grouped cross-validation.",
      "Enabled region-wide behaviour testing by building a ClickHouse pipeline over billions of live AIS positions, keeping queries within server memory limits.",
      "Accelerated product decisions with same-day analyses: simulated rescoring over 1,200+ alerts, and tested whether ships going dark together meet, against a chance baseline.",
    ],
    tags: ["Machine Learning", "ClickHouse", "Maritime Risk", "Python"],
    featured: true,
  },
  {
    slug: "ntu-sc3dp-ura",
    company: "NTU Singapore Centre for 3D Printing",
    role: "Undergraduate Research Assistant",
    period: "Jul – Sep 2026",
    location: "Singapore",
    engagement: "On-site",
    kind: "research",
    summary:
      "Awarded a competitive undergraduate research bursary to return to SC3DP for two projects, one with industry partner Malvern Panalytical.",
    impact:
      "Returned to SC3DP on a competitive research bursary, detecting melt-pool deviation in metal 3D printing to within a single layer, with no false alarms.",
    highlights: [
      "Enabled early melt-pool deviation detection in metal 3D printing via a layer-wise consensus of five change-point detectors, accurate to ±1 layer with no false alarms.",
      "Developed AI-driven XRF regression models for mineralogical and elemental analysis of metal powders, in collaboration with Malvern Panalytical.",
    ],
    tags: ["Research", "SC3DP", "Change-Point Detection", "XRF", "Python"],
  },
  {
    slug: "intersystems",
    company: "InterSystems",
    role: "Software Engineer Intern",
    period: "May – Jul 2026",
    location: "Singapore",
    engagement: "Full-time, on-site",
    kind: "engineering",
    summary:
      "Built an Ansible automation framework for high-availability InterSystems IRIS deployments, moving mirrored-cluster setup from manual steps to infrastructure as code.",
    impact:
      "Moved mirrored IRIS cluster setup from manual steps to infrastructure as code, and closed a failover security gap nobody had noticed: mirroring replicates data, but not security configuration.",
    highlights: [
      "Automated end-to-end provisioning of a mirrored IRIS cluster (primary, backup, arbiter, Web Gateways, HAProxy) across POC, dev, SIT and UAT, with 15 Ansible roles and an idempotent 11 step playbook.",
      "Closed a failover security gap by finding that mirroring replicates data but not security configuration, and building an ObjectScript role and user sync with a dry-run mode.",
      "Made failover verifiable by routing HAProxy to the detected mirror primary and writing six read-only validation playbooks that emit JSON evidence.",
    ],
    tags: ["Ansible", "ObjectScript", "HAProxy", "High Availability"],
    featured: true,
  },
  {
    slug: "mit-julia-lab",
    company: "Massachusetts Institute of Technology, Julia Lab",
    role: "Research Intern",
    period: "Jul 2025 – Mar 2026",
    location: "Cambridge, MA",
    engagement: "Remote",
    kind: "research",
    summary:
      "Collaborated with MIT EECS PhD candidate Nicholas Klugman on scientific ML for robust control, under PI Dr. Chris Rackauckas.",
    impact:
      "Established how loss-function structure affects region-of-attraction estimation across 18 formulations in NeuralLyapunov.jl, and traced a recurring training failure to residual-loss instability as V approaches zero.",
    highlights: [
      "Determined how loss-function structure affects region-of-attraction estimation by evaluating 18 formulations in NeuralLyapunov.jl, with reproducible Julia code.",
      "Eliminated recurring training failures by tracing residual-loss instability as V tends to zero, and validating a hard-floor reformulation against simulated ground truth.",
    ],
    tags: ["Julia", "SciML", "NeuralLyapunov.jl", "Robust Control"],
    featured: true,
  },
  {
    slug: "ntu-sc3dp",
    company: "NTU Singapore Centre for 3D Printing",
    role: "Research Intern",
    period: "Jan – Jul 2025",
    location: "Singapore",
    engagement: "Hybrid",
    kind: "research",
    summary:
      "Research intern with Prof. Paulo Bartolo before starting undergraduate studies. The work formed part of a formal invention disclosure on adaptive thermal imaging.",
    impact:
      "Built the Python and OpenCV pipeline behind per-pixel melt-pool temperature mapping in Ti-6Al-4V printing, turning thermal frames into calibrated degrees Celsius.",
    highlights: [
      "Enabled per-pixel melt-pool temperature mapping in Ti-6Al-4V 3D printing by building a Python and OpenCV pipeline that crops, enhances and upscales thermal frames (CLAHE, EDSR) and converts colour to °C via a calibrated CIEDE2000 lookup.",
      "Enabled analysis of melt-pool dynamics by tracking hot-zone motion, thermal gradients and solidification-front velocity across frames, served through a Streamlit dashboard with configurable material and calibration parameters.",
    ],
    tags: ["Research", "SC3DP", "OpenCV", "Thermal Imaging", "Python"],
  },
  {
    slug: "seaqr",
    company: "SEAQR Robotics",
    role: "Software Engineer Intern",
    period: "Mar – May 2025",
    location: "Singapore",
    engagement: "Remote",
    kind: "engineering",
    summary:
      "SEAQR is a marine robotics startup founded by Harvard University researchers, bringing situational awareness to maritime stakeholders.",
    impact:
      "Delivered the customer-facing real-time sensor dashboard end to end, a critical product component, with live aircraft tracking, weather and low-latency video behind it.",
    highlights: [
      "Delivered the customer-facing real-time sensor dashboard end to end, a critical product component, using Python, Django, PostgreSQL and REST APIs.",
      "Enabled live aircraft tracking, weather and video by integrating an ADS-B receiver (dump1090, Leaflet.js), the OpenWeatherMap API and low-latency camera feeds.",
    ],
    tags: ["Django", "PostgreSQL", "REST APIs", "Marine Robotics"],
  },
  {
    slug: "tagit",
    company: "Tagit",
    role: "Software Engineer Intern",
    period: "Jan – Mar 2025",
    location: "Singapore",
    engagement: "On-site",
    kind: "engineering",
    summary: "Tagit is a fintech company creating digital banking products.",
    impact:
      "Built per-user Isolation Forest models over rolling behavioural features so suspicious spending could be flagged automatically, and shipped the dashboard analysts work from.",
    highlights: [
      "Enabled automated flagging of suspicious spending by building per-user Isolation Forest models on rolling 7 day and 30 day features, spike detection and duplicate checks.",
      "Delivered a Streamlit transaction-monitoring dashboard with ingestion and cleaning pipelines, spending analytics, data export and reusable modules.",
    ],
    tags: ["Anomaly Detection", "Isolation Forest", "scikit-learn", "Streamlit"],
    featured: true,
  },
  {
    slug: "biometallica",
    company: "BioMetallica",
    role: "Software Engineer Intern",
    period: "Oct – Dec 2024",
    location: "Singapore",
    engagement: "On-site",
    kind: "engineering",
    summary: "Bioreactor telemetry and internal operations tooling for a biotech venture.",
    impact:
      "Integrated the bioreactor with Arduino Cloud for real-time monitoring and control, and built the internal Digital Board that made its state visible to the whole team.",
    highlights: [
      "Improved bioreactor efficiency and reliability by integrating it with Arduino Cloud for real-time monitoring and control, automating critical processes.",
      "Improved workflow coordination by building an internal Digital Board, and developed an Integrated Management System for stock management.",
    ],
    tags: ["IoT", "Arduino Cloud", "Telemetry", "C++"],
  },
  {
    slug: "general-learning",
    company: "General Learning (YC F24)",
    role: "Software Engineer Intern",
    period: "Aug – Oct 2024",
    location: "London, UK",
    engagement: "Remote",
    kind: "engineering",
    summary: "Curriculum data infrastructure at a Y Combinator F24 education startup.",
    impact:
      "Built the Node.js scrapers behind the early backend, structuring 22 A-Level subjects, 252 subtopics and GMAT material into JSON the product could query.",
    highlights: [
      "Enabled the early backend with Node.js scrapers (Axios, Cheerio) structuring 22 A-Level subjects, 252 subtopics and GMAT material into JSON, plus OpenAI enrichment.",
    ],
    tags: ["Node.js", "Data Pipelines", "OpenAI API", "YC"],
  },
  {
    slug: "mha-singapore",
    company: "Ministry of Home Affairs, Singapore",
    role: "National Service",
    period: "Nov 2022 – Oct 2024",
    location: "Singapore",
    engagement: "Full-time, on-site",
    kind: "service",
    summary:
      "Served in the Protective Security Command (ProCom), supporting high-readiness security and critical infrastructure protection.",
    impact:
      "Served two years in the Protective Security Command on critical infrastructure protection, in an environment where operational discipline was the whole job.",
    highlights: [
      "Served in the Protective Security Command (ProCom).",
      "Supported high-readiness security and critical infrastructure protection.",
    ],
    tags: ["National Service", "Critical Infrastructure", "Operations"],
  },
  {
    slug: "stealth-startup",
    company: "Stealth Startup",
    role: "Software Engineer Intern",
    period: "Jun – Oct 2022",
    location: "Singapore",
    engagement: "Remote, under NDA",
    kind: "engineering",
    summary:
      "Built AI prototypes and internal tools for early-stage startups, working directly with founders and investors.",
    impact:
      "Automated title generation for product demo videos on an e-commerce marketplace, a tool now being integrated into the product's upload workflow.",
    highlights: [
      "Automated title generation for product demo videos on an e-commerce marketplace by building a Python and OpenCV video-processing tool under its lead investor, after comparing LLMs from OpenAI, Google, Meta, Mistral and Anthropic. It is now being integrated into the product upload workflow.",
      "Enabled an edtech startup preparing undergraduates for financial-services careers to prototype courses, by building generative AI labs on credit cards and mortgages.",
    ],
    tags: ["OpenCV", "Generative AI", "Prototyping", "Python"],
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
    detail:
      "Minor in Mathematics. Accelerated Bachelor's Programme. Current classification: Honours (Distinction).",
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
    period: "Aug 2025 – May 2028 (expected)",
  },
  {
    school: "International Baccalaureate",
    credential: "IB Diploma",
    period: "Aug 2020 – May 2022",
  },
];
