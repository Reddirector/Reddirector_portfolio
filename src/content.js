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
      detail: '0/5,400 RegenBench G8 duplicates · 627 µs latency · 44,730 writes/s WAL.',
      link: 'https://github.com/Reddirector/Orchestration_Engine',
      pypi: 'https://pypi.org/project/orchestration-engine/',
      docs: 'https://reddirector.github.io/Orchestration_Engine/',
      release: 'https://github.com/Reddirector/Orchestration_Engine/releases/tag/v1.0.0',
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
      name: 'ValtSky Multiplatform',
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
    { value: 301, suffix: '/301', label: 'orchestration tests passing (92.35% cov)' },
    { value: 627, suffix: ' µs', label: 'coordinator scheduling latency per task' },
    { value: 44730, suffix: '/s', label: 'SQLite WAL event write throughput' },
    { value: 7.86, suffix: 'x', label: 'concurrency speedup (8 workers, 98.2% eff)' },
  ],
  now: [
    {
      name: 'Orchestration Engine v1.0.0+',
      text: 'Persisted task.inputs across resume_run(), deterministic sha256 idempotency keys (0/30 G8 duplicates), and IN_DOUBT Saga halts.',
    },
    {
      name: 'ValtSky Multiplatform v2.1.0',
      text: 'Dual-Lane Split Uploader, background isolate MTProto 2.0 crypto, < 28 MB RAM on 1.8 GB streams, and 53/53 passing suites.',
    },
    {
      name: 'SAE Interpretability Notes',
      text: 'GELU-1L sparse autoencoder run (2,048 → 4,096 features) reporting 0.897562 cosine similarity and 0.10% dead features.',
    },
  ],
}
