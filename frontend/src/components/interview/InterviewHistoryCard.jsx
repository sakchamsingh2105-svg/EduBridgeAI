import { Link } from "react-router-dom";

function formatDate(createdAt) {
  try {
    if (!createdAt) return "Unknown date";

    const date = createdAt?.toDate
      ? createdAt.toDate()
      : new Date(createdAt);

    if (Number.isNaN(date.getTime())) {
      return "Unknown date";
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Unknown date";
  }
}

function getScoreConfig(score) {
  const numericScore = Number(score) || 0;

  if (numericScore >= 90) {
    return {
      label: "Exceptional",
      text: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
      border: "border-emerald-200 dark:border-emerald-900/50",
      bar: "bg-emerald-500",
      glow: "shadow-emerald-500/10",
    };
  }

  if (numericScore >= 75) {
    return {
      label: "Strong",
      text: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/30",
      border: "border-blue-200 dark:border-blue-900/50",
      bar: "bg-blue-500",
      glow: "shadow-blue-500/10",
    };
  }

  if (numericScore >= 60) {
    return {
      label: "Developing",
      text: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950/30",
      border: "border-amber-200 dark:border-amber-900/50",
      bar: "bg-amber-500",
      glow: "shadow-amber-500/10",
    };
  }

  return {
    label: "Needs Practice",
    text: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-900/50",
    bar: "bg-rose-500",
    glow: "shadow-rose-500/10",
  };
}

export default function InterviewHistoryCard({
  interview,
  onDelete,
}) {
  const score = Math.max(
    0,
    Math.min(100, Number(interview?.overallScore) || 0)
  );

  const scoreConfig = getScoreConfig(score);

  const date = formatDate(interview?.createdAt);

  function handleDelete() {
    if (!onDelete) return;

    const confirmed = window.confirm(
      "Delete this interview report? This action cannot be undone."
    );

    if (confirmed) {
      onDelete();
    }
  }

  return (
    <article
      className="
        group
        relative
        overflow-hidden
        rounded-[2rem]
        border
        border-slate-200
        bg-white
        p-6
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-2xl
        dark:border-slate-800
        dark:bg-slate-900
        sm:p-7
        lg:p-8
      "
    >
      {/* Ambient hover glow */}

      <div
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-48
          w-48
          rounded-full
          bg-blue-500/5
          blur-3xl
          transition-opacity
          duration-300
          group-hover:bg-blue-500/10
        "
      />

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          {/* University icon */}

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
              from-blue-600
              via-indigo-600
              to-violet-600
              text-2xl
              text-white
              shadow-lg
              shadow-blue-600/20
              transition-transform
              duration-300
              group-hover:scale-105
            "
          >
            🎤
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="
                  rounded-full
                  border
                  border-blue-100
                  bg-blue-50
                  px-3
                  py-1
                  text-[11px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-blue-600
                  dark:border-blue-900/40
                  dark:bg-blue-950/30
                  dark:text-blue-400
                "
              >
                Interview
              </span>

              <span className="text-xs font-medium text-slate-400">
                {date}
              </span>
            </div>

            <h2
              className="
                mt-3
                truncate
                text-2xl
                font-extrabold
                tracking-tight
                text-slate-900
                dark:text-white
                sm:text-3xl
              "
            >
              {interview?.university || "University Interview"}
            </h2>

            <p className="mt-2 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">
              {interview?.question ||
                "University admission interview practice"}
            </p>
          </div>
        </div>

        {/* =====================================================
            SCORE
        ===================================================== */}

        <div
          className={`
            flex
            flex-shrink-0
            items-center
            gap-4
            rounded-2xl
            border
            px-5
            py-3
            ${scoreConfig.bg}
            ${scoreConfig.border}
            ${scoreConfig.glow}
          `}
        >
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Overall Score
            </p>

            <div className="mt-1 flex items-baseline justify-end gap-1">
              <span
                className={`text-3xl font-black ${scoreConfig.text}`}
              >
                {score}
              </span>

              <span className="text-sm font-bold text-slate-400">
                /100
              </span>
            </div>

            <p
              className={`mt-0.5 text-xs font-bold ${scoreConfig.text}`}
            >
              {scoreConfig.label}
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================
          SCORE BAR
      ===================================================== */}

      <div className="relative mt-7">
        <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`
              h-full
              rounded-full
              ${scoreConfig.bar}
              transition-all
              duration-700
            `}
            style={{
              width: `${score}%`,
            }}
          />
        </div>
      </div>

      {/* =====================================================
          METRICS
      ===================================================== */}

      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Confidence"
          value={interview?.confidence}
          icon="💪"
        />

        <MetricCard
          title="Clarity"
          value={interview?.clarity}
          icon="🗣️"
        />

        <MetricCard
          title="Leadership"
          value={interview?.leadership}
          icon="👑"
        />

        <MetricCard
          title="Communication"
          value={interview?.communication}
          icon="🎯"
        />
      </div>

      {/* =====================================================
          ACTIONS
      ===================================================== */}

      <div
        className="
          mt-7
          flex
          flex-col
          gap-3
          border-t
          border-slate-100
          pt-6
          dark:border-slate-800
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Review your performance
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Explore detailed AI feedback and improvement areas.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            to={`/interview-report/${interview?.id}`}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-blue-600
              px-5
              py-3
              text-sm
              font-bold
              text-white
              shadow-lg
              shadow-blue-600/20
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:bg-blue-700
              hover:shadow-xl
              focus:outline-none
              focus:ring-4
              focus:ring-blue-500/20
            "
          >
            View Report
            <span className="transition-transform duration-300 group-hover:translate-x-0.5">
              →
            </span>
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-slate-200
              bg-white
              px-5
              py-3
              text-sm
              font-bold
              text-slate-600
              transition-all
              duration-300
              hover:border-rose-200
              hover:bg-rose-50
              hover:text-rose-600
              focus:outline-none
              focus:ring-4
              focus:ring-rose-500/10
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-300
              dark:hover:border-rose-900/50
              dark:hover:bg-rose-950/30
              dark:hover:text-rose-400
            "
          >
            <span>🗑️</span>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

function MetricCard({
  title,
  value,
  icon,
}) {
  const score = Number(value) || 0;

  return (
    <div
      className="
        rounded-2xl
        border
        border-slate-200
        bg-slate-50
        p-4
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:border-blue-200
        hover:bg-blue-50/40
        dark:border-slate-800
        dark:bg-slate-800/60
        dark:hover:border-blue-900/50
        dark:hover:bg-blue-950/20
      "
    >
      <div className="flex items-center justify-between">
        <span className="text-xl">{icon}</span>

        <span className="text-xs font-bold text-slate-400">
          /10
        </span>
      </div>

      <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
        {title}
      </p>

      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {score}
        </span>

        <span className="text-xs font-semibold text-slate-400">
          /10
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-700"
          style={{
            width: `${Math.min(100, score * 10)}%`,
          }}
        />
      </div>
    </div>
  );
}