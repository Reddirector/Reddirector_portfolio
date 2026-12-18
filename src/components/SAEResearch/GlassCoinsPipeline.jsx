import React, { useEffect, useRef, useState } from 'react';

export const SAE_PIPELINE_STAGES = [
  {
    id: '01',
    shortLabel: 'Env & Deps',
    badge: 'Python 3.12',
    title: '01 · Reproducible Environment & Dependencies',
    subtitle: 'Locked CUDA 12.8 & PyTorch 2.11 stack on RTX 3050 6GB',
    command: 'uv venv .venv --python 3.12 && uv pip install -r requirements/requirements-lock.txt',
    dependencies: ['Python 3.12.13', 'PyTorch 2.11.0+cu128', 'CUDA 12.8', 'uv', 'requirements-lock.txt'],
    artifact: 'requirements/requirements-lock.txt',
    summary:
      'Pinned the entire runtime and CUDA toolchain in a locked uv environment targeting a single NVIDIA GeForce RTX 3050 6GB Laptop GPU so every activation cache, checkpoint, and evaluation run is deterministically reproducible.',
    metrics: [
      { label: 'Python', value: '3.12.13' },
      { label: 'PyTorch', value: '2.11.0+cu128' },
      { label: 'Hardware', value: 'RTX 3050 6GB' },
    ],
  },
  {
    id: '02',
    shortLabel: 'Token Cache',
    badge: '32,768 tok',
    title: '02 · Diverse Token Dataset Construction',
    subtitle: 'Streaming and chunking NeelNanda/pile-10k into fixed token windows',
    command: 'python -m src.data.build_diverse_token_dataset',
    dependencies: ['datasets', 'NeelNanda/pile-10k', 'TransformerLens tokenizer'],
    artifact: 'data/processed/diverse_token_chunks.pt',
    summary:
      'Tokenized diverse web and prose samples from NeelNanda/pile-10k into 32,768 cached tokens, replacing narrow toy prompts with a heterogeneous corpus that surfaces polysemantic token contexts.',
    metrics: [
      { label: 'Source', value: 'pile-10k' },
      { label: 'Cached Tokens', value: '32,768' },
      { label: 'Format', value: '.pt chunks' },
    ],
  },
  {
    id: '03',
    shortLabel: 'Hook Cache',
    badge: '2,048-dim',
    title: '03 · MLP Post-Activation Extraction',
    subtitle: 'Hooking gelu-1l at blocks.0.mlp.hook_post',
    command: 'python -m src.activations.cache_diverse_activations',
    dependencies: ['transformer-lens', 'gelu-1l', 'blocks.0.mlp.hook_post'],
    artifact: 'data/activations/diverse_mlp_post.pt',
    summary:
      'Captured 2,048-dimensional MLP post-activations from the 1-layer gelu-1l transformer across all 32,768 cached tokens, forming the exact superposition substrate for sparse dictionary learning.',
    metrics: [
      { label: 'Model', value: 'gelu-1l (1L)' },
      { label: 'Hook Point', value: 'mlp.hook_post' },
      { label: 'MLP Width', value: '2,048' },
    ],
  },
  {
    id: '04',
    shortLabel: 'SAE Train',
    badge: '4,096 feat',
    title: '04 · Sparse Autoencoder Training & Extension',
    subtitle: '2x overcomplete dictionary trained to Epoch 25',
    command: 'python -m src.sae.train_diverse_real_sae && python -m src.sae.continue_diverse_real_sae',
    dependencies: ['PyTorch Autograd', 'L1 Sparsity Penalty', '2,048 -> 4,096 Linear'],
    artifact: 'checkpoints/diverse_real_sae_extended_best.pt',
    summary:
      'Trained a 2,048 → 4,096 ReLU Sparse Autoencoder with an L1 sparsity penalty and extended training through Epoch 25, balancing reconstruction fidelity against clean monosemantic feature isolation.',
    metrics: [
      { label: 'Dictionary', value: '2,048 → 4,096' },
      { label: 'Checkpoint', value: 'Epoch 25' },
      { label: 'Expansion', value: '2.0x' },
    ],
  },
  {
    id: '05',
    shortLabel: 'Eval Gate',
    badge: '0.8976 cos',
    title: '05 · Reconstruction & Sparsity Evaluation',
    subtitle: 'Measuring MSE, cosine similarity, L0 density, and dead features',
    command: 'python -m src.eval.evaluate_diverse_sae && python -m src.eval.compare_extended_diverse_sae',
    dependencies: ['evaluate_diverse_sae', 'compare_extended_diverse_sae', 'NumPy / PyTorch'],
    artifact: 'reports/eval/extended_comparison.json',
    summary:
      'Evaluated the Epoch 25 checkpoint on held-out validation chunks: achieving 0.023320 reconstruction MSE and 0.897562 cosine similarity with 511.16 mean active features and only 0.10% dead features.',
    metrics: [
      { label: 'Val MSE', value: '0.023320' },
      { label: 'Cosine Sim', value: '0.897562' },
      { label: 'Dead Features', value: '0.10%' },
    ],
  },
  {
    id: '06',
    shortLabel: 'To-Split',
    badge: '3 features',
    title: '06 · Polysemantic Token Splitting ("to")',
    subtitle: 'Separating one surface token into 3 distinct syntactic contexts',
    command: 'python -m src.analysis.to_context_separation',
    dependencies: ['Feature 1997', 'Feature 1704', 'Feature 2971'],
    artifact: 'reports/analysis/to_separation_metrics.json',
    summary:
      'Proved dictionary disentanglement by splitting the token "to" into 3 orthogonal features: 1997 (after seem/appear, corr 0.403455), 1704 (after have/had/need, corr 0.330959), and 2971 (capitalized "To", corr 0.165620) with 1–9% top-100 overlap and 14/14 core (20/22 expanded) classification accuracy.',
    metrics: [
      { label: 'Pairwise Corr', value: '0.009–0.074' },
      { label: 'Top-100 Overlap', value: '1% – 9%' },
      { label: 'Core Accuracy', value: '14 / 14' },
    ],
  },
  {
    id: '07',
    shortLabel: 'Steering',
    badge: '3513 causal',
    title: '07 · Causal Activation Steering',
    subtitle: 'Clamping Feature 3513 ("according -> to") during forward pass',
    command: 'python -m src.steering.steer_feature_3513',
    dependencies: ['Feature 3513', 'Neuron 1643 (corr 0.131014)', 'TransformerLens Hooks'],
    artifact: 'reports/steering/feature_3513_sweep.json',
    summary:
      'Intervened directly on Feature 3513 (closest MLP neuron 1643, correlation 0.131014), which fires in "according → to" contexts. Sweeping the steering coefficient produced a graded causal shift in the model’s next-token probability for "to".',
    metrics: [
      { label: 'Target Feature', value: '#3513' },
      { label: 'Closest Neuron', value: '#1643' },
      { label: 'Neuron Corr', value: '0.131014' },
    ],
  },
  {
    id: '08',
    shortLabel: 'Manifest',
    badge: '22/22 SHA',
    title: '08 · Registry, Dashboard & Reproducibility Gate',
    subtitle: 'Automated verification across 257.44 MB of artifacts',
    command: 'python -m src.verify.build_reproducibility_manifest',
    dependencies: ['step_25a_feature_registry.json', 'final_reproduction_report.md', 'SHA-256'],
    artifact: 'reports/step_27a_reproducibility_manifest.json',
    summary:
      'Locked all experimental outputs into a machine-verified registry (25/25 checks), static HTML dashboard (25/25 checks), final reproduction report (32/32 checks), and SHA-256 manifest covering 22/22 artifacts (257.44 MB total).',
    metrics: [
      { label: 'Artifacts', value: '22 / 22' },
      { label: 'Bundle Size', value: '257.44 MB' },
      { label: 'Report Checks', value: '32 / 32' },
    ],
  },
];

const COIN_RIM_DEPTHS = [-6, -4, -2, 0, 2, 4];

export default function GlassCoinsPipeline({ compact = false }) {
  const [activeId, setActiveId] = useState(SAE_PIPELINE_STAGES[0].id);
  const [hoveredId, setHoveredId] = useState(null);
  const [isTrackPaused, setIsTrackPaused] = useState(false);
  const [flowOffset, setFlowOffset] = useState(0);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = isTrackPaused;
  }, [isTrackPaused]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!pausedRef.current) {
        setFlowOffset((prev) => (prev + dt * 0.42) % (Math.PI * 20));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const selectedStage =
    SAE_PIPELINE_STAGES.find((s) => s.id === (hoveredId || activeId)) || SAE_PIPELINE_STAGES[0];

  const total = SAE_PIPELINE_STAGES.length;

  return (
    <div className="space-y-6">
      {/* Status bar */}
      <div className="flex items-center justify-end">
        <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C8102E]">
          {isTrackPaused ? '● Paused on Coin' : '● Flowing Wave · Hover any coin'}
        </span>
      </div>

      {/* Wavy Seamless Loop Glass Coins Showcase */}
      <div
        onMouseEnter={() => setIsTrackPaused(true)}
        onMouseLeave={() => {
          setIsTrackPaused(false);
          setHoveredId(null);
        }}
        className={`relative overflow-hidden border-[1.5px] border-black/25 bg-[#F6F3EE] ${
          compact ? 'h-[230px]' : 'h-[300px]'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(rgba(10,10,10,0.08) 1px, transparent 1px), linear-gradient(to right, rgba(10,10,10,0.03) 1px, transparent 1px)',
          backgroundSize: '20px 20px, 80px 80px',
        }}
      >
        {/* Crisp ink + crimson wave guide behind optical glass coins */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 300"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
        >
          <path
            d="M 0 150 Q 150 45 300 150 T 600 150 T 900 150 T 1200 150"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <path
            d="M 0 150 Q 150 255 300 150 T 600 150 T 900 150 T 1200 150"
            fill="none"
            stroke="#C8102E"
            strokeWidth="1.25"
            strokeOpacity="0.55"
          />
        </svg>

        {SAE_PIPELINE_STAGES.map((stage, idx) => {
          const isSelected = selectedStage.id === stage.id;
          const isHovered = hoveredId === stage.id;
          const settled = isHovered || (isTrackPaused && isSelected);

          // In compact card, span 190% so coins never crowd/overlap; on full page, span 112%
          const progress = ((idx / total) + flowOffset * (compact ? 0.028 : 0.038)) % 1;
          const leftPct = compact ? -10 + progress * 190 : -6 + progress * 112;
          const waveAngle = progress * Math.PI * (compact ? 5 : 4);
          const yOffset = Math.sin(waveAngle) * (compact ? 38 : 58);
          const tiltZ = Math.cos(waveAngle) * 12;
          const tiltY = Math.sin(waveAngle * 1.2) * 22;
          const tiltX = Math.cos(waveAngle * 1.2) * 14;

          return (
            <button
              key={stage.id}
              type="button"
              aria-label={`${stage.title}: ${stage.badge}`}
              onMouseEnter={() => {
                setHoveredId(stage.id);
                setActiveId(stage.id);
                setIsTrackPaused(true);
              }}
              onFocus={() => {
                setHoveredId(stage.id);
                setActiveId(stage.id);
                setIsTrackPaused(true);
              }}
              onBlur={() => {
                setHoveredId(null);
                setIsTrackPaused(false);
              }}
              onClick={() => setActiveId(stage.id)}
              style={{
                left: `${leftPct}%`,
                top: '50%',
                transform: `translate(-50%, calc(-50% + ${yOffset}px))`,
                perspective: '900px',
                zIndex: isSelected ? 20 : 10,
              }}
              className={`absolute cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] active:scale-[0.96] ${
                compact ? 'w-[68px] h-[68px] sm:w-[76px] sm:h-[76px]' : 'w-24 h-24 sm:w-[106px] sm:h-[106px]'
              }`}
            >
              <div
                style={{
                  transformStyle: 'preserve-3d',
                  transform: settled
                    ? 'rotateX(6deg) rotateY(0deg) rotateZ(0deg) scale(1.1)'
                    : `rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotateZ(${tiltZ}deg)`,
                  transition: 'transform 300ms cubic-bezier(0.2, 0, 0, 1)',
                }}
                className="relative w-full h-full"
              >
                {/* 3D Extruded Optical Glass Rim Thickness */}
                {COIN_RIM_DEPTHS.map((z) => (
                  <span
                    key={z}
                    aria-hidden="true"
                    style={{
                      transform: `translateZ(${z}px)`,
                      background: isSelected
                        ? 'rgba(200, 16, 46, 0.16)'
                        : 'rgba(255, 255, 255, 0.28)',
                      border: isSelected
                        ? '1px solid rgba(200, 16, 46, 0.65)'
                        : '1px solid rgba(10, 10, 10, 0.3)',
                    }}
                    className="pointer-events-none absolute inset-0 rounded-full"
                  />
                ))}

                {/* Optical Glass Lens Face */}
                <div
                  style={{
                    transform: 'translateZ(6px)',
                    backfaceVisibility: 'hidden',
                    backdropFilter: 'blur(10px) brightness(1.06) contrast(1.08)',
                    WebkitBackdropFilter: 'blur(10px) brightness(1.06) contrast(1.08)',
                    background: isSelected
                      ? 'radial-gradient(circle at 28% 22%, rgba(255,255,255,0.88) 0%, rgba(255,242,244,0.45) 45%, rgba(200,16,46,0.18) 100%)'
                      : 'radial-gradient(circle at 28% 22%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.34) 48%, rgba(10,10,10,0.09) 100%)',
                    boxShadow: isSelected
                      ? 'inset 0 2px 4px rgba(255,255,255,1), inset 0 -4px 8px rgba(200,16,46,0.22), inset 2px 0 5px rgba(200,16,46,0.15), 0 12px 26px rgba(200,16,46,0.25)'
                      : 'inset 0 2px 4px rgba(255,255,255,1), inset 0 -4px 8px rgba(10,10,10,0.16), inset -2px 0 5px rgba(255,255,255,0.7), 0 10px 22px rgba(10,10,10,0.12)',
                  }}
                  className={`absolute inset-0 rounded-full flex flex-col items-center justify-center text-center p-2 border-[1.5px] overflow-hidden ${
                    isSelected ? 'border-[#C8102E]' : 'border-black/50'
                  }`}
                >
                  {/* Diagonal optical dome sheen */}
                  <span
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(130deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.18) 32%, rgba(255,255,255,0) 56%)',
                    }}
                    className="pointer-events-none absolute inset-0 rounded-full"
                  />
                  {/* Inner crystal bevel ring */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-1.5 rounded-full border ${
                      isSelected ? 'border-[#C8102E]/45' : 'border-white/80'
                    }`}
                  />
                  <span
                    className={`relative text-[9px] font-mono tracking-[0.18em] uppercase ${
                      isSelected ? 'text-[#C8102E] font-bold' : 'text-black/60'
                    }`}
                  >
                    {stage.id}
                  </span>
                  <span
                    className={`relative mt-0.5 font-serif font-bold text-[#0A0A0A] leading-tight ${
                      compact ? 'text-[9.5px]' : 'text-[11px]'
                    }`}
                  >
                    {stage.shortLabel}
                  </span>
                  {!compact && (
                    <span
                      className={`relative mt-1 px-1.5 py-0.5 text-[8px] font-mono uppercase tracking-[0.08em] border ${
                        isSelected
                          ? 'bg-[#C8102E] text-white border-[#C8102E]'
                          : 'bg-white/80 text-black/80 border-black/25'
                      }`}
                    >
                      {stage.badge}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Stage & Dependency Inspector Card */}
      {compact ? (
        <div className="border border-black/15 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C8102E]">
              Stage {selectedStage.id} / 08 · {selectedStage.badge}
            </span>
            <span className="text-[10px] font-mono text-black/55">{selectedStage.artifact}</span>
          </div>
          <h4 className="mt-1 text-base font-serif font-bold text-[#0A0A0A]">
            {selectedStage.title}
          </h4>
          <p className="mt-1 text-xs text-black/70 leading-relaxed line-clamp-2">
            {selectedStage.summary}
          </p>
        </div>
      ) : (
        <div className="border-[1.5px] border-[#0A0A0A] bg-white p-6 md:p-7 shadow-[4px_4px_0px_#C8102E] transition-all">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#C8102E]">
                Stage Inspector · Active Coin {selectedStage.id} / 08
              </p>
              <h3 className="mt-1 text-2xl font-serif font-bold text-[#0A0A0A]">
                {selectedStage.title}
              </h3>
              <p className="mt-1 text-sm text-black/65">{selectedStage.subtitle}</p>
            </div>
            <span className="px-2.5 py-1 border border-black/20 bg-black/[0.02] text-[11px] font-mono text-[#0A0A0A]">
              {selectedStage.artifact}
            </span>
          </div>

          <p className="mt-4 text-sm text-black/80 leading-relaxed">{selectedStage.summary}</p>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
            {selectedStage.metrics.map((m) => (
              <div key={m.label} className="border border-black/15 bg-black/[0.015] px-4 py-3">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-black/45">
                  {m.label}
                </div>
                <div className="mt-1 text-base font-mono font-bold text-[#0A0A0A]">{m.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-black/45 mb-2">
                Dependencies &amp; Modules
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedStage.dependencies.map((dep) => (
                  <span
                    key={dep}
                    className="px-2 py-0.5 text-[11px] font-mono border border-black/20 bg-white text-[#0A0A0A]"
                  >
                    {dep}
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-black/45 mb-2">
                Reproducible Command
              </div>
              <code className="block w-full overflow-x-auto bg-[#0A0A0A] text-white px-3 py-2 text-[11px] font-mono">
                $ {selectedStage.command}
              </code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
