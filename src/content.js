// Portfolio content: concise copy, links, and project summaries.
export const content = {
  name: 'Aditya Kumar Singh',
  handle: 'Red director',
  accent: '#A40000',
  intro:
    'I build task systems and run model experiments. I care about what happens when work fails, whether saved state can be trusted, and what the measurements actually say.',
  philosophy:
    'I start by figuring out how a system behaves, including when it fails. Then I test those paths before I call the work done.',
  links: {
    github: 'https://github.com/Reddirector',
    linkedin: 'https://linkedin.com/in/aditya-kumar-singh-6131b82a4',
    x: 'https://x.com/KumarAditya6430',
  },
  projects: [
    {
      id: '01',
      name: 'Orchestration Engine',
      tag: 'Python 3.12+ · Pure Stdlib · SQLite WAL',
      color: '#A40000',
      ink: 'light',
      short:
        'Zero-dependency workflow & agentic graph engine in Python stdlib—upgraded with durable task.inputs recovery, sha256 idempotency keys, and IN_DOUBT Saga halts.',
      detail: '0/5,400 G8 exact-replay dups · 322.55 µs latency · 23,367 writes/s WAL (Windows 11, 24 logical cores).',
      link: 'https://github.com/Reddirector/Orchestration_Engine',
      pypi: 'https://pypi.org/project/orchestration-engine/',
      docs: 'https://reddirector.github.io/Orchestration_Engine/',
      release: 'https://github.com/Reddirector/Orchestration_Engine/releases/tag/v1.2.1',
      install: 'pip install orchestration-engine',
    },
    {
      id: '02',
      name: 'SAE Reproduction',
      tag: 'Mechanistic Interpretability · GELU-1L',
      color: '#A40000',
      ink: 'light',
      short:
        'Independent sparse autoencoder reproduction (2,048 → 4,096 features) based on Anthropic’s monosemanticity methodology.',
      detail: '0.897562 validation cosine similarity · 0.10% dead features.',
      link: 'https://github.com/Reddirector/Towards_Monosemanticity_Reproduction',
    },
    {
      id: '03',
      name: 'ValtSky',
      tag: 'Flutter & Dart · MTProto 2.0 · O(1) Streaming',
      color: '#A40000',
      ink: 'light',
      short:
        'Zero-loss encrypted cloud vault streaming multi-gigabyte media under 28 MB RAM with dual-lane photo and video queues.',
      detail: '< 28 MB RAM on 1.8 GB payloads · 53/53 test suites · 100/100 security.',
      link: 'https://github.com/Reddirector/ValtSky',
      web: 'https://reddirector.github.io/ValtSky/',
      release: 'https://github.com/Reddirector/ValtSky/releases/tag/v2.1',
      install: 'adb install -r releases/valtsky-v2.1-release.apk',
    },
  ],
  metrics: [
    { value: 340, suffix: '/340', label: 'Linux CI tests passing (92.15% cov)' },
    { value: 322.55, suffix: ' µs', label: 'coordinator latency/task (Win 11, 24 cores)' },
    { value: 23367, suffix: '/s', label: 'SQLite WAL write rate (Win 11, 24 cores)' },
    { value: 7.64, suffix: 'x', label: 'I/O-sleep scaling (8 workers, 95.5% eff, Win 11)' },
  ],
  now: [
    {
      name: 'Orchestration Engine v1.2.1',
      text: 'G8/G8c key-scope docs, Stage 8 timeout characterization & process-tree kills (H6), supervisor halt safety (H8), DLQ/lease/circuit-breaker leak fixes, and 340/340 Linux CI tests.',
    },
    {
      name: 'ValtSky v2.1.0',
      text: 'Dual-Lane Split Uploader, background isolate MTProto 2.0 crypto, < 28 MB RAM on 1.8 GB streams, and 53/53 passing suites.',
    },
    {
      name: 'SAE Interpretability Notes',
      text: 'GELU-1L sparse autoencoder run (2,048 → 4,096 features) reporting 0.897562 cosine similarity and 0.10% dead features.',
    },
  ],
}
