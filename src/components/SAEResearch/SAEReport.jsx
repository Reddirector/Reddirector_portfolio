import React, { useState } from 'react';
import GlassCoinsPipeline from './GlassCoinsPipeline';
import { HiddenGemButton } from '../Game/HiddenGem';

const REGIMES = [
  {
    id: 'under',
    l1: 'λ = 1e-4',
    title: 'Under-Regularized (Dense)',
    mse: '0.0114',
    cosine: '0.941',
    active: '1,480 / 4,096',
    dead: '0.0%',
    verdict: 'Reconstructs accurately, but features remain polysemantic and entangled.',
  },
  {
    id: 'sweet',
    l1: 'Epoch 25 Best (Balanced)',
    mse: '0.023320',
    cosine: '0.897562',
    active: '511.16 / 4,096',
    dead: '0.10%',
    verdict: 'Validated checkpoint (diverse_real_sae_extended_best.pt): splits "to" into 3 distinct features and isolates causal Feature 3513.',
  },
  {
    id: 'over',
    l1: 'λ = 5e-3',
    title: 'Over-Regularized (Collapsed)',
    mse: '0.0892',
    cosine: '0.704',
    active: '42 / 4,096',
    dead: '41.8%',
    verdict: 'Severe dictionary collapse; dead neurons spike and reconstruction degrades.',
  },
];

const VALIDATED_FEATURES = [
  {
    id: '3513',
    token: 'according → to',
    neuron: 'Neuron 1643',
    corr: '0.131014',
    role: 'Causal steering target; clamping Feature 3513 produces a graded shift in next-token "to" probability.',
  },
  {
    id: '1997',
    token: 'to (seem / appear)',
    neuron: 'Neuron 548',
    corr: '0.403455',
    role: 'Infinitival "to" following epistemic verbs (seem, appear). Cleanly separated from other "to" usages.',
  },
  {
    id: '1704',
    token: 'to (have / had / need)',
    neuron: 'Neuron 882',
    corr: '0.330959',
    role: 'Obligation/necessity infinitive marker after have, had, and need.',
  },
  {
    id: '2971',
    token: 'To (capitalized)',
    neuron: 'Neuron 2037',
    corr: '0.165620',
    role: 'Sentence-initial or title-cased "To" orthographic/positional feature.',
  },
];

const PAIRWISE_SEPARATION = [
  { pair: '1997 ↔ 1704', corr: '0.074352', overlap: '9% top-100 overlap' },
  { pair: '1997 ↔ 2971', corr: '0.025622', overlap: '1% top-100 overlap' },
  { pair: '1704 ↔ 2971', corr: '0.009173', overlap: '1% top-100 overlap' },
];

export default function SAEReport({ onBackToHome, onNavigateProject }) {
  const [regimeIdx, setRegimeIdx] = useState(1);
  const [selectedFeatureId, setSelectedFeatureId] = useState('3513');

  const regime = REGIMES[regimeIdx];
  const selectedFeature =
    VALIDATED_FEATURES.find((f) => f.id === selectedFeatureId) || VALIDATED_FEATURES[0];

  return (
    <div className="sumie-washi-bg min-h-screen text-[#0A0A0A] pb-24 selection:bg-[#C8102E] selection:text-white">
      {/* Header */}
      <header className="border-b border-black/15 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 md:px-10 pt-14 md:pt-16 pb-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#C8102E]">
              02 · Mechanistic Interpretability · Reproduction Study
            </span>
            <a
              href="https://github.com/Reddirector/Towards_Monosemanticity_Reproduction"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 border border-[#0A0A0A] text-[11px] font-mono uppercase tracking-[0.18em] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-colors"
            >
              GitHub Repository ↗
            </a>
          </div>

          <h1 className="mt-4 text-4xl md:text-6xl font-serif font-bold tracking-tight leading-[1.03]">
            Towards Monosemanticity{' '}
            <span className="relative inline-block">
              Reproduction
              <HiddenGemButton
                gemId="core"
                imgClassName="h-8 w-8 md:h-9 md:w-9"
                className="absolute left-full top-1/2 -translate-y-1/2 ml-3 h-9 w-9"
              />
            </span>
          </h1>
          <p className="mt-4 text-base md:text-lg text-black/70 max-w-3xl leading-relaxed">
            Reproducing Anthropic’s Sparse Autoencoder dictionary learning pipeline on{' '}
            <code className="px-1.5 py-0.5 bg-black/[0.04] border border-black/15 text-sm font-mono">
              gelu-1l
            </code>{' '}
            (<code className="text-sm font-mono">blocks.0.mlp.hook_post</code>, 2,048 → 4,096 features) over{' '}
            <code className="text-sm font-mono">NeelNanda/pile-10k</code> on a single RTX 3050 6GB GPU—verified
            with contextual splitting of <code className="text-sm font-mono">"to"</code> and causal steering on Feature 3513.
          </p>

          {/* Verified Overview Metrics */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Val Reconstruction MSE', value: '0.023320' },
              { label: 'Val Cosine Similarity', value: '0.897562' },
              { label: 'Mean Active Features', value: '511.16 / 4,096' },
              { label: 'Dead Feature Rate', value: '0.10%' },
            ].map((stat) => (
              <div key={stat.label} className="border border-black/15 bg-white p-4">
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-black/45">
                  {stat.label}
                </div>
                <div className="mt-1 text-xl md:text-2xl font-serif font-bold text-[#0A0A0A]">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 md:px-10 pt-12 space-y-16">
        {/* Section 1: Interactive Glass Coins Pipeline */}
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#C8102E]">
                01 / Interactive Architecture &amp; Dependency Flow
              </span>
              <h2 className="mt-1 text-2xl md:text-3xl font-serif font-bold">
                Stage-by-Stage Reproduction Pipeline
              </h2>
            </div>
            <span className="text-xs font-mono text-black/50">
              Hover any coin to rotate, pause &amp; inspect dependencies
            </span>
          </div>

          <GlassCoinsPipeline />
        </section>

        {/* Section 1B: Key Experimental Findings Summary */}
        <section className="border-[1.5px] border-[#0A0A0A] bg-white p-6 md:p-8">
          <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#C8102E]">
            01B / Core Experimental Findings
          </span>
          <h2 className="mt-1 text-2xl font-serif font-bold">
            What This Reproduction Established
          </h2>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="border border-black/15 p-5 bg-[#FAF8F5]">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C8102E]">
                Finding 01 · Sparse Dictionary Health
              </div>
              <h3 className="mt-1 text-lg font-serif font-bold text-[#0A0A0A]">
                High Fidelity with 0.10% Dead Features
              </h3>
              <p className="mt-2 text-sm text-black/75 leading-relaxed">
                Extending the <code className="font-mono text-xs">2,048 → 4,096</code> ReLU SAE to Epoch 25 on{' '}
                <code className="font-mono text-xs">32,768</code> tokens achieved{' '}
                <strong>0.023320</strong> validation MSE and <strong>0.897562</strong> cosine similarity with{' '}
                <strong>511.16</strong> mean active features and virtually zero dead dictionary units (<strong>0.10%</strong>).
              </p>
            </div>

            <div className="border border-black/15 p-5 bg-[#FAF8F5]">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C8102E]">
                Finding 02 · Polysemantic Disentanglement
              </div>
              <h3 className="mt-1 text-lg font-serif font-bold text-[#0A0A0A]">
                One Token ("to") → Three Orthogonal Features
              </h3>
              <p className="mt-2 text-sm text-black/75 leading-relaxed">
                Separated <code className="font-mono text-xs">"to"</code> into <strong>#1997</strong> (after{' '}
                <em>seem/appear</em>, r=0.403455), <strong>#1704</strong> (after <em>have/had/need</em>, r=0.330959),
                and <strong>#2971</strong> (capitalized <em>To</em>, r=0.165620) with <strong>1%–9%</strong> top-100 overlap
                and <strong>14/14 core</strong> (<strong>20/22 expanded</strong>) classification accuracy.
              </p>
            </div>

            <div className="border border-black/15 p-5 bg-[#FAF8F5]">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C8102E]">
                Finding 03 · Causal Intervention
              </div>
              <h3 className="mt-1 text-lg font-serif font-bold text-[#0A0A0A]">
                Graded Next-Token Steering via Feature #3513
              </h3>
              <p className="mt-2 text-sm text-black/75 leading-relaxed">
                Clamping <strong>Feature #3513</strong> (<code className="font-mono text-xs">according → to</code>,
                closest raw MLP neuron <strong>#1643</strong>, r=0.131014) during forward passes directly shifted
                the model’s next-token probability for <code className="font-mono text-xs">"to"</code> in a graded sweep.
              </p>
            </div>

            <div className="border border-black/15 p-5 bg-[#FAF8F5]">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C8102E]">
                Finding 04 · End-to-End Verification
              </div>
              <h3 className="mt-1 text-lg font-serif font-bold text-[#0A0A0A]">
                22 / 22 Artifacts SHA-256 Verified (257.44 MB)
              </h3>
              <p className="mt-2 text-sm text-black/75 leading-relaxed">
                Every pipeline stage is machine-checked: <strong>25/25</strong> registry checks (
                <code className="font-mono text-xs">step_25a_feature_registry.json</code>), <strong>25/25</strong>{' '}
                dashboard checks, and <strong>32/32</strong> final report checks.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Validated Features & Contextual Splitting */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 border border-black/15 bg-white p-6 md:p-8">
            <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#C8102E]">
              02 / Dictionary Disentanglement
            </span>
            <h2 className="mt-1 text-2xl font-serif font-bold">
              Validated Monosemantic Features
            </h2>
            <p className="mt-2 text-sm text-black/65">
              Select a feature to inspect its closest raw MLP neuron correlation and mechanistic role.
            </p>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {VALIDATED_FEATURES.map((f) => {
                const active = selectedFeature.id === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFeatureId(f.id)}
                    className={`p-3 border text-left transition-colors ${
                      active
                        ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                        : 'bg-white text-[#0A0A0A] border-black/20 hover:border-[#C8102E]'
                    }`}
                  >
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] opacity-65">
                      Feature
                    </div>
                    <div className="text-lg font-mono font-bold">#{f.id}</div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border border-black/15 bg-black/[0.015] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-base font-serif font-bold text-[#0A0A0A]">
                  Feature #{selectedFeature.id} — {selectedFeature.token}
                </span>
                <span className="px-2 py-0.5 border border-[#C8102E] text-[#C8102E] text-[11px] font-mono">
                  {selectedFeature.neuron} · r = {selectedFeature.corr}
                </span>
              </div>
              <p className="mt-3 text-sm text-black/75 leading-relaxed">
                {selectedFeature.role}
                {selectedFeature.id === '3513' && (
                  <HiddenGemButton gemId="freebuf" imgClassName="h-5 w-5" className="ml-2 inline-flex align-middle" />
                )}
              </p>
            </div>
          </div>

          {/* Pairwise "to" separation */}
          <div className="lg:col-span-5 border border-black/15 bg-white p-6 md:p-8 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#C8102E]">
                03 / Polysemanticity Split ("to")
              </span>
              <h2 className="mt-1 text-2xl font-serif font-bold">
                Orthogonal Context Separation
              </h2>
              <p className="mt-2 text-sm text-black/65">
                Controlled context classification achieved{' '}
                <strong className="text-[#0A0A0A]">14/14</strong> on core prompts and{' '}
                <strong className="text-[#0A0A0A]">20/22</strong> on expanded prompts.
              </p>

              <div className="mt-5 space-y-2.5">
                {PAIRWISE_SEPARATION.map((row) => (
                  <div
                    key={row.pair}
                    className="flex items-center justify-between border border-black/15 px-4 py-3 text-xs font-mono"
                  >
                    <span className="font-bold text-[#0A0A0A]">{row.pair}</span>
                    <span className="text-black/65">r = {row.corr}</span>
                    <span className="text-[#C8102E]">{row.overlap}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-black/10 text-xs font-mono text-black/55">
              Artifact: reports/dashboard/index.html (25/25 checks) · final_reproduction_report.md (32/32 checks)
            </div>
          </div>
        </section>

        {/* Section 3: L1 Sparsity Trade-Off & Run Notes */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 border border-black/15 bg-white p-6 md:p-8">
            <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#C8102E]">
              04 / Sparsity Trade-Off
            </span>
            <h2 className="mt-1 text-2xl font-serif font-bold">
              L1 Penalty vs. Dictionary Health
            </h2>

            <div className="mt-5 flex flex-wrap gap-2">
              {REGIMES.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegimeIdx(idx)}
                  className={`px-3.5 py-2 text-xs font-mono border transition-colors ${
                    regimeIdx === idx
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                      : 'bg-white text-black/70 border-black/20 hover:border-[#C8102E]'
                  }`}
                >
                  {r.l1}
                </button>
              ))}
            </div>

            <div className="mt-5 border border-black/15 p-5">
              <div className="text-lg font-serif font-bold">{regime.title}</div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div>
                  <div className="text-black/45">Val MSE</div>
                  <div className="font-bold mt-0.5">{regime.mse}</div>
                </div>
                <div>
                  <div className="text-black/45">Cosine Sim</div>
                  <div className="font-bold mt-0.5">{regime.cosine}</div>
                </div>
                <div>
                  <div className="text-black/45">Active / 4,096</div>
                  <div className="font-bold mt-0.5">{regime.active}</div>
                </div>
                <div>
                  <div className="text-black/45">Dead Features</div>
                  <div className="font-bold mt-0.5 text-[#C8102E]">{regime.dead}</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-black/75 leading-relaxed">{regime.verdict}</p>
            </div>
          </div>

          <div className="lg:col-span-5 border border-black/15 bg-white p-6 md:p-8">
            <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#C8102E]">
              05 / Scope &amp; Limitations
            </span>
            <h2 className="mt-1 text-2xl font-serif font-bold">Honest Experimental Bounds</h2>
            <ul className="mt-4 space-y-3 text-sm text-black/75 leading-relaxed list-disc pl-5">
              <li>
                Single 1-layer model (<code className="font-mono text-xs">gelu-1l</code>) and{' '}
                <code className="font-mono text-xs">32,768</code> cached tokens from{' '}
                <code className="font-mono text-xs">NeelNanda/pile-10k</code> scoped for a 6GB RTX 3050 VRAM budget.
              </li>
              <li>
                Expansion factor is <code className="font-mono text-xs">2x</code> (2,048 → 4,096), smaller than
                full-scale Anthropic dictionaries, yet sufficient to isolate 3 distinct <code className="font-mono text-xs">"to"</code> contexts and causal Feature 3513.
              </li>
              <li>
                All 22 generated artifacts (257.44 MB) are SHA-256 verified in{' '}
                <code className="font-mono text-xs">step_27a_reproducibility_manifest.json</code>.
              </li>
            </ul>
          </div>
        </section>

        {/* Footer Navigation */}
        <footer className="pt-8 border-t border-black/15 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToHome}
            className="px-5 py-2.5 border border-[#0A0A0A] text-xs font-mono uppercase tracking-[0.18em] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-colors"
          >
            ← Return to Living Archive
          </button>
          <button
            type="button"
            onClick={() => onNavigateProject && onNavigateProject('valtsky-lossless-cloud-vault')}
            className="px-5 py-2.5 bg-[#C8102E] text-white text-xs font-mono uppercase tracking-[0.18em] hover:bg-[#0A0A0A] transition-colors"
          >
            Next Case Study: ValtSky →
          </button>
        </footer>
      </main>
    </div>
  );
}
