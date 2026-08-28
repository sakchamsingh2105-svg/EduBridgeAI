import { useMemo } from "react";

export default function InterviewAnswerBox({
  answer,
  setAnswer,
  onSubmit,
  loading,
}) {
  const words = useMemo(() => {
    if (!answer.trim()) return 0;
    return answer.trim().split(/\s+/).length;
  }, [answer]);

  const characters = answer.length;

  const speakingTime = Math.max(1, Math.ceil(words / 130));

  const progress = Math.min(100, Math.round((words / 250) * 100));

  return (
    <section className="mt-10">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            Response Studio
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Your answer
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Be authentic. Strong interview answers are built around real
            experiences, thoughtful reflection, and your own voice.
          </p>
        </div>

        {/* Recommended length */}

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm dark:bg-slate-900 dark:text-blue-400">
            ✦
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Recommended
            </p>

            <p className="mt-0.5 text-sm font-bold text-slate-700 dark:text-slate-200">
              120–250 words
            </p>
          </div>
        </div>
      </div>

      {/* ============================================================
          LIVE RESPONSE METRICS
      ============================================================ */}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Words"
          value={words}
          icon="Aa"
          description="Your response length"
        />

        <StatCard
          title="Characters"
          value={characters}
          icon="⌘"
          description="Total characters"
        />

        <StatCard
          title="Speaking time"
          value={`${speakingTime} min`}
          icon="◷"
          description="Estimated aloud"
        />
      </div>

      {/* ============================================================
          RESPONSE EDITOR
      ============================================================ */}

      <div className="mt-6 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-all duration-300 focus-within:border-blue-300 focus-within:shadow-[0_20px_60px_rgba(37,99,235,0.10)] dark:border-slate-800 dark:bg-slate-900 dark:focus-within:border-blue-800">
        {/* Editor top bar */}

        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white shadow-md shadow-blue-600/20">
              ✎
            </div>

            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-white">
                Interview response
              </p>

              <p className="text-xs text-slate-400">
                Write naturally — AI will evaluate the substance, not just
                grammar.
              </p>
            </div>
          </div>

          {/* Live status */}

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              AI ready
            </span>
          </div>
        </div>

        {/* Textarea */}

        <div className="relative">
          <textarea
            rows={11}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="Start writing your answer here...

Try to include:
• A specific experience
• What you personally did
• The impact or outcome
• What you learned"
            disabled={loading}
            className="min-h-[300px] w-full resize-none border-0 bg-transparent px-6 py-6 text-base leading-8 text-slate-700 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60 dark:text-slate-200 dark:placeholder:text-slate-600 sm:px-8 sm:py-7"
          />

          {/* Character count */}

          <div className="pointer-events-none absolute bottom-4 right-5 rounded-lg bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-slate-400 shadow-sm backdrop-blur dark:bg-slate-900/90">
            {characters.toLocaleString()} characters
          </div>
        </div>

        {/* ========================================================
            PROGRESS
        ======================================================== */}

        <div className="px-6 pb-5 sm:px-8">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>Response depth</span>

            <span>{progress}%</span>
          </div>

          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* ========================================================
            ACTION BAR
        ======================================================== */}

        <div className="flex flex-col gap-5 border-t border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/40 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Tip */}

          <div className="flex gap-3">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-sm dark:bg-amber-950/30">
              💡
            </div>

            <div>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Interview tip
              </p>

              <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500 dark:text-slate-400">
                Mention a real experience, explain your impact, and finish
                with what you learned from it.
              </p>
            </div>
          </div>

          {/* Submit */}

          <button
            type="button"
            onClick={onSubmit}
            disabled={loading || !answer.trim()}
            className="group inline-flex min-h-[52px] items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                <span>AI is evaluating...</span>
              </>
            ) : (
              <>
                <span className="text-base transition-transform duration-300 group-hover:translate-x-0.5">
                  ✦
                </span>

                <span>Evaluate My Answer</span>

                <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ============================================================
          EVALUATION PREVIEW
      ============================================================ */}

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <EvaluationDimension
          icon="◉"
          title="Communication"
          description="How clearly you express your ideas"
        />

        <EvaluationDimension
          icon="◆"
          title="Authenticity"
          description="Whether your story feels genuine"
        />

        <EvaluationDimension
          icon="↗"
          title="Impact"
          description="The strength of your contribution"
        />
      </div>
    </section>
  );
}

/* ================================================================
   STAT CARD
================================================================ */

function StatCard({ title, value, icon, description }) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            {value}
          </h3>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-sm font-black text-blue-600 transition-transform duration-300 group-hover:scale-105 dark:bg-blue-950/30 dark:text-blue-400">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  );
}

/* ================================================================
   EVALUATION DIMENSION
================================================================ */

function EvaluationDimension({
  icon,
  title,
  description,
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
          {title}
        </p>

        <p className="mt-0.5 truncate text-[10px] text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}