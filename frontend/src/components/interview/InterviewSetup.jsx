const interviewTypes = [
  {
    title: "Harvard",
    emoji: "🏛️",
    color: "from-red-600 to-rose-700",
    description:
      "Practice thoughtful questions focused on intellectual curiosity, character, and personal impact.",
  },
  {
    title: "MIT",
    emoji: "🤖",
    color: "from-slate-700 to-slate-950",
    description:
      "Prepare for questions that explore problem-solving, curiosity, technical interests, and initiative.",
  },
  {
    title: "Stanford",
    emoji: "🌲",
    color: "from-red-500 to-orange-600",
    description:
      "Explore questions around creativity, leadership, personal growth, and meaningful experiences.",
  },
  {
    title: "Princeton",
    emoji: "🧡",
    color: "from-orange-500 to-amber-600",
    description:
      "Practice discussing your values, intellectual interests, challenges, and contributions.",
  },
  {
    title: "Yale",
    emoji: "📘",
    color: "from-blue-700 to-indigo-800",
    description:
      "Prepare to discuss your curiosity, community, academic interests, and personal perspective.",
  },
  {
    title: "General College Interview",
    emoji: "🎓",
    color: "from-indigo-600 to-violet-700",
    description:
      "Practice versatile admission questions that can appear across different universities.",
  },
];

export default function InterviewSetup({
  university,
  setUniversity,
}) {
  return (
    <section className="mb-12">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400">
            <span>🎯</span>
            Interview preparation
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Choose Your Interview
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Select the university you want to practice for. Your questions and
            coaching experience will be tailored to your selection.
          </p>
        </div>

        {/* Current Selection */}

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg dark:bg-blue-950/40">
            {getUniversityEmoji(university)}
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Selected
            </p>

            <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
              {university}
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================
          UNIVERSITY GRID
      ===================================================== */}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {interviewTypes.map((item) => {
          const active = university === item.title;

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => setUniversity(item.title)}
              aria-pressed={active}
              className={`
                group
                relative
                overflow-hidden
                rounded-[28px]
                border
                p-6
                text-left
                transition-all
                duration-300
                focus:outline-none
                focus-visible:ring-4
                focus-visible:ring-blue-500/30

                ${
                  active
                    ? "border-blue-500 shadow-2xl shadow-blue-500/20 ring-2 ring-blue-500/20"
                    : "border-slate-200 shadow-lg shadow-slate-200/40 hover:-translate-y-1 hover:border-blue-200 hover:shadow-2xl dark:border-slate-800 dark:shadow-black/20 dark:hover:border-blue-900/50"
                }

                bg-gradient-to-br ${item.color}
              `}
            >
              {/* =================================================
                  AMBIENT GLOW
              ================================================= */}

              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-3xl transition-transform duration-500 group-hover:scale-125" />

              <div className="pointer-events-none absolute -bottom-16 -left-8 h-32 w-32 rounded-full bg-black/10 blur-3xl" />

              {/* =================================================
                  ACTIVE INDICATOR
              ================================================= */}

              {active && (
                <div className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-md">
                  <span className="text-sm text-white">✓</span>
                </div>
              )}

              {/* =================================================
                  CONTENT
              ================================================= */}

              <div className="relative z-10">
                {/* Icon */}

                <div
                  className="
                    flex
                    h-16
                    w-16
                    items-center
                    justify-center
                    rounded-2xl
                    bg-white/15
                    text-4xl
                    shadow-lg
                    backdrop-blur-md
                    transition-transform
                    duration-300
                    group-hover:scale-105
                  "
                >
                  {item.emoji}
                </div>

                {/* Title */}

                <h3 className="mt-7 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  {item.title}
                </h3>

                {/* Description */}

                <p className="mt-3 text-sm leading-6 text-white/80">
                  {item.description}
                </p>

                {/* Bottom Action */}

                <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-white/60">
                    {active ? "Currently selected" : "Start practicing"}
                  </span>

                  <span
                    className={`
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-full
                      bg-white/10
                      text-white
                      backdrop-blur-md
                      transition-all
                      duration-300
                      ${
                        active
                          ? "bg-white/20"
                          : "group-hover:translate-x-1 group-hover:bg-white/20"
                      }
                    `}
                  >
                    {active ? "✓" : "→"}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* =====================================================
          HELPFUL NOTE
      ===================================================== */}

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/50">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white text-sm shadow-sm dark:bg-slate-900">
          💡
        </div>

        <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
          <span className="font-bold text-slate-700 dark:text-slate-200">
            Pro tip:
          </span>{" "}
          Start with the university you are most interested in, then practice
          with the general interview mode to become comfortable with
          unexpected questions.
        </p>
      </div>
    </section>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function getUniversityEmoji(university) {
  const selected = interviewTypes.find(
    (item) => item.title === university
  );

  return selected?.emoji || "🎓";
}