import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata = {
  title: 'SBQ Reliability Activity',
  description: 'Practise reliability questions for SBQ with AI grading feedback',
  alternates: { canonical: '/activities/sbq-reliability' },
};

export default function SBQReliabilityActivity() {
  return (
    <main className="min-h-screen bg-[#07090e] text-slate-100 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black text-indigo-500 tracking-wider">
            SBQ Reliability
          </h1>
          <Link
            href="/dashboard"
            className="text-slate-500 hover:text-indigo-400 transition"
          >
            ← Back
          </Link>
        </div>

        <p className="text-slate-400 mb-8">
          Practise evaluating source trustworthiness using provenance and cross-referencing.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-2">Provenance Analysis</h3>
            <p className="text-slate-400">WHO, WHEN, WHAT TYPE, WHY, FOR WHOM</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-2">Cross-Referencing</h3>
            <p className="text-slate-400">Compare against other sources for corroboration</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-amber-400 uppercase tracking-widest mb-2">Typicality</h3>
            <p className="text-slate-400">Assess how typical the source is of its kind</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-2">LORMS Band</h3>
            <p className="text-slate-400">L5/7: Evaluates reliability with justified judgement</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-2">Key Question</h3>
            <p className="text-slate-400">How reliable is this source for this purpose?</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-bold text-violet-400 uppercase tracking-widest mb-2">PEEL Structure</h3>
            <p className="text-slate-400">Point → Evidence → Explain → Link for reliability evaluation</p>
          </div>
        </div>

        <div className="bg-indigo-950/30 border border-indigo-900/30 rounded-xl p-6 mb-6">
          <p className="text-sm text-indigo-300 font-bold">Goal</p>
          <p className="text-slate-300 mt-1">
            Evaluate source reliability using provenance analysis and cross-referencing.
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
            href="/tips/sbq-reliability"
            className="flex-1 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 font-black py-2 px-4 rounded-lg text-sm transition"
          >
            View Full Guide
          </Link>
        </div>
      </div>
    </main>
  );
}