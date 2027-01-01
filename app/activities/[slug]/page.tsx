import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata = {
  title: 'Practice Activity',
  description: 'MARKUP practice activity - apply what you learned',
  alternates: { canonical: '/activities/[slug]' },
};

export default function ActivitiesPage() {
  const { slug } = useParams();

  return (
    <main className="min-h-screen bg-[#07090e] text-slate-100 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-2xl font-black text-indigo-500 tracking-wider mb-6">
          Practice Activity: {slug || 'General'}
        </h1>

        <p className="text-slate-400 mb-8">
          Apply the concepts from your studies with targeted practice questions.
        </p>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 mb-8">
          <h2 className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-3">
            Activity Content
          </h2>
          <p className="text-slate-400">
            This activity focuses on the skill associated with: {slug || 'your selected topic'}.
          </p>
          <p className="text-slate-400">
            Generate questions, submit answers, and receive AI-powered grading feedback
            based on the LORMS criteria.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/dashboard"
            className="grid-item bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl text-sm transition shadow-lg shadow-indigo-500/20"
          >
            ← Back to Dashboard
          </Link>
          <Link
            href="/tips"
            className="grid-item bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 font-black py-3 px-6 rounded-xl text-sm transition"
          >
            View Tips & Guides
          </Link>
        </div>
      </div>
    </main>
  );
}