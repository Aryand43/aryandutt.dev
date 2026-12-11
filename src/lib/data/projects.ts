export type ProjectCategory = "Quant" | "Research" | "Systems" | "ML";

export type Project = {
  slug: string;
  title: string;
  /** One line thesis: what this is and why it matters. */
  thesis: string;
  period: string;
  category: ProjectCategory;
  association?: string;
  contributors?: string;
  problem: string;
  approach: string[];
  /** Only outcomes supported by the record. Omitted where none is documented. */
  outcome?: string;
  stack: string[];
  /** Links are omitted rather than invented. Add real URLs as they exist. */
  repo?: string;
  demo?: string;
  paper?: string;
  /** Highlighted on the home page and at the top of /work. */
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "bitemporal-market-data-store",
    title: "Bitemporal Market Data Store",
    thesis:
      "A C++20 store that returns a company's financial figures as they were known on a given date, so backtests cannot see later revisions.",
    period: "Dec 2026 – Present",
    category: "Quant",
    problem:
      "Reported financial figures are revised after publication. A backtest that reads today's value for a past date is using information nobody had at the time, and that look-ahead bias inflates results.",
    approach: [
      "Stores every figure with its publication time in append-only memory-mapped files, and answers point-in-time queries by binary search on publication time.",
      "Runs a leak audit that compares the answer known on the query date with the answer known today.",
      "Uses a lock-free single-writer, multi-reader design, so readers never block ingestion.",
    ],
    stack: ["C++20", "CMake", "Memory-mapped I/O", "Lock-free"],
    featured: true,
  },
  {
    slug: "maritime-ais-feature-pipeline",
    title: "Maritime Risk Model AIS Feature Pipeline",
    thesis:
      "The feature pipeline behind a production risk model for real-time maritime awareness, built over billions of ship positions.",
    period: "Oct 2026 – Nov 2026",
    category: "ML",
    association: "Akro",
    problem:
      "A vessel risk model needs behaviour, and AIS gives only raw positions: billions of them, with gaps. The features have to hold up on data the model was not fitted on before they reach production scoring.",
    approach: [
      "Turned billions of AIS ship positions into behavioural features covering movement patterns, port activity and signal gaps.",
      "Ran more than 15 modelling experiments on held-out data, which shaped the features in the deployed model.",
      "Published features and model outputs to S3 for the production scoring pipeline.",
    ],
    stack: ["Python", "ClickHouse", "AWS S3", "AIS"],
    featured: true,
  },
  {
    slug: "agentic-trading-research-platform",
    title: "Agentic Trading Research Platform",
    thesis:
      "An end-to-end algorithmic-trading research platform, from LLM-based strategy discovery to risk evaluation.",
    period: "Jul 2026 – Sep 2026",
    category: "Quant",
    problem:
      "Strategy research spans idea generation, backtesting, portfolio construction and risk evaluation. When those steps live in separate scripts, results are hard to reproduce and errors pass silently between stages.",
    approach: [
      "Built LLM-based strategy discovery feeding a single pipeline for backtesting, portfolio construction and risk evaluation.",
      "Developed a validation framework of more than 100 tests to keep the system reliable and the research robust.",
    ],
    stack: ["Python", "LLMs", "Backtesting", "pytest"],
    featured: true,
  },
  {
    slug: "ansible-infrastructure-automation",
    title: "Infrastructure Automation with Ansible",
    thesis:
      "Turning a manually provisioned high-availability stack into repeatable infrastructure as code.",
    period: "Jun 2026 – Jul 2026",
    category: "Systems",
    association: "InterSystems",
    contributors: "With Bryan and Aditya",
    problem:
      "Manual provisioning of a load-balanced stack with redundant databases is slow to reproduce and easy to drift. Recovery depends on whoever configured it last.",
    approach: [
      "Automated provisioning and management of a high-availability, load-balanced infrastructure stack with redundant databases.",
      "Replaced manual server setup with declarative, repeatable Ansible playbooks.",
    ],
    stack: ["Ansible", "Python", "Infrastructure as Code", "High Availability"],
    featured: true,
  },
  {
    slug: "neurallyapunov-roa-study",
    title: "Empirical Study of RoA Penalty Functions in NeuralLyapunov.jl",
    thesis:
      "A controlled study of how region-of-attraction penalties shape stability certificates learned by physics-informed networks.",
    period: "Jan 2026 – Mar 2026",
    category: "Research",
    association: "MIT Julia Lab",
    contributors: "With Nicholas",
    problem:
      "Learned Lyapunov functions certify stability for nonlinear systems, but the penalty formulation used during training changes both optimisation stability and the region of attraction recovered. The trade-offs were not systematically characterised.",
    approach: [
      "Implemented an experimental framework on NeuralLyapunov.jl, NeuralPDE.jl, and Lux to learn Lyapunov functions for nonlinear dynamical systems.",
      "Designed controlled experiments across region-of-attraction penalty formulations and gating functions, evaluated on the Van der Pol oscillator.",
      "Automated pipelines for training diagnostics, RoA contour estimation, and experiment reporting covering loss dynamics and Lyapunov derivative validation.",
      "Investigated how smooth and hard gating functions affect optimisation stability and RoA boundary learning.",
    ],
    stack: [
      "Julia",
      "NeuralLyapunov.jl",
      "NeuralPDE.jl",
      "Lux.jl",
      "Optimization.jl",
      "ModelingToolkit.jl",
    ],
    featured: true,
  },
  {
    slug: "portfolio-optimization-engine",
    title: "Portfolio Optimization Engine",
    thesis:
      "A tested, modular Python engine for multi-asset risk metrics and Monte Carlo simulation.",
    period: "Nov 2024 – Jan 2025",
    category: "Quant",
    problem:
      "Portfolio analytics written in notebooks rarely survives reuse. The calculations are sound but untested, uncached, and impossible to drive from anything but the notebook itself.",
    approach: [
      "Architected a modular Python engine with multi-asset ingestion across equities, indices, forex, and crypto via yfinance, with joblib-backed caching.",
      "Implemented risk and performance metrics including Sharpe ratio, VaR and CVaR at 95 percent, maximum drawdown, and Omega ratio.",
      "Developed a Monte Carlo framework using a multivariate normal with covariance fallback to model portfolio path distributions.",
      "Structured the codebase into separated source, simulation, calculation, and visualisation layers with pytest coverage across metrics and data pipelines.",
      "Designed a Tkinter GUI for interactive fetching, simulation, and risk visualisation.",
    ],
    stack: ["Python", "NumPy", "Monte Carlo", "pytest", "Tkinter"],
    featured: true,
  },
  {
    slug: "cpp-limit-order-book",
    title: "C++ Limit Order Book with Latency Instrumentation",
    thesis:
      "A C++17 matching engine instrumented for tail latency and slippage.",
    period: "Sep 2026 – Present",
    category: "Quant",
    problem:
      "Order book simulators typically model matching logic but ignore the timing behaviour that determines real execution quality. Without instrumentation, latency and order expiration stay invisible until they cost money.",
    approach: [
      "Developed a C++17 limit order book simulator with price-time matching, order expiration and configurable execution delays.",
      "Instrumented the execution path to record per-order timing across the matching lifecycle.",
      "Enabled latency-aware strategy evaluation by instrumenting P99 and P99.9 execution latency, slippage and cancellations, exported as structured CSV logs.",
    ],
    outcome:
      "Produces a post-trade dataset that makes tail latency and slippage directly measurable rather than inferred.",
    stack: ["C++17", "CMake", "Market Microstructure", "Latency Analysis"],
  },
  {
    slug: "federated-whisper-aggregation",
    title: "Federated Whisper Aggregation Pipeline",
    thesis:
      "Fine-tuning a production speech model across decentralised datasets without moving any data.",
    period: "Aug 2025 – Dec 2025",
    category: "ML",
    contributors: "With Vincenzo and Manfred",
    problem:
      "Speech datasets are often too sensitive to centralise, which rules out conventional fine-tuning. Federated training removes the data-sharing requirement but introduces the question of which aggregation strategy actually preserves model quality.",
    approach: [
      "Engineered a federated pipeline fine-tuning whisper-large-v3-turbo across decentralised speech datasets using Flower on a Linux VM.",
      "Implemented weighted checkpoint averaging across more than ten aggregation strategies, with automated orchestration across configurations.",
      "Evaluated on HuggingFace datasets, logging WER and BLEU per strategy.",
      "Validated exported state dicts directly against Whisper's native inference backend.",
    ],
    outcome:
      "A reproducible aggregation and evaluation stack that compares strategies under zero data sharing.",
    stack: ["Python", "Flower", "PyTorch", "HuggingFace", "Whisper"],
  },
  {
    slug: "moe-compression",
    title: "MoE Compression of LLM Weights",
    thesis:
      "Post-training compression of Mixture-of-Experts checkpoints, benchmarked for semantic drift as well as size.",
    period: "Apr 2025 – Jun 2025",
    category: "ML",
    problem:
      "Compression results are usually reported as a size reduction. That number says nothing about whether the compressed model still produces equivalent outputs, which is the property that actually matters at inference time.",
    approach: [
      "Applied dynamic quantization across linear layers, reducing on-disk size from roughly 90MB to 52MB while preserving parameter count.",
      "Injected low-rank approximated linear layers using the top 32 singular values, storing compressed weights separately for inference.",
      "Built an evaluation suite running fixed-prompt inference across original and compressed models, logging latency, logit cosine similarity, parameter count, and disk size.",
      "Tracked semantic degradation through output cosine similarity while validating inference correctness.",
    ],
    outcome:
      "Roughly 42 percent on-disk reduction at a measured output cosine similarity of about 0.71 against the original model.",
    stack: ["PyTorch", "Quantization", "SVD", "Model Compression"],
  },
];

export const featuredProjects = projects.filter((project) => project.featured);

export const otherProjects = projects.filter((project) => !project.featured);

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
