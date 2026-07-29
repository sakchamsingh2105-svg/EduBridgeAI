import StatCard from "../ui/StatCard";

export default function DashboardStatistics({ dashboard }) {
  const stats = [
    {
      title: "Applications",
      value: dashboard.totalApplications,
      color: "blue",
      icon: "🎓",
    },
    {
      title: "Submitted",
      value: dashboard.submittedApplications,
      color: "green",
      icon: "📤",
    },
    {
      title: "Accepted",
      value: dashboard.acceptedApplications,
      color: "emerald",
      icon: "✅",
    },
    {
      title: "Pending",
      value: dashboard.pendingApplications,
      color: "orange",
      icon: "⏳",
    },
    {
      title: "Essay Reviews",
      value: dashboard.totalEssays,
      color: "purple",
      icon: "📝",
    },
    {
      title: "Resume Reviews",
      value: dashboard.totalResumeReviews,
      color: "pink",
      icon: "📄",
    },
    {
      title: "Interview Sessions",
      value: dashboard.totalInterviews,
      color: "red",
      icon: "🎤",
    },
    {
      title: "Comparisons",
      value: dashboard.totalComparisons,
      color: "indigo",
      icon: "🏛",
    },
    {
      title: "Saved Universities",
      value: dashboard.totalSavedUniversities,
      color: "cyan",
      icon: "⭐",
    },
  ];

  return (
    <section className="mb-14">

      <div className="flex justify-between items-center mb-8">

        <div>

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            📊 Dashboard Statistics
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Live overview of your admission progress.
          </p>

        </div>

      </div>

      <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">

        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}

      </div>

    </section>
  );
}