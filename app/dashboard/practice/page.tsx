'use client';

import { useState, useEffect } from 'react';
import OllieMascot from '@/app/components/OllieMascot';
import { getOllieFeedback } from '@/lib/ollie-dialogue';
import { useRouter } from 'next/navigation';
import LoadingSpinner from '@/app/components/LoadingSpinner';

export default function PracticePage() {
  // Audio for correct answer (created on client only)
  const correctSound = typeof window !== 'undefined' ? new Audio('/sounds/correct.mp3') : null;
  const router = useRouter();

  // State for Ollie mascot
  const [ollieState, setOllieState] = useState<'neutral' | 'celebrating' | 'disappointed' | 'angry'>('neutral');
  const [ollieRoast, setOllieRoast] = useState<string>('');

  // State for answer input and progression
  const [userAnswer, setUserAnswer] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answerResult, setAnswerResult] = useState<{passed: boolean; score: number | null; feedback: string} | null>(null);

  // Simulate grading API response - in real app, this comes from /api/grade
  const [gradingResult, setGradingResult] = useState<{
    score: number | null;
    errorType: string | null;
    feedback: string;
    scoreLevel: string;
    scoreLabel: string;
  } | null>(null);

  // Initialize with a sample grading result after a delay (simulating API call)
  useEffect(() => {
    const timer = setTimeout(() => {
      // Simulate grading a good essay with L3/L4 level
      const sampleScore = 7; // out of 10
      const sampleErrorType: string | null = null; // No errors

      setGradingResult({
        score: sampleScore,
        errorType: sampleErrorType,
        feedback: 'Good effort with clear reasoning. Add one more elaboration sentence to strengthen your L3 response.',
        scoreLevel: 'L3',
        scoreLabel: 'Good',
      });

      // Update Ollie's state based on the grading result
      const ollieFeedback = getOllieFeedback(sampleScore, sampleErrorType, 10);
      setOllieState(ollieFeedback.state);
      setOllieRoast(ollieFeedback.roast);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Function to simulate re-grading with different results
  const regrade = (score: number, errorType: string | null) => {
    setGradingResult({
      score,
      errorType,
      feedback: getOllieFeedback(score, errorType, 10).roast,
      scoreLevel: score >= 7 ? 'L4' : score >= 5 ? 'L3' : 'L2',
      scoreLabel: score >= 7 ? 'Excellent' : score >= 5 ? 'Good' : 'Limited',
    });
    const ollieFeedback = getOllieFeedback(score, errorType, 10);
    setOllieState(ollieFeedback.state);
    setOllieRoast(ollieFeedback.roast);
  };

  // Handle answer submission with AI evaluation
  const handleAnswerSubmit = async (answer: string) => {
    try {
      const res = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: 'ss',
          topic: 'Sample Topic',
          sbcsAnswer: answer,
          questionType: 'inference',
          userId: 'test-user',
        }),
      });
      const data = await res.json();

      const passed = (data.score ?? 0) >= 5;
      setAnswerResult({
        passed,
        score: data.score,
        feedback: data.feedback || 'No feedback received',
      });

      if (passed) {
        if (correctSound) {
          correctSound.currentTime = 0;
          correctSound.play().catch(() => {
            /* autoplay blocked */
          });
        }
      }

      const ollieFeedback = getOllieFeedback(data.score ?? 0, data.errorType, 10);
      setOllieState(ollieFeedback.state);
      setOllieRoast(ollieFeedback.roast);
    } catch (err) {
      console.error('Grading failed:', err);
      setAnswerResult({
        passed: false,
        score: null,
        feedback: 'Grading service unavailable',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="border-b border-slate-900 px-4 py-3 sm:px-6 py-4 flex items-center justify-between bg-slate-950/60 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-black text-indigo-500 tracking-wider">PRACTICE</h1>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Essay Grading</span>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-[11px] text-slate-500 hover:text-slate-300 transition font-bold px-2 py-1.5 rounded-lg hover:bg-slate-900"
          >
            ← Back
          </button>
        </div>

        {/* Ollie Mascot Section */}
        <div className="mt-6 p-4 bg-slate-950/80 border border-slate-900/30 rounded-2xl text-center">
          <h3 className="text-[10px] font-black tracking-widest text-slate-400 uppercase mb-3">Ollie the Otter</h3>
          
          {/* Ollie Mascot - shows state based on grading result */}
          <OllieMascot
            state={ollieState}
            altText={gradingResult ? `Score: ${gradingResult.score}/10 - ${gradingResult.scoreLabel}` : 'Waiting for grading...'}
            onClick={() => setOllieState('neutral')}
          />
          
          {/* Ollie's roast/text bubble */}
          {gradingResult && (
            <div className="mt-4 max-w-xs mx-auto text-center">
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Ollie says:</p>
              <p className={`text-sm font-medium ${ollieState === 'celebrating' ? 'text-emerald-400' : ollieState === 'disappointed' ? 'text-rose-400' : ollieState === 'angry' ? 'text-amber-400' : 'text-slate-400'}`}>
                {ollieRoast}
              </p>
            </div>
          )}
        </div>

        {/* Activity Area */}
        <div className="mt-8">
          {answerResult ? (
            <div className="mb-6 p-4 bg-slate-950/80 border border-indigo-500/30 rounded-xl text-center">
              <h3 className="text-[10px] font-black tracking-widest text-indigo-400 uppercase mb-2">Your Answer</h3>
              <p className={`text-sm font-medium ${answerResult.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                {answerResult.passed
                  ? 'Correct! Well done.'
                  : `Needs improvement: ${answerResult.feedback}`}
              </p>
              <button
                onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                className="mt-3 py-2 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white transition"
              >
                Next Question →
              </button>
            </div>
          ) : (
            <div className="mb-6">
              <h3 className="text-[10px] font-black tracking-widest text-indigo-400 uppercase mb-3">Practice Question</h3>
              <p className="text-[11px] text-slate-400 mb-4">
                Write a short answer about the topic below. Focus on making a clear inference.
              </p>
              <p className="text-[10px] font-medium text-indigo-400">Practice question {currentQuestionIndex + 1}</p>
              <textarea
                rows={4}
                className="w-full py-3 px-4 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 font-small focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                placeholder="Your answer here..."
                onChange={(e) => setUserAnswer(e.target.value)}
              />
              <button
                onClick={() => handleAnswerSubmit(userAnswer || '')}
                className="w-full py-3 rounded-xl font-bold transition bg-indigo-600 hover:bg-indigo-500 text-white mt-3"
              >
                Submit Answer
              </button>
            </div>
          )}
        </div>

        {/* Progress indicator */}
        <div className="mt-6 text-center">
          <p className="text-[10px] text-slate-500">Question {currentQuestionIndex + 1} of 5</p>
        </div>

        {/* Re-grade Button */}
        {!gradingResult && (
          <div className="mt-8">
            <button
              onClick={() => {
                // Simulate initial grading with neutral state
                setGradingResult({
                  score: 5,
                  errorType: null,
                  feedback: 'Moderate performance - need more elaboration to strengthen your answer.',
                  scoreLevel: 'L3',
                  scoreLabel: 'Good',
                });
                const ollieFeedback = getOllieFeedback(5, null, 10);
                setOllieState(ollieFeedback.state);
              }}
              className="w-full py-3 rounded-xl font-bold transition bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Grade Practice Essay
            </button>
          </div>
        )}

        {/* Re-grade with different scenarios */}
        {gradingResult && (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={() => regrade(8, null)}
              className="col-span-2 py-2 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white transition"
            >
              ✨ High Score (L4) - No Errors
            </button>
            <button
              onClick={() => regrade(5, 'NO_ELABORATION')}
              className="py-2 rounded-xl font-bold text-sm bg-amber-600 hover:bg-amber-500 text-white transition"
            >
              📝 Moderate (L3) - No Elaboration
            </button>
            <button
              onClick={() => regrade(3, 'REPEATED_POINT')}
              className="py-2 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-500 text-white transition"
            >
              ⚠️ Low (L2) - Repeated Point
            </button>
          </div>
        )}
      </div>
    </div>
  );
}