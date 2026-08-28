export default function ApplicationCard({
  application,
  onDelete,
}) {
  const progress = Number(application.progress) || 0;

  const statusStyles = {
    "Not Started":
      "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",

    "In Progress":
      "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",

    Submitted:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",

    Accepted:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",

    Rejected:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };

  const statusClass =
    statusStyles[application.status] ||
    statusStyles["Not Started"];

  function getDeadlineText() {
    if (!application.deadline) {
      return "No deadline set";
    }

    const date = new Date(application.deadline);

    if (Number.isNaN(date.getTime())) {
      return application.deadline;
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function Requirement({
    icon,
    label,
    value,
  }) {
    const complete =
      value === "Complete" ||
      value === "Submitted";

    return (
      <div className="flex items-center justify-between py-2">

        <div className="flex items-center gap-2">

          <span>{icon}</span>

          <span className="text-sm text-slate-600 dark:text-slate-400">
            {label}
          </span>

        </div>

        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
            complete
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
          }`}
        >
          {value || "Not Started"}
        </span>

      </div>
    );
  }

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">

      {/* Top */}

      <div className="p-6">

        <div className="flex items-start justify-between gap-4">

          <div className="flex items-start gap-4">

            <div className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl shadow-lg shadow-blue-500/20">
              🎓
            </div>

            <div>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {application.university}
              </h3>

              {application.country && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  🌎 {application.country}
                </p>
              )}

            </div>

          </div>

          <span
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${statusClass}`}
          >
            {application.status}
          </span>

        </div>

        {/* Deadline */}

        <div className="mt-6 flex items-center gap-2 text-sm">

          <span className="text-lg">
            📅
          </span>

          <span className="text-slate-500 dark:text-slate-400">
            Deadline:
          </span>

          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {getDeadlineText()}
          </span>

        </div>

        {/* Progress */}

        <div className="mt-6">

          <div className="flex justify-between items-center mb-2">

            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Application Progress
            </span>

            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
              {progress}%
            </span>

          </div>

          <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">

            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />

          </div>

        </div>

        {/* Requirements */}

        <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-4">

          <Requirement
            icon="📝"
            label="Essay"
            value={application.essay}
          />

          <Requirement
            icon="📄"
            label="Resume"
            value={application.resume}
          />

          <Requirement
            icon="✉️"
            label="Recommendation"
            value={application.recommendation}
          />

          <Requirement
            icon="📊"
            label="SAT"
            value={application.sat}
          />

        </div>

      </div>

      {/* Footer */}

      <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">

        <div className="text-xs text-slate-500 dark:text-slate-400">
          {progress === 100
            ? "🎉 Application complete"
            : progress >= 60
            ? "🚀 Making great progress"
            : progress > 0
            ? "⏳ Keep going"
            : "📌 Not started yet"}
        </div>

        <button
          onClick={() => onDelete(application.id)}
          className="px-3 py-2 rounded-lg text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition"
        >
          🗑️ Delete
        </button>

      </div>

    </div>
  );
}