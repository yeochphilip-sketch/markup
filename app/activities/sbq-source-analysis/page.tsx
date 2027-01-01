import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata = {
  title: 'SBQ Source Analysis Activity',
  description: 'Practise source analysis for SBQ with immediate AI grading feedback',
  alternates: { canonical: '/activities/sbq-source-analysis' },
};

export default function SBQSourceAnalysisActivity() {
  return (
    <main className="min-h-screen bg-[#07090e] text-slate-100 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black text-indigo-500 tracking-wider">
            SBQ Source Analysis
          </h1>
          <Link
            href="/dashboard"
            className="text-slate-500 hover:text-indigo-400 transition"
          >
            ← Back
          </Link>
        </div>

        <p className="text-slate-400 mb-8">
          Practise analysing sources using the 5-question provenance framework.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-2">WHO</h3>
            <p className="text-slate-400">Identify the author/speaker</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-2">WHEN</h3>
            <p className="text-slate-400">Determine when the source was created</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-amber-400 uppercase tracking-widest mb-2">WHAT TYPE</h3>
            <p className="text-slate-400">Classify the source type</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-2">WHY</h3>
            <p className="text-slate-400">Analyze the source's purpose</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-2">FOR WHOM</h3>
            <p className="text-slate-400">Identify the intended audience</p>
          </div>
        </div>

        <div className="bg-indigo-950/30 border border-indigo-900/30 rounded-xl p-6 mb-6">
          <p className="text-sm text-indigo-300 font-bold">Goal</p>
          <p className="text-slate-300 mt-1">
            Write provenance notes for each source before answering SBQ questions.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/dashboard"
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg text-sm transition"
          >
            Return to Dashboard
          </Link>
          <Link
            href="/tips/sbq-source-analysis"
            className="flex-1 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 font-black py-2 px-4 rounded-lg text-sm transition"
          >
            View Full Guide
          </Link>
        </div>
      </div>
    </main>
  );
}