export default function InterviewDisclaimer() {
  return (
    <section className="mt-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-amber-200 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-6 shadow-sm dark:border-amber-900/40 dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-900 lg:p-7">
        {/* Ambient glow */}

        <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-amber-300/20 blur-3xl dark:bg-amber-500/10" />

        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-40 w-40 rounded-full bg-orange-300/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
          {/* Icon */}

          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-amber-200 bg-white text-xl shadow-sm dark:border-amber-900/50 dark:bg-slate-900">
            ⚠️
          </div>

          {/* Content */}

          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Important information
                </div>

                <h2 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  AI Interview Disclaimer
                </h2>
              </div>

              <div className="w-fit rounded-full border border-amber-200 bg-white/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 backdrop-blur-sm dark:border-amber-900/50 dark:bg-slate-900/60 dark:text-amber-400">
                Coaching guidance
              </div>
            </div>

            <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              EduBridgeAI Interview Coach is designed to help you practice
              university admission interviews using artificial intelligence.
              The scores, suggestions, and feedback generated here are
              estimates based solely on your responses.
            </p>

            {/* Important limitations */}

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <DisclaimerPoint
                icon="AI"
                title="AI-generated"
                text="Feedback is generated from your submitted response."
              />

              <DisclaimerPoint
                icon="01"
                title="Not predictive"
                text="Scores do not predict an actual admission outcome."
              />

              <DisclaimerPoint
                icon="✓"
                title="Practice tool"
                text="Use the feedback to improve your interview preparation."
              />
            </div>

            {/* Bottom message */}

            <div className="mt-5 rounded-2xl border border-amber-200/80 bg-white/60 px-4 py-3 backdrop-blur-sm dark:border-amber-900/40 dark:bg-slate-900/50">
              <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
                Actual university interview outcomes can depend on additional
                factors such as communication style, body language,
                personality, interviewer expectations, and the overall context
                of the interview.
              </p>

              <p className="mt-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                Treat these recommendations as coaching guidance — not an
                official admission decision.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   DISCLAIMER POINT
================================================================ */

function DisclaimerPoint({ icon, title, text }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-amber-100 bg-white/60 p-4 backdrop-blur-sm dark:border-amber-900/30 dark:bg-slate-900/50">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100 text-[10px] font-black text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
          {title}
        </p>

        <p className="mt-1 text-[10px] leading-5 text-slate-500 dark:text-slate-400">
          {text}
        </p>
      </div>
    </div>
  );
}