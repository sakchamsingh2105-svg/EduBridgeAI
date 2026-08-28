const features = [
  {
    icon: "◎",
    emoji: "🎯",
    title: "Real Interview Questions",
    description:
      "Practice questions inspired by Harvard, MIT, Stanford and other top universities.",
  },
  {
    icon: "✦",
    emoji: "🤖",
    title: "Instant AI Evaluation",
    description:
      "Receive detailed scores for confidence, clarity, communication and leadership.",
  },
  {
    icon: "↗",
    emoji: "📈",
    title: "Personalized Feedback",
    description:
      "Learn exactly how to improve every answer with AI-generated coaching.",
  },
  {
    icon: "∞",
    emoji: "🚀",
    title: "Unlimited Practice",
    description:
      "Practice as many interviews as you need until you feel completely prepared.",
  },
];

export default function InterviewEmptyState() {
  return (
    <section className="mt-10">
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* ============================================================
            HERO
        ============================================================ */}

        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 px-6 py-14 text-center text-white sm:px-10 lg:px-14 lg:py-16">
          {/* Ambient background */}

          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-400/10 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-3xl">
            {/* Badge */}

            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-50 shadow-lg backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />

              Interview simulator ready
            </div>

            {/* Icon */}

            <div className="mx-auto mt-7 flex h-24 w-24 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 text-5xl shadow-2xl backdrop-blur-md transition-transform duration-500 hover:scale-105">
              🎤
            </div>

            {/* Heading */}

            <h2 className="mt-7 text-4xl font-black tracking-tight sm:text-5xl">
              Ready to Practice?
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base sm:leading-8">
              Simulate realistic university admission interviews, receive
              detailed AI feedback, improve your communication skills, and
              build confidence before your real interview.
            </p>

            {/* Micro benefits */}

            <div className="mt-8 flex flex-wrap justify-center gap-2.5">
              {[
                "AI-powered coaching",
                "University-focused",
                "Instant feedback",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90 backdrop-blur-md"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ============================================================
            FEATURE GRID
        ============================================================ */}

        <div className="p-6 sm:p-8 lg:p-10">
          <div className="mb-7 flex flex-col gap-2">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
              What you get
            </div>

            <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Everything you need to prepare
            </h3>

            <p className="max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              EduBridgeAI turns every practice response into actionable
              preparation for the interview room.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                feature={feature}
                index={index}
              />
            ))}
          </div>

          {/* Bottom callout */}

          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-5 dark:border-slate-800 dark:from-blue-950/20 dark:via-indigo-950/20 dark:to-purple-950/20 sm:flex-row sm:items-center">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm text-white shadow-lg shadow-blue-600/20">
              ✦
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Your first answer is just the beginning.
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Practice → receive feedback → improve → repeat until your
                answers feel natural.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   FEATURE CARD
================================================================ */

function FeatureCard({ feature, index }) {
  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-blue-900/5 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-blue-900/60 dark:hover:bg-slate-800"
    >
      {/* Hover glow */}

      <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-blue-500/5 blur-2xl transition-opacity duration-300 group-hover:bg-blue-500/10" />

      <div className="relative flex gap-4">
        {/* Icon */}

        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm ring-1 ring-slate-200 transition-transform duration-300 group-hover:scale-105 dark:bg-slate-900 dark:ring-slate-700">
          {feature.emoji}
        </div>

        {/* Content */}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              {feature.title}
            </h4>

            <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[10px] font-black text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              {feature.icon}
            </span>
          </div>

          <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
            {feature.description}
          </p>
        </div>
      </div>

      {/* Index */}

      <div className="absolute bottom-4 right-5 text-[9px] font-bold tracking-widest text-slate-300 dark:text-slate-700">
        0{index + 1}
      </div>
    </div>
  );
}