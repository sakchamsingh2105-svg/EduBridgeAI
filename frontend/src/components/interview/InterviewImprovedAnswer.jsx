import { useEffect, useState } from "react";

export default function InterviewImprovedAnswer({
  improvedAnswer,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      setCopied(false);
    };
  }, []);

  if (!improvedAnswer) return null;

  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText(improvedAnswer);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy improved answer:", error);
    }
  }

  return (
    <section className="mt-10">
      {/* Section Header */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:border-indigo-900/40 dark:bg-indigo-950/30 dark:text-indigo-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
            AI Coaching
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            ✍️ AI Improved Answer
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
            A stronger version of your response that preserves your
            authentic voice while improving structure, clarity, and impact.
          </p>
        </div>

        <button
          type="button"
          onClick={copyAnswer}
          className={`
            group
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-xl
            px-5
            py-3
            text-sm
            font-bold
            shadow-sm
            transition-all
            duration-200
            hover:-translate-y-0.5
            ${
              copied
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-emerald-100/50 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-400"
                : "border border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-900 dark:hover:bg-blue-950/30 dark:hover:text-blue-400"
            }
          `}
        >
          <span className="text-base">
            {copied ? "✓" : "📋"}
          </span>

          <span>
            {copied ? "Answer Copied" : "Copy Answer"}
          </span>
        </button>
      </div>

      {/* Main Answer Card */}
      <div className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/20">
        {/* Decorative glow */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl transition-opacity duration-500 group-hover:bg-blue-500/15" />

        <div className="relative">
          {/* Card Header */}
          <div className="border-b border-slate-200 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-6 text-white sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl shadow-lg backdrop-blur-md">
                  🤖
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-100">
                    Personalized coaching
                  </p>

                  <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">
                    Suggested Version
                  </h3>
                </div>
              </div>

              <div className="hidden rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-md sm:block">
                AI Generated
              </div>
            </div>
          </div>

          {/* Answer */}
          <div className="p-6 sm:p-8">
            <div className="relative overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60">
              {/* Quote accent */}
              <div className="absolute bottom-0 left-0 top-0 w-1.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-violet-500" />

              <div className="px-6 py-7 sm:px-8 sm:py-8">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-sm dark:bg-blue-950/50">
                    ✨
                  </div>

                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Refined response
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-base leading-8 text-slate-700 dark:text-slate-300 sm:text-lg sm:leading-9">
                  {improvedAnswer}
                </p>
              </div>
            </div>

            {/* Coaching note */}
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm dark:bg-blue-950/50">
                💡
              </div>

              <div>
                <p className="text-sm font-bold text-blue-900 dark:text-blue-300">
                  Don't memorize this answer
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-700 dark:text-blue-400">
                  Use the structure and ideas as guidance. Your actual
                  interview answer should still sound like you.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/30 sm:px-8">
            <div className="flex flex-col gap-2 text-xs text-slate-400 dark:text-slate-500 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Generated from your original interview response
              </span>

              <span className="font-semibold">
                EduBridgeAI Interview Coach
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}