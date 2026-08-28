export default function InterviewStrengths({ strengths = [] }) {
  if (!Array.isArray(strengths) || strengths.length === 0) {
    return null;
  }

  return (
    <section className="mb-12">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8 flex flex-col gap-3">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-green-100 bg-green-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-700 dark:border-green-900/40 dark:bg-green-950/30 dark:text-green-400">
          <span>✓</span>
          What you did well
        </div>

        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Your Strengths
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            These are the areas where your interview response performed
            particularly well.
          </p>
        </div>
      </div>

      {/* =====================================================
          STRENGTH CARDS
      ===================================================== */}

      <div className="grid gap-5 md:grid-cols-2">
        {strengths.map((item, index) => (
          <div
            key={`${index}-${String(item)}`}
            className="
              group
              relative
              overflow-hidden
              rounded-[28px]
              border
              border-green-200
              bg-white
              p-7
              shadow-lg
              shadow-green-900/5
              transition-all
              duration-300
              hover:-translate-y-1
              hover:shadow-2xl
              dark:border-green-900/50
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
                bg-green-100
                opacity-60
                blur-3xl
                transition-transform
                duration-500
                group-hover:scale-125
                dark:bg-green-900/20
              "
            />

            <div className="relative z-10 flex items-start gap-5">
              {/* Number / Icon */}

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
                  from-green-500
                  to-emerald-600
                  text-2xl
                  text-white
                  shadow-lg
                  shadow-green-500/20
                  transition-transform
                  duration-300
                  group-hover:scale-105
                "
              >
                ✓
              </div>

              {/* Content */}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-green-600 dark:text-green-400">
                    Strength {index + 1}
                  </span>

                  <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                </div>

                <p className="mt-3 text-base leading-7 text-slate-700 dark:text-slate-300">
                  {item}
                </p>
              </div>
            </div>

            {/* Bottom Accent */}

            <div className="relative z-10 mt-6 flex items-center gap-2 border-t border-green-100 pt-5 dark:border-green-900/40">
              <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                Keep doing this
              </span>

              <span className="text-green-500 transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}