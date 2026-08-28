export default function InterviewFeedback({ feedback }) {
  if (!feedback) return null;

  return (
    <section className="mt-12">
      {/* =====================================================
          SECTION HEADER
      ===================================================== */}

      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400">
            <span className="flex h-2 w-2 animate-pulse rounded-full bg-blue-500" />
            AI analysis
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            🤖 AI Interview Feedback
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Personalized coaching designed to help you turn your next
            interview answer into a stronger one.
          </p>
        </div>

        <div className="hidden rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:block">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Coaching mode
          </p>

          <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-200">
            Personalized
          </p>
        </div>
      </div>

      {/* =====================================================
          MAIN FEEDBACK CARD
      ===================================================== */}

      <div
        className="
          group
          overflow-hidden
          rounded-[2rem]
          border
          border-slate-200
          bg-white
          shadow-xl
          shadow-slate-200/40
          transition-all
          duration-500
          hover:-translate-y-1
          hover:shadow-2xl
          dark:border-slate-800
          dark:bg-slate-900
          dark:shadow-black/20
        "
      >
        {/* =================================================
            PREMIUM HEADER
        ================================================= */}

        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 px-7 py-7 text-white lg:px-9">
          {/* Background glow */}

          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-3xl shadow-lg backdrop-blur-md">
                🤖
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-100">
                  EduBridgeAI Coach
                </p>

                <h3 className="mt-1 text-2xl font-extrabold">
                  Your Interview Review
                </h3>

                <p className="mt-1 text-sm text-blue-100">
                  Honest, constructive, and actionable.
                </p>
              </div>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Analysis complete
            </div>
          </div>
        </div>

        {/* =================================================
            FEEDBACK BODY
        ================================================= */}

        <div className="p-6 lg:p-9">
          <div className="relative overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
            {/* Accent */}

            <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-violet-500" />

            <div className="p-6 lg:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-lg dark:bg-blue-950/40">
                  💬
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Coach commentary
                  </p>

                  <h4 className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">
                    What the AI noticed
                  </h4>
                </div>
              </div>

              <p className="whitespace-pre-wrap text-base leading-8 text-slate-700 dark:text-slate-300 lg:text-[17px]">
                {feedback}
              </p>
            </div>
          </div>

          {/* =================================================
              QUICK COACHING PRINCIPLES
          ================================================= */}

          <div className="mt-8">
            <div className="mb-5">
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Three principles for your next answer
              </h4>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Keep these in mind when you practice your next response.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {/* Speak Naturally */}

              <div
                className="
                  group/card
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  p-5
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:border-blue-200
                  hover:shadow-lg
                  dark:border-slate-800
                  dark:bg-slate-900
                  dark:hover:border-blue-900
                "
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-2xl dark:bg-blue-950/30">
                    💬
                  </div>

                  <span className="text-xs font-bold text-slate-300 transition-colors group-hover/card:text-blue-400">
                    01
                  </span>
                </div>

                <h5 className="mt-5 font-extrabold text-slate-900 dark:text-white">
                  Speak Naturally
                </h5>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Don't sound memorized. Let your personality and genuine
                  experiences come through.
                </p>
              </div>

              {/* Stay Focused */}

              <div
                className="
                  group/card
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  p-5
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:border-emerald-200
                  hover:shadow-lg
                  dark:border-slate-800
                  dark:bg-slate-900
                  dark:hover:border-emerald-900
                "
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-2xl dark:bg-emerald-950/30">
                    🎯
                  </div>

                  <span className="text-xs font-bold text-slate-300 transition-colors group-hover/card:text-emerald-400">
                    02
                  </span>
                </div>

                <h5 className="mt-5 font-extrabold text-slate-900 dark:text-white">
                  Stay Focused
                </h5>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Build a clear story with a beginning, meaningful action,
                  measurable impact, and reflection.
                </p>
              </div>

              {/* Practice Again */}

              <div
                className="
                  group/card
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  p-5
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:border-violet-200
                  hover:shadow-lg
                  dark:border-slate-800
                  dark:bg-slate-900
                  dark:hover:border-violet-900
                "
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-2xl dark:bg-violet-950/30">
                    🚀
                  </div>

                  <span className="text-xs font-bold text-slate-300 transition-colors group-hover/card:text-violet-400">
                    03
                  </span>
                </div>

                <h5 className="mt-5 font-extrabold text-slate-900 dark:text-white">
                  Practice Again
                </h5>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Review the feedback, improve one weakness, and attempt the
                  question again.
                </p>
              </div>
            </div>
          </div>

          {/* =================================================
              COACHING CTA
          ================================================= */}

          <div className="mt-8 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 p-5 dark:border-slate-800 dark:from-blue-950/20 dark:via-indigo-950/20 dark:to-violet-950/20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-blue-600 text-xl text-white shadow-lg shadow-blue-600/20">
                ✨
              </div>

              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  One improvement at a time
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Don't try to fix everything at once. Focus on the most
                  important weakness and practice the answer again.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}