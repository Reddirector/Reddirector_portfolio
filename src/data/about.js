// Aditya Kumar Singh — Grounded Origin, Ideologies & Technical Profile

export const NAME = 'Aditya Kumar Singh'
export const ROLE = 'AI and ML Engineer · Independent Builder'
export const HEADLINE = 'Systems first, then the models.'

export const STORY = {
  lead: 'An aspiring software engineer building AI-enabled systems and backend infrastructure—focused on making intelligent software autonomous, fault-tolerant, and grounded in measurable behavior.',
  body: 'Pursuing a B.Tech in Computer Science & Engineering at KCC Institute of Technology & Management (AKTU, expected 2029). Rather than stopping at wrapper APIs, I focus on the engineering beneath intelligent software: state machines, persistent crash recovery, local model execution, and honest verification.',
  pillars: [
    {
      code: '01',
      title: 'AI & ML Systems',
      desc: 'PyTorch, neural networks, computer vision, sparse autoencoders, RAG pipelines, qLoRA/TinyLoRA, and tool-calling agents.',
    },
    {
      code: '02',
      title: 'Backend Infrastructure',
      desc: 'Python 3.12, fault-tolerant workflow orchestration, SQLite WAL persistence, retry policies, and failure recovery.',
    },
    {
      code: '03',
      title: 'Local AI Execution',
      desc: 'Running open-weight models locally with Ollama and Qwen while respecting real memory and compute budgets.',
    },
  ],
  stats: [
    { value: 'v1.2.1', label: 'Orchestration Engine (PyPI)' },
    { value: '340', label: 'Engine tests (92.15% Linux CI cov)' },
    { value: '122/122', label: 'ValtSky v2.2 test suites' },
  ],
}

export const IDEOLOGIES = [
  {
    code: '01',
    title: 'Practical Engineering Over Hype',
    desc: 'Working execution, clean state transitions, and real tests matter more than surface polish or buzzwords.',
  },
  {
    code: '02',
    title: 'Reliability Under Failure',
    desc: 'Anyone can run the happy path. Real systems engineering starts at retries, timeouts, crash recovery, and persistent state.',
  },
  {
    code: '03',
    title: 'Evidence Over Claims',
    desc: 'Never claim unlimited capacity, security, or accuracy without reproducible measurements and explicit known limits.',
  },
  {
    code: '04',
    title: 'Understand Why Before Shipping',
    desc: 'Incremental execution, pattern-first problem solving, and full ownership of every line—whether written manually or with AI.',
  },
]

export const ALL_PRINCIPLES = [
  ...IDEOLOGIES,
  {
    code: '05',
    title: 'Technical Independence',
    desc: 'Prefer understanding local runtimes, open-source tooling, and OS-level execution rather than black-box dependencies.',
  },
  {
    code: '06',
    title: 'Resource-Conscious Design',
    desc: 'Engineer around real memory and compute constraints instead of assuming infinite cloud infrastructure.',
  },
  {
    code: '07',
    title: 'Sequential Structured Execution',
    desc: 'Tackle one milestone at a time—test, inspect output, diagnose, and iterate with measurable progress.',
  },
  {
    code: '08',
    title: 'Global Engineering Perspective',
    desc: 'Actively preparing for international research & engineering exposure across Japan, Taiwan, Switzerland, Austria, and Europe.',
  },
]

export const STACK_GROUPS = [
  {
    title: 'Languages & Tooling',
    items: ['Python 3.12', 'C++ (DSA)', 'SQL (SQLite WAL)', 'JavaScript / React', 'uv 0.11.32', 'Ruff & mypy', 'pytest 9.1.1', 'Git / VS Code / Windows'],
  },
  {
    title: 'Backend & Systems',
    items: ['Workflow Orchestration', 'DAG Execution & State Machines', 'Retry Policies & Backoff', 'Crash Recovery & Persistence', '64 KB POSIX Streaming', 'API Testing (curl / Postman)'],
  },
  {
    title: 'AI, ML & Local Models',
    items: ['PyTorch & Neural Networks', 'Computer Vision', 'Sparse Autoencoders (SAEs)', 'RAG & Tool-Calling Agents', 'qLoRA & TinyLoRA', 'Ollama & Qwen'],
  },
]

export const MILESTONES = [
  {
    title: 'Orchestration Engine v1.2.1 (PyPI) & Stage 8 timeout hardening (main)',
    detail: 'Zero runtime dependencies, 340 passing Linux CI tests (92.15% coverage), 159 exports, process-tree timeout kills (H6), supervisor halt safety (H8), DLQ/lease/circuit-breaker leak fixes, and SQLite-backed Sagas (single-node by default; multi-node modules are experimental).',
    tag: 'Shipped',
  },
  {
    title: 'ValtSky Multiplatform v2.2',
    detail: '122 / 122 automated tests, 100 / 100 hostile security audit score, < 32 MB RAM on 2.2 GB continuous streams.',
    tag: 'Shipped',
  },
  {
    title: 'Towards Monosemanticity Reproduction',
    detail: 'Independent gelu-1l sparse autoencoder reproduction: 0.897562 cosine similarity, 0.10% dead features, causal Feature 3513.',
    tag: 'Verified',
  },
  {
    title: 'Hack India Semi-Finalist · College Robo Sumo 2nd Place',
    detail: 'Competitive software and hardware-robotics engineering events alongside Buildathon participation.',
    tag: 'Competitions',
  },
  {
    title: 'CS50 AI · Vizuara LLMs from Scratch · Anthropic Courses',
    detail: 'Harvard CS50 Intro to AI with Python, Vizuara LLM internals, Claude 101, AI Fluency, and Vertex AI.',
    tag: 'Coursework',
  },
]

export const EDUCATION_HISTORY = [
  {
    period: '2025 – 2029 (Expected)',
    title: 'B.Tech in Computer Science and Engineering',
    org: 'KCC Institute of Technology & Management · Dr. A.P.J. Abdul Kalam Technical University (AKTU), India',
    detail: 'Undergraduate Computer Science student focusing independent effort on AI/ML systems, backend infrastructure, and fault-tolerant engineering.',
  },
  {
    period: '2025 · CBSE Class XII',
    title: 'Senior Secondary',
    org: 'PM SHRI Kendriya Vidyalaya No. 1, A.F.S. Hindan',
    detail: 'Completed Senior Secondary education with Computer Science, Physics, Chemistry, Mathematics, and English.',
  },
  {
    period: '2023 · CBSE Class X',
    title: 'Secondary',
    org: 'PM SHRI Kendriya Vidyalaya No. 1, A.F.S. Hindan',
    detail: 'Completed Secondary education under the CBSE curriculum.',
  },
]
