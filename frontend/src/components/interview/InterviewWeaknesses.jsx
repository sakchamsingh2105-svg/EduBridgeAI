export default function InterviewWeaknesses({ weaknesses = [] }) {
  if (!Array.isArray(weaknesses) || weaknesses.length === 0) {
    return null;
  }

  return (
    <section className="mb-12">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400">
          <span>📈</span>
          Growth opportunities
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-red-600 dark:text-red-400 sm:text-4xl">
          Areas for Improvement
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          These suggestions highlight the areas that could make your future
          interview answers stronger and more effective.
        </p>
      </div>

      {/* =====================================================
          IMPROVEMENT CARDS
      ===================================================== */}

      <div className="grid gap-5 md:grid-cols-2">
        {weaknesses.map((item, index) => (
          <div
            key={`${index}-${item}`}
            className="
              group
              relative
              overflow-hidden
              rounded-[28px]
              border
              border-red-200
              bg-white
              p-7
              shadow-lg
              shadow-red-900/5
              transition-all
              duration-300
              hover:-translate-y-1
              hover:shadow-2xl
              dark:border-red-900/60
              dark:bg-slate-900
            "
          >
            {/* Background Glow */}

            <div
              className="
                pointer-events-none
                absolute
                -right-12
                -top-12
                h-32
                w-32
                rounded-full
                bg-red-100
                opacity-60
                blur-3xl
                transition-transform
                duration-500
                group-hover:scale-125
                dark:bg-red-900/20
              "
            />

            <div className="relative z-10">
              <div className="flex items-start gap-5">
                {/* Icon */}

                <div
                  className="
                    flex
                    h-14
                    w-14
                    flex-shrink-0
                    items-center
                    justify-center
                    rounded-2xl
                    bg-gradient-to-br
                    from-red-500
                    to-rose-600
                    text-2xl
                    text-white
                    shadow-lg
                    shadow-red-500/20
                    transition-transform
                    duration-300
                    group-hover:scale-105
                  "
                >
                  📈
                </div>

                {/* Content */}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                      Improvement {index + 1}
                    </span>

                    <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                  </div>

                  <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {item}
                  </p>
                </div>
              </div>

              {/* Action Hint */}

              <div className="mt-6 flex items-center gap-2 border-t border-red-100 pt-5 dark:border-red-900/40">
                <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                  Focus on this next
                </span>

                <span className="text-red-500 transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}