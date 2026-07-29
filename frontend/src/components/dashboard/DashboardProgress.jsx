import ProgressCard from "../ui/ProgressCard";

export default function DashboardProgress({ dashboard }) {
  const progressItems = [
    {
      title: "Essays",
      current: dashboard.totalEssays,
      target: 10,
      color: "bg-purple-600",
      icon: "📝",
    },
    {
      title: "Resume Reviews",
      current: dashboard.totalResumeReviews,
      target: 5,
      color: "bg-pink-600",
      icon: "📄",
    },
    {
      title: "Applications",
      current: dashboard.totalApplications,
      target: 15,
      color: "bg-blue-600",
      icon: "🎓",
    },
    {
      title: "Submitted",
      current: dashboard.submittedApplications,
      target: 10,
      color: "bg-green-600",
      icon: "🚀",
    },
  ];

  return (
    <section className="mb-14">

      <div className="flex justify-between items-center mb-8">

        <div>

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            📈 Progress Overview
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Track your long-term admission goals.
          </p>

        </div>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        {progressItems.map((item) => (
          <ProgressCard
            key={item.title}
            {...item}
          />
        ))}

      </div>

    </section>
  );
}