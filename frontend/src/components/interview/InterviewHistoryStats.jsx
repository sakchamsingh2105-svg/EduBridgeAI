export default function InterviewHistoryStats({
  interviews = [],
}) {
  const total = interviews.length;

  const scores = interviews.map((item) =>
    Number(item.overallScore) || 0
  );

  const average =
    total === 0
      ? 0
      : Math.round(
          scores.reduce((sum, score) => sum + score, 0) /
            total
        );

  const highest =
    total === 0
      ? 0
      : Math.max(...scores);

  const latest =
    total === 0
      ? "-"
      : interviews
          .map((item) => {
            if (item.createdAt?.toDate) {
              return item.createdAt.toDate();
            }

            if (item.createdAt) {
              const date = new Date(item.createdAt);

              return Number.isNaN(date.getTime())
                ? null
                : date;
            }

            return null;
          })
          .filter(Boolean)
          .sort((a, b) => b - a)[0]
          ?.toLocaleDateString() || "-";

  const stats = [
    {
      title: "Total Interviews",
      value: total,
      icon: "🎤",
      label: "Sessions completed",
      gradient: "from-blue-600 to-indigo-600",
      iconBackground:
        "bg-blue-50 dark:bg-blue-950/30",
      iconRing:
        "ring-blue-100 dark:ring-blue-900/30",
      valueColor:
        "text-slate-900 dark:text-white",
    },
    {
      title: "Average Score",
      value: `${average}/100`,
      icon: "📊",
      label:
        total > 0
          ? "Across all sessions"
          : "No sessions yet",
      gradient: "from-emerald-500 to-teal-600",
      iconBackground:
        "bg-emerald-50 dark:bg-emerald-950/30",
      iconRing:
        "ring-emerald-100 dark:ring-emerald-900/30",
      valueColor:
        average >= 80
          ? "text-emerald-600 dark:text-emerald-400"
          : average >= 60
          ? "text-blue-600 dark:text-blue-400"
          : "text-slate-900 dark:text-white",
    },
    {
      title: "Highest Score",
      value: `${highest}/100`,
      icon: "🏆",
      label:
        highest > 0
          ? "Personal best"
          : "No score yet",
      gradient: "from-amber-500 to-orange-500",
      iconBackground:
        "bg-amber-50 dark:bg-amber-950/30",
      iconRing:
        "ring-amber-100 dark:ring-amber-900/30",
      valueColor:
        highest >= 90
          ? "text-amber-600 dark:text-amber-400"
          : "text-slate-900 dark:text-white",
    },
    {
      title: "Last Interview",
      value: latest,
      icon: "📅",
      label:
        total > 0
          ? "Most recent session"
          : "Start your first session",
      gradient: "from-violet-600 to-purple-600",
      iconBackground:
        "bg-violet-50 dark:bg-violet-950/30",
      iconRing:
        "ring-violet-100 dark:ring-violet-900/30",
      valueColor:
        "text-slate-900 dark:text-white",
    },
  ];

  return (
    <section>
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
            Performance overview
          </p>

          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Your interview analytics
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            A quick look at your interview preparation progress.
          </p>
        </div>

        {total > 0 && (
          <div className="hidden rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-400 sm:block">
            ● Tracking progress
          </div>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.title}
            className="
              group
              relative
              overflow-hidden
              rounded-[1.75rem]
              border
              border-slate-200
              bg-white
              p-6
              shadow-sm
              transition-all
              duration-300
              hover:-translate-y-1
              hover:shadow-xl
              hover:shadow-slate-200/50
              dark:border-slate-800
              dark:bg-slate-900
              dark:hover:shadow-black/20
            "
          >
            {/* Background glow */}
            <div
              className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${item.gradient} opacity-[0.06] blur-2xl transition-all duration-500 group-hover:opacity-[0.12]`}
            />

            <div className="relative">
              {/* Icon */}
              <div
                className={`
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-2xl
                  ${item.iconBackground}
                  text-2xl
                  ring-1
                  ${item.iconRing}
                  transition-transform
                  duration-300
                  group-hover:scale-110
                `}
              >
                {item.icon}
              </div>

              {/* Title */}
              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {item.title}
                </p>

                <p
                  className={`
                    mt-2
                    break-words
                    text-3xl
                    font-extrabold
                    tracking-tight
                    ${item.valueColor}
                  `}
                >
                  {item.value}
                </p>

                <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
              </div>

              {/* Bottom indicator */}
              <div className="mt-6 flex items-center gap-2">
                <div
                  className={`h-1.5 w-8 rounded-full bg-gradient-to-r ${item.gradient}`}
                />

                <div className="h-1.5 w-1.5 rounded-full bg-slate-200 dark:bg-slate-700" />

                <div className="h-1.5 w-1.5 rounded-full bg-slate-200 dark:bg-slate-700" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}