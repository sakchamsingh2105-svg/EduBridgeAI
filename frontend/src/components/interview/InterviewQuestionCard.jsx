import { useMemo } from "react";

export default function InterviewQuestionCard({
  question,
  currentQuestion = 1,
  totalQuestions = 1,
}) {
  const safeTotal = Math.max(1, Number(totalQuestions) || 1);
  const safeCurrent = Math.min(
    Math.max(1, Number(currentQuestion) || 1),
    safeTotal
  );

  const progress = useMemo(
    () => Math.round((safeCurrent / safeTotal) * 100),
    [safeCurrent, safeTotal]
  );

  return (
    <section className="mt-10">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
            Live interview session
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Interview Question
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Take a moment to think, then answer naturally and confidently.
          </p>
        </div>

        {/* Question Counter */}

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 px-6 py-4 text-white shadow-lg shadow-blue-600/20">
          <div className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-white/10 blur-2xl" />

          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
              Question
            </p>

            <p className="mt-1 text-2xl font-extrabold">
              {safeCurrent}
              <span className="mx-1 text-blue-200">/</span>
              {safeTotal}
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================
          PROGRESS
      ===================================================== */}

      <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm">📈</span>

            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Interview progress
            </span>
          </div>

          <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
            {progress}%
          </span>
        </div>

        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-600 transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-400">
          <span>Started</span>
          <span>
            {safeCurrent} of {safeTotal}
          </span>
          <span>Complete</span>
        </div>
      </div>

      {/* =====================================================
          QUESTION CARD
      ===================================================== */}

      <div className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/40 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-900/10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
        {/* Ambient Background */}

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl transition-transform duration-700 group-hover:scale-110" />

          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-violet-500/5 blur-3xl" />

          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />
        </div>

        <div className="relative p-7 sm:p-9 lg:p-10">
          {/* AI Interviewer Badge */}

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex w-fit items-center gap-3 rounded-full border border-blue-100 bg-blue-50 px-4 py-2.5 dark:border-blue-900/40 dark:bg-blue-950/30">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm text-white shadow-md">
                🤖
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  AI Interviewer
                </p>

                <p className="text-[11px] text-blue-500/80 dark:text-blue-400/70">
                  Your response is being evaluated
                </p>
              </div>
            </div>

            <div className="hidden items-center gap-2 text-xs font-semibold text-slate-400 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Ready for your answer
            </div>
          </div>

          {/* Question */}

          <div className="mt-8 max-w-5xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              Your question
            </p>

            <h3 className="text-2xl font-extrabold leading-relaxed tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-[2.15rem]">
              {question || "Tell me about yourself."}
            </h3>
          </div>

          {/* =================================================
              GUIDANCE CARDS
          ================================================= */}

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <GuidanceCard
              icon="💡"
              title="Be specific"
              description="Use a real experience, explain what you did, and show the result."
            />

            <GuidanceCard
              icon="⏱️"
              title="Ideal length"
              description="Aim for roughly 60–90 seconds when answering aloud."
            />

            <GuidanceCard
              icon="🎯"
              title="What AI looks for"
              description="Authenticity, clarity, confidence, reflection, and meaningful impact."
            />
          </div>

          {/* Bottom Reminder */}

          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm shadow-sm dark:bg-slate-900">
                ✨
              </div>

              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                There is no perfect answer.{" "}
                <span className="font-bold text-slate-900 dark:text-white">
                  Be yourself.
                </span>
              </p>
            </div>

            <span className="text-xs font-semibold text-slate-400">
              EduBridgeAI Coaching
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   GUIDANCE CARD
============================================================ */

function GuidanceCard({
  icon,
  title,
  description,
}) {
  return (
    <div className="group/card rounded-2xl border border-slate-200 bg-slate-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-blue-900/50 dark:hover:bg-blue-950/20">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm transition-transform duration-300 group-hover/card:scale-105 dark:bg-slate-900">
          {icon}
        </div>

        <div className="min-w-0">
          <h4 className="font-bold text-slate-900 dark:text-white">
            {title}
          </h4>

          <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}