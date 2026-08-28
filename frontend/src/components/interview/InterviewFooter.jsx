export default function InterviewFooter() {
  const capabilities = [
    {
      icon: "🎤",
      label: "Mock Interviews",
    },
    {
      icon: "🤖",
      label: "AI Feedback",
    },
    {
      icon: "📈",
      label: "Performance Analysis",
    },
    {
      icon: "🎯",
      label: "University Specific",
    },
    {
      icon: "🚀",
      label: "Unlimited Practice",
    },
  ];

  return (
    <footer className="mt-10">
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-6 py-12 text-white shadow-2xl sm:px-10 lg:px-14 lg:py-14">
        {/* =====================================================
            AMBIENT BACKGROUND
        ===================================================== */}

        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl" />

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/5 blur-3xl" />

        <div className="relative z-10">
          {/* =================================================
              BRAND
          ================================================= */}

          <div className="mx-auto max-w-4xl text-center">
            {/* Icon */}

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-white/10 bg-white/5 text-4xl shadow-2xl backdrop-blur-md transition-transform duration-500 hover:scale-105">
              🎤
            </div>

            {/* Eyebrow */}

            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-300 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

              EduBridgeAI Interview Coach
            </div>

            {/* Heading */}

            <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
              Walk into your interview prepared.
            </h2>

            {/* Description */}

            <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
              Practice realistic university interviews with AI-powered
              simulations, receive personalized coaching, strengthen your
              communication skills, and build confidence before the real
              conversation.
            </p>
          </div>

          {/* =================================================
              CAPABILITIES
          ================================================= */}

          <div className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-2.5">
            {capabilities.map((item) => (
              <div
                key={item.label}
                className="
                  group
                  inline-flex
                  items-center
                  gap-2.5
                  rounded-full
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-4
                  py-2.5
                  text-xs
                  font-semibold
                  text-slate-300
                  backdrop-blur-md
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:border-white/20
                  hover:bg-white/[0.08]
                  hover:text-white
                "
              >
                <span className="text-base transition-transform duration-300 group-hover:scale-110">
                  {item.icon}
                </span>

                {item.label}
              </div>
            ))}
          </div>

          {/* =================================================
              PRODUCT STATEMENT
          ================================================= */}

          <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-md sm:p-6">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-lg shadow-lg shadow-blue-900/30">
                ✦
              </div>

              <div>
                <p className="text-sm font-bold text-white">
                  Practice with intention.
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Every answer is an opportunity to become clearer,
                  more authentic, and more confident.
                </p>
              </div>
            </div>
          </div>

          {/* =================================================
              DIVIDER
          ================================================= */}

          <div className="mt-10 border-t border-white/10 pt-7">
            <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div>
                <p className="text-sm font-semibold text-slate-300">
                  EduBridgeAI
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Helping students prepare for their next opportunity.
                </p>
              </div>

              <p className="text-xs text-slate-500">
                © {new Date().getFullYear()} EduBridgeAI
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}