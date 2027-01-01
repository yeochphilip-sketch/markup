'use client';

import { useState } from 'react';
import Link from 'next/link';

export type NodeState = 'completed' | 'active' | 'locked';

export interface TimelineNode {
  id: string;
  title: string;
  subtitle?: string;
  state: NodeState;
  progress?: { current: number; total: number };
  kind?: 'lesson' | 'quiz' | 'milestone';
  href?: string;
}

export interface TimelineUnit {
  id: string;
  number: number;
  title: string;
  progress: number; // 0-100
  nodes: TimelineNode[];
}

const MOCK_UNITS: TimelineUnit[] = [
  {
    id: 'u1',
    number: 1,
    title: 'Source Analysis Basics',
    progress: 60,
    nodes: [
      { id: 'n1', title: 'Inference', subtitle: 'Identify the source\'s message', state: 'completed', kind: 'lesson', progress: { current: 1, total: 1 }, href: '/tips/sbq-source-analysis' },
      { id: 'n2', title: 'Comparison', subtitle: 'Compare two sources', state: 'completed', kind: 'lesson', progress: { current: 1, total: 1 }, href: '/tips/sbq-comparison' },
      { id: 'n3', title: 'Reliability', subtitle: 'Judge a source\'s trustworthiness', state: 'active', kind: 'lesson', progress: { current: 0, total: 1 }, href: '/tips/sbq-reliability' },
      { id: 'n4', title: 'Checkpoint', subtitle: 'Unit 1 mini-quiz', state: 'locked', kind: 'milestone' },
      { id: 'n5', title: 'Purpose', subtitle: 'Identify the author\'s intent', state: 'locked', kind: 'lesson', href: '/tips/sbq-purpose' },
    ],
  },
  {
    id: 'u2',
    number: 2,
    title: 'Essay Writing',
    progress: 0,
    nodes: [
      { id: 'n6', title: 'PEEL Structure', subtitle: 'Point, Evidence, Explain, Link', state: 'locked', kind: 'lesson', href: '/tips/peel-framework' },
      { id: 'n7', title: 'Elaboration', subtitle: 'Add depth to your points', state: 'locked', kind: 'lesson', href: '/tips/common-mistakes' },
      { id: 'n8', title: 'Conclusion', subtitle: 'Wrap up your argument', state: 'locked', kind: 'lesson', href: '/tips/intro-conclusions' },
      { id: 'n9', title: 'Checkpoint', subtitle: 'Unit 2 mini-quiz', state: 'locked', kind: 'milestone' },
      { id: 'n10', title: 'Full Essay', subtitle: 'Write a complete SEQ answer', state: 'locked', kind: 'lesson', href: '/tips/seq-history-guide' },
    ],
  },
];

// S-curve horizontal offsets (in px) for alternating node positions
const OFFSETS = [0, 60, 100, 60, 0, -60, -100, -60];

function NodeCircle({ node, onOpen }: { node: TimelineNode; onOpen: (n: TimelineNode) => void }) {
  const base = 'relative w-16 h-16 rounded-full flex items-center justify-center font-black text-lg transition-all duration-200 border-b-4 active:translate-y-[2px] active:border-b-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#07090e]';
  let color = '';
  let icon = '';
  if (node.state === 'completed') {
    color = 'bg-amber-500 border-amber-700 text-white shadow-lg shadow-amber-500/30';
    icon = '★';
  } else if (node.state === 'active') {
    color = 'bg-indigo-500 border-indigo-700 text-white shadow-lg shadow-indigo-500/40 animate-pulse';
    icon = '▶';
  } else {
    color = 'bg-slate-800 border-slate-900 text-slate-500';
    icon = '🔒';
  }
  if (node.kind === 'milestone') {
    icon = node.state === 'completed' ? '🏆' : node.state === 'active' ? '🎁' : '📦';
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(node)}
      aria-label={`${node.title} — ${node.state}`}
      className={`${base} ${color} ${node.state === 'locked' ? 'cursor-pointer opacity-60 hover:opacity-80' : 'cursor-pointer hover:scale-105'}`}
    >
      {icon}
      {node.state === 'active' && (
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[10px] font-black px-2.5 py-1 rounded-lg shadow-lg whitespace-nowrap animate-bounce">
          START
        </span>
      )}
    </button>
  );
}

const HISTORY_UNITS: TimelineUnit[] = [
  {
    id: 'h1',
    number: 1,
    title: 'Source Analysis (History)',
    progress: 0,
    nodes: [
      { id: 'h1', title: 'Inference', subtitle: 'Identify the source\'s message', state: 'active', kind: 'lesson', progress: { current: 0, total: 1 }, href: '/tips/sbq-source-analysis' },
      { id: 'h2', title: 'Comparison', subtitle: 'Compare two sources', state: 'locked', kind: 'lesson', href: '/tips/sbq-comparison' },
      { id: 'h3', title: 'Reliability', subtitle: 'Judge a source\'s trustworthiness', state: 'locked', kind: 'lesson', href: '/tips/sbq-reliability' },
      { id: 'h4', title: 'Checkpoint', subtitle: 'Unit 1 mini-quiz', state: 'locked', kind: 'milestone' },
      { id: 'h5', title: 'Purpose', subtitle: 'Identify the author\'s intent', state: 'locked', kind: 'lesson', href: '/tips/sbq-purpose' },
    ],
  },
  {
    id: 'h2u',
    number: 2,
    title: 'Essay Writing (History)',
    progress: 0,
    nodes: [
      { id: 'h6', title: 'PEEL Structure', subtitle: 'Point, Evidence, Explain, Link', state: 'locked', kind: 'lesson', href: '/tips/peel-framework' },
      { id: 'h7', title: 'Elaboration', subtitle: 'Add depth to your points', state: 'locked', kind: 'lesson', href: '/tips/common-mistakes' },
      { id: 'h8', title: 'Conclusion', subtitle: 'Wrap up your argument', state: 'locked', kind: 'lesson', href: '/tips/intro-conclusions' },
      { id: 'h9', title: 'Checkpoint', subtitle: 'Unit 2 mini-quiz', state: 'locked', kind: 'milestone' },
      { id: 'h10', title: 'Full Essay', subtitle: 'Write a complete SEQ answer', state: 'locked', kind: 'lesson', href: '/tips/seq-history-guide' },
    ],
  },
];

export default function ActivityTimeline({ subject = 'social-studies' }: { subject?: 'social-studies' | 'history' }) {
  const [openNode, setOpenNode] = useState<TimelineNode | null>(null);
  const units = subject === 'history' ? HISTORY_UNITS : MOCK_UNITS;

  return (
    <div className="flex flex-col gap-10 py-6">
      {units.map((unit, ui) => (
        <section key={unit.id} className="relative">
          {/* Sticky unit header */}
          <div className="sticky top-0 z-20 bg-[#07090e]/95 backdrop-blur-md border-b border-slate-900/60 py-3 mb-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">
                    Unit {unit.number}
                  </span>
                  <span className="text-sm font-black text-white truncate">{unit.title}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-indigo-500 transition-all duration-700"
                    style={{ width: `${unit.progress}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                className="shrink-0 text-[10px] font-bold text-slate-400 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/50 px-3 py-1.5 rounded-lg transition"
              >
                Guide/Notes
              </button>
            </div>
          </div>

          {/* Winding path of nodes */}
          <div className="relative flex flex-col items-center gap-6">
            {unit.nodes.map((node, ni) => {
              const offset = OFFSETS[(ui * 3 + ni) % OFFSETS.length];
              const isLast = ni === unit.nodes.length - 1;
              return (
                <div key={node.id} className="relative flex flex-col items-center" style={{ transform: `translateX(${offset}px)`, zIndex: openNode?.id === node.id ? 40 : undefined }}>
                  <NodeCircle node={node} onOpen={setOpenNode} />
                  {/* connector line */}
                  {!isLast && (
                    <div className="w-0.5 h-6 bg-slate-800 mt-1" />
                  )}
                  {/* Popover */}
                  {openNode?.id === node.id && (
                    <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 z-50 w-64 bg-slate-950/98 border border-indigo-500/40 rounded-2xl shadow-2xl p-4 animate-fade-in-up">
                      <p className="text-sm font-black text-white mb-1">{node.title}</p>
                      {node.subtitle && (
                        <p className="text-[11px] text-slate-400 mb-2">{node.subtitle}</p>
                      )}
                      {node.progress && (
                        <p className="text-[10px] font-bold text-indigo-400 mb-3">
                          Step {node.progress.current} of {node.progress.total}
                        </p>
                      )}
                      <div className="flex gap-2">
                        {node.state === 'locked' ? (
                          <div className="flex-1 text-center text-[10px] font-bold text-slate-500 py-2 rounded-xl border border-slate-800 bg-slate-900/50">
                            🔒 Locked — complete previous activities to unlock
                          </div>
                        ) : node.state === 'completed' ? (
                          <button
                            type="button"
                            onClick={() => node.href && (window.location.href = '/activities' + node.href.replace('/tips/', ''))}
                            className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 rounded-xl text-xs transition border-b-4 border-amber-800 active:translate-y-[2px] active:border-b-2"
                          >
                            Review
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => node.href && (window.location.href = '/activities' + node.href.replace('/tips/', ''))}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-xs transition border-b-4 border-indigo-800 active:translate-y-[2px] active:border-b-2"
                          >
                            Start
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setOpenNode(null)}
                          className="text-[10px] text-slate-500 hover:text-slate-300 px-2"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
