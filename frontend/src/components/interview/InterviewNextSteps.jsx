const steps = [
  {
    title: "Review Your AI Feedback",
    description:
      "Read the feedback carefully and identify the biggest improvement areas.",
    icon: "🤖",
  },
  {
    title: "Practice the Improved Answer",
    description:
      "Speak the AI-generated answer aloud instead of silently reading it.",
    icon: "🗣️",
  },
  {
    title: "Record Yourself",
    description:
      "Listen to your confidence, speed, tone, and body language.",
    icon: "🎥",
  },
  {
    title: "Repeat with New Questions",
    description:
      "The fastest improvement comes from multiple interview sessions.",
    icon: "🚀",
  },
];

export default function InterviewNextSteps() {
  return (
    <section className="mt-14">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Improvement roadmap
            </div>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              🚀 Next Steps
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Follow this roadmap to turn your AI feedback into measurable
              interview improvement.
            </p>
          </div>

          <div className="hidden rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:block">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Practice plan
            </p>

            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
              4 steps
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================
          ROADMAP
      ===================================================== */}

      <div className="relative">
        {/* Timeline */}

        <div className="absolute bottom-8 left-[1.65rem] top-8 hidden w-px bg-gradient-to-b from-blue-200 via-indigo-200 to-emerald-200 dark:from-blue-900 dark:via-indigo-900 dark:to-emerald-900 sm:block" />

        <div className="space-y-5">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="group relative flex flex-col gap-4 sm:flex-row sm:items-stretch"
            >
              {/* =================================================
                  STEP INDICATOR
              ================================================= */}

              <div className="relative z-10 flex flex-shrink-0 items-center sm:w-14 sm:justify-center">
                <div
                  className="
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-white/20
                    bg-gradient-to-br
                    from-blue-600
                    via-indigo-600
                    to-violet-700
                    text-2xl
                    text-white
                    shadow-lg
                    shadow-blue-600/20
                    transition-all
                    duration-300
                    group-hover:-translate-y-1
                    group-hover:scale-105
                    group-hover:shadow-xl
                  "
                >
                  {step.icon}
                </div>
              </div>

              {/* =================================================
                  CONTENT CARD
              ================================================= */}

              <div
                className="
                  flex-1
                  rounded-[1.75rem]
                  border
                  border-slate-200
                  bg-white
                  p-6
                  shadow-sm
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:border-blue-200
                  hover:shadow-xl
                  dark:border-slate-800
                  dark:bg-slate-900
                  dark:hover:border-slate-700
                  sm:p-7
                "
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    {/* Step label */}

                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
                        Step {index + 1}
                      </span>

                      {index === 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Start here
                        </span>
                      )}
                    </div>

                    {/* Title */}

                    <h3 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {step.title}
                    </h3>

                    {/* Description */}

                    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {step.description}
                    </p>
                  </div>

                  {/* Progress number */}

                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-slate-50 text-sm font-extrabold text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                </div>

                {/* =================================================
                    STEP PROGRESS
                ================================================= */}

                <div className="mt-6">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-400">
                      Interview improvement journey
                    </span>

                    <span className="text-slate-500 dark:text-slate-400">
                      {index + 1} / {steps.length}
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="
                        h-full
                        rounded-full
                        bg-gradient-to-r
                        from-blue-500
                        via-indigo-500
                        to-emerald-500
                        transition-all
                        duration-500
                      "
                      style={{
                        width: `${((index + 1) / steps.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================
          BOTTOM INSIGHT
      ===================================================== */}

      <div
        className="
          mt-7
          rounded-[1.75rem]
          border
          border-blue-100
          bg-gradient-to-br
          from-blue-50
          via-indigo-50
          to-purple-50
          p-6
          dark:border-slate-800
          dark:from-slate-900
          dark:via-slate-900
          dark:to-slate-800
          sm:p-7
        "
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-xl text-white shadow-lg shadow-blue-600/20">
            💡
          </div>

          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white">
              Consistency beats memorization
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Use each interview session as a feedback loop: practice,
              evaluate, improve, and repeat until your answers feel natural.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}