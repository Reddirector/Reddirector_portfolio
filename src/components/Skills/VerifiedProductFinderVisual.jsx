import React, { useState } from 'react';

const CANDIDATE_SCENARIOS = [
  {
    id: 'trusted',
    label: 'Highly Trusted (88/100)',
    verdict: 'HIGHLY TRUSTED',
    score: 88,
    fit: 92,
    rankScore: '89.2',
    gate: '0 Hard Rejects · 0 Major Flags',
    breakdown: [
      ['Review Authenticity', '32 / 35'],
      ['Verified & Photo Proof', '18 / 20'],
      ['Seller Credibility', '14 / 15'],
      ['Rating Volume & Shape', '8 / 10'],
      ['Price Sanity (vs Median)', '8 / 10'],
      ['Return & Warranty', '8 / 10'],
    ],
    forensics: 'burst_7d_max_share: 11% · median_dev: -4% · marketplace-fulfilled',
  },
  {
    id: 'caution',
    label: 'Caution (71/100)',
    verdict: 'TRUSTED WITH CAUTION',
    score: 71,
    fit: 84,
    rankScore: '74.9',
    gate: 'FL-1 (<100 reviews, >4.8★) · FL-7 (-31% vs median)',
    breakdown: [
      ['Review Authenticity', '24 / 35'],
      ['Verified & Photo Proof', '13 / 20'],
      ['Seller Credibility', '11 / 15'],
      ['Rating Volume & Shape', '6 / 10'],
      ['Price Sanity (vs Median)', '8 / 10'],
      ['Return & Warranty', '9 / 10'],
    ],
    forensics: 'burst_7d_max_share: 26% · median_dev: -31% (flag >30%) · cross-checked 3 stores',
  },
  {
    id: 'reject',
    label: 'Hard Reject (HR-3 / HR-6)',
    verdict: 'DO NOT BUY',
    score: 22,
    fit: 70,
    rankScore: 'REJECTED',
    gate: 'HR-3 (>50% 7-day burst) · HR-6 (Off-platform UPI/WhatsApp)',
    breakdown: [
      ['Review Authenticity', '4 / 35'],
      ['Verified & Photo Proof', '2 / 20'],
      ['Seller Credibility', '3 / 15'],
      ['Rating Volume & Shape', '4 / 10'],
      ['Price Sanity (vs Median)', '3 / 10'],
      ['Return & Warranty', '6 / 10'],
    ],
    forensics: 'burst_7d_max_share: 68% · SequenceMatcher dup: 0.91 · seller age <90d',
  },
];

export default function VerifiedProductFinderVisual() {
  const [idx, setIdx] = useState(0);
  const current = CANDIDATE_SCENARIOS[idx];

  return (
    <div className="flex flex-col h-full bg-white p-4 sm:p-5 font-mono text-xs text-[#0A0A0A] space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 pb-3">
        <div className="flex items-center gap-2">
          <span className="sumie-live-dot h-2 w-2 rounded-full bg-[#C8102E]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/80">
            6-AGENT VERIFICATION PIPELINE
          </span>
        </div>
        <span className="border border-[#C8102E] px-2 py-0.5 text-[10px] font-bold text-[#C8102E]">
          PYTHON 3 STDLIB · SKILL.md
        </span>
      </div>

      {/* 6-Agent Flow Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[9.5px]">
        {[
          ['01', 'Intake', 'Budget & rules'],
          ['02', 'Discovery', '5–8 candidates'],
          ['03', 'Fan-Out', 'Review·Seller·Price'],
          ['04', 'Score Gate', 'HR-1..7 · FL-1..7'],
          ['05', 'Report', 'Evidence & Rejects'],
        ].map(([num, name, sub]) => (
          <div key={num} className="border border-black/15 bg-[#FAF8F5] p-2">
            <span className="block font-bold text-[#C8102E] tabular-nums">{num} · {name}</span>
            <span className="block mt-0.5 text-[8.5px] text-black/65 truncate">{sub}</span>
          </div>
        ))}
      </div>

      {/* Interactive Trust Score & Gate Simulator */}
      <div className="space-y-3 border border-black/15 bg-[#FAF8F5] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-black/65">
            SIMULATE TRUST &amp; HARD-REJECT GATE:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CANDIDATE_SCENARIOS.map((sc, i) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setIdx(i)}
                className={`border px-2.5 py-1 text-[9.5px] font-bold transition-colors ${
                  idx === i
                    ? 'border-[#C8102E] bg-[#C8102E] text-white'
                    : 'border-black/20 bg-white text-black/75 hover:border-black'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Verdict Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 border border-black/20 bg-white px-3 py-2">
          <div>
            <span className="text-[9px] uppercase text-black/55 block">VERDICT · 0.7×TRUST + 0.3×FIT</span>
            <strong className={`text-sm font-bold ${current.id === 'reject' ? 'text-[#C8102E]' : 'text-[#0A0A0A]'}`}>
              {current.verdict}
            </strong>
          </div>
          <div className="text-right tabular-nums">
            <span className="text-[9px] uppercase text-black/55 block">TRUST / RANK</span>
            <strong className="text-sm font-bold text-[#C8102E]">
              {current.score}/100 · {current.rankScore}
            </strong>
          </div>
        </div>

        {/* 6 Scoring Criteria */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {current.breakdown.map(([label, val]) => (
            <div key={label} className="border border-black/15 bg-white px-2.5 py-1.5">
              <span className="block text-[8.5px] text-black/60 truncate">{label}</span>
              <strong className="text-[11px] font-bold text-[#0A0A0A] tabular-nums">{val}</strong>
            </div>
          ))}
        </div>

        <div className="border-t border-black/10 pt-2 text-[9.5px] text-black/75">
          <span className="font-bold text-[#C8102E]">GATE:</span> {current.gate}
          <div className="mt-0.5 text-black/60 tabular-nums">{current.forensics}</div>
        </div>
      </div>
    </div>
  );
}
