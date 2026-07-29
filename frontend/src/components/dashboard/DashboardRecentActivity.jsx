import ActivityItem from "../ui/ActivityItem";

export default function DashboardRecentActivity({ dashboard }) {
  const activities = [
    {
      icon: "📝",
      title: `${dashboard.totalEssays} Essay Reviews Completed`,
      subtitle: "AI Essay Reviewer",
    },
    {
      icon: "📄",
      title: `${dashboard.totalResumeReviews} Resume Reviews`,
      subtitle: "Resume Analyzer",
    },
    {
      icon: "🎓",
      title: `${dashboard.totalApplications} Universities Added`,
      subtitle: "Application Tracker",
    },
    {
      icon: "🚀",
      title: `${dashboard.submittedApplications} Applications Submitted`,
      subtitle: "Admission Progress",
    },
    {
      icon: "🎤",
      title: `${dashboard.totalInterviews} Interview Sessions`,
      subtitle: "AI Interview Coach",
    },
  ];

  return (
    <section className="mb-14">

      <div className="flex justify-between items-center mb-8">

        <div>

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            📅 Recent Activity
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Everything you've accomplished recently.
          </p>

        </div>

        <span className="text-slate-500 dark:text-slate-400">
          Last 30 Days
        </span>

      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg">

        {activities.map((activity, index) => (
          <ActivityItem
            key={index}
            {...activity}
            last={index === activities.length - 1}
          />
        ))}

      </div>

    </section>
  );
}