function clampScore(value) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(numericValue)));
}

function CircularScore({ value, color }) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  const score = clampScore(value);

  const offset =
    circumference - (score / 100) * circumference;

  return (
    <div className="relative flex h-32 w-32 items-center justify-center">
      <svg
        className="h-32 w-32 -rotate-90"
        viewBox="0 0 120 120"
        aria-hidden="true"
      >
        {/* Background Ring */}

        <circle
          cx="60"
          cy="60"
          r={radius}
          strokeWidth="9"
          className="stroke-slate-100 dark:stroke-slate-800"
          fill="none"
        />

        {/* Progress Ring */}

        <circle
          cx="60"
          cy="60"
          r={radius}
          strokeWidth="9"
          stroke={color}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      {/* Score */}

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {score}
        </span>

        <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          /100
        </span>
      </div>
    </div>
  );
}

function ScoreCard({
  title,
  value,
  emoji,
  color,
}) {
  const score = clampScore(value);

  return (
    <div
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
        shadow-slate-200/40
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-2xl
        dark:border-slate-800
        dark:bg-slate-900
        dark:shadow-black/20
      "
    >
      {/* Ambient Glow */}

      <div
        className="
          pointer-events-none
          absolute
          -right-12
          -top-12
          h-32
          w-32
          rounded-full
          opacity-10
          blur-3xl
          transition-transform
          duration-500
          group-hover:scale-125
        "
        style={{
          backgroundColor: color,
        }}
      />

      <div className="relative z-10">
        {/* Header */}

        <div className="flex items-start justify-between">
          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              bg-slate-50
              text-2xl
              shadow-sm
              dark:bg-slate-800
            "
          >
            {emoji}
          </div>

          <span
            className="
              rounded-full
              px-3
              py-1
              text-[11px]
              font-bold
              uppercase
              tracking-wider
            "
            style={{
              color,
              backgroundColor: `${color}12`,
            }}
          >
            Score
          </span>
        </div>

        {/* Circular Score */}

        <div className="mt-7 flex justify-center">
          <CircularScore
            value={score}
            color={color}
          />
        </div>

        {/* Title */}

        <div className="mt-6 text-center">
          <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {getScoreDescription(score)}
          </p>
        </div>

        {/* Score Indicator */}

        <div className="mt-6">
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{
                width: `${score}%`,
                backgroundColor: color,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function getScoreDescription(score) {
  if (score >= 90) {
    return "Excellent performance";
  }

  if (score >= 75) {
    return "Strong performance";
  }

  if (score >= 60) {
    return "Good foundation";
  }

  if (score >= 40) {
    return "Room for improvement";
  }

  return "Needs more practice";
}

export default function InterviewScoreGrid({ review }) {
  if (!review) {
    return null;
  }

  const scores = [
    {
      title: "Overall",
      value: review.overallScore,
      emoji: "🏆",
      color: "#2563eb",
    },
    {
      title: "Confidence",
      value: review.confidence,
      emoji: "💪",
      color: "#16a34a",
    },
    {
      title: "Clarity",
      value: review.clarity,
      emoji: "🗣️",
      color: "#7c3aed",
    },
    {
      title: "Authenticity",
      value: review.authenticity,
      emoji: "✨",
      color: "#ea580c",
    },
    {
      title: "Leadership",
      value: review.leadership,
      emoji: "👑",
      color: "#dc2626",
    },
    {
      title: "Communication",
      value: review.communication,
      emoji: "🎯",
      color: "#4f46e5",
    },
  ];

  return (
    <section className="mb-12 mt-12">
      {/* =====================================================
          SECTION HEADER
      ===================================================== */}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-900/40 dark:bg-indigo-950/30 dark:text-indigo-400">
            <span>📊</span>
            Performance report
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            AI Performance Analysis
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            A detailed breakdown of how your answer performed across the
            qualities universities value in strong interview responses.
          </p>
        </div>

        <div className="hidden rounded-2xl border border-slate-200 bg-white px-5 py-3 text-right shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:block">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            AI Evaluation
          </p>

          <p className="mt-1 font-bold text-slate-700 dark:text-slate-200">
            6 performance areas
          </p>
        </div>
      </div>

      {/* =====================================================
          SCORE GRID
      ===================================================== */}

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {scores.map((score) => (
          <ScoreCard
            key={score.title}
            title={score.title}
            value={score.value}
            emoji={score.emoji}
            color={score.color}
          />
        ))}
      </div>
    </section>
  );
}