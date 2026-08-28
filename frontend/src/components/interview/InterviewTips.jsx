const tips = [
  {
    emoji: "💡",
    title: "Be Authentic",
    description:
      "Interviewers value genuine experiences much more than memorized answers.",
  },
  {
    emoji: "🎯",
    title: "Use Specific Examples",
    description:
      "Support every important claim with a real story or achievement.",
  },
  {
    emoji: "🗣️",
    title: "Speak Clearly",
    description:
      "Organize your answer into beginning, middle, and conclusion.",
  },
  {
    emoji: "⏱️",
    title: "Keep it Concise",
    description:
      "Aim for around 60–90 seconds per answer unless asked otherwise.",
  },
  {
    emoji: "🌱",
    title: "Show Growth",
    description:
      "Explain what you learned from challenges and failures.",
  },
  {
    emoji: "🚀",
    title: "Connect to Your Future",
    description:
      "Relate your experiences to your goals and the university.",
  },
];

export default function InterviewTips() {
  return (
    <section className="mb-12">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400">
          <span>💡</span>
          Expert guidance
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Interview Tips
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          Practical strategies to help you give stronger, more natural, and
          more memorable interview answers.
        </p>
      </div>

      {/* =====================================================
          TIPS GRID
      ===================================================== */}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {tips.map((tip, index) => (
          <div
            key={tip.title}
            className="
              group
              relative
              overflow-hidden
              rounded-[28px]
              border
              border-slate-200
              bg-white
              p-7
              shadow-lg
              shadow-slate-900/5
              transition-all
              duration-300
              hover:-translate-y-1
              hover:shadow-2xl
              dark:border-slate-800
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
                bg-blue-100
                opacity-60
                blur-3xl
                transition-transform
                duration-500
                group-hover:scale-125
                dark:bg-blue-900/20
              "
            />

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
                  bg-slate-50
                  text-4xl
                  shadow-sm
                  transition-transform
                  duration-300
                  group-hover:scale-105
                  dark:bg-slate-800
                "
              >
                {tip.emoji}
              </div>

              {/* Number */}

              <div className="mt-6 flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Tip {index + 1}
                </span>

                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              </div>

              {/* Title */}

              <h3 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {tip.title}
              </h3>

              {/* Description */}

              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {tip.description}
              </p>

              {/* Bottom Accent */}

              <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-5 dark:border-slate-800">
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  Practice this
                </span>

                <span className="text-blue-500 transition-transform duration-300 group-hover:translate-x-1">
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