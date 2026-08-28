import ActivityItem from "../ui/ActivityItem";

export default function DashboardRecentActivity({ dashboard }) {
  const activities = [
    {
      icon: "📝",
      title: "Essay Reviews",
      subtitle: `${dashboard.totalEssays} AI essay review(s) completed`,
      color: "blue",
      time: "Today",
    },
    {
      icon: "📄",
      title: "Resume Analysis",
      subtitle: `${dashboard.totalResumeReviews} resume review(s) generated`,
      color: "green",
      time: "Today",
    },
    {
      icon: "🎓",
      title: "Universities Added",
      subtitle: `${dashboard.totalApplications} universities in your tracker`,
      color: "purple",
      time: "Yesterday",
    },
    {
      icon: "🚀",
      title: "Applications Submitted",
      subtitle: `${dashboard.submittedApplications} application(s) submitted`,
      color: "orange",
      time: "This Week",
    },
    {
      icon: "🎤",
      title: "Interview Practice",
      subtitle: `${dashboard.totalInterviews} AI interview session(s) completed`,
      color: "red",
      time: "This Week",
    },
  ];

  return (
    <section className="mb-16">

      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">

        <div>

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            📅 Recent Activity
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Everything you've accomplished on EduBridgeAI recently.
          </p>

        </div>

        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-5 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
          Last 30 Days
        </span>

      </div>

      <div
        className="
          rounded-3xl
          border
          border-slate-200
          dark:border-slate-800
          bg-white
          dark:bg-slate-900
          shadow-xl
          overflow-hidden
        "
      >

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