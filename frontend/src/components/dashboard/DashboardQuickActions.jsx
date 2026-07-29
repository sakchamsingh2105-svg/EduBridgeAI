import { Link } from "react-router-dom";

const actions = [
  {
    icon: "📝",
    title: "Review Essay",
    description: "Upload another Common App essay.",
    link: "/essay-reviewer",
    gradient: "from-blue-600 to-indigo-700",
  },
  {
    icon: "📄",
    title: "Analyze Resume",
    description: "Improve your ATS score instantly.",
    link: "/resume",
    gradient: "from-green-600 to-emerald-700",
  },
  {
    icon: "🎓",
    title: "Find Colleges",
    description: "Generate personalized recommendations.",
    link: "/college-recommendation",
    gradient: "from-purple-600 to-violet-700",
  },
  {
    icon: "💰",
    title: "Scholarships",
    description: "Discover scholarships you qualify for.",
    link: "/scholarships",
    gradient: "from-pink-600 to-rose-700",
  },
];

export default function DashboardQuickActions() {
  return (
    <section className="mb-14">

      <div className="flex items-center justify-between mb-8">

        <div>

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            ⚡ Quick Actions
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Jump directly to your most-used admission tools.
          </p>

        </div>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        {actions.map((action) => (

          <Link
            key={action.title}
            to={action.link}
            className="group"
          >

            <div
              className={`h-full rounded-3xl bg-gradient-to-br ${action.gradient}
              p-7 text-white shadow-xl transition-all duration-300
              hover:-translate-y-2 hover:shadow-2xl`}
            >

              <div className="text-5xl">
                {action.icon}
              </div>

              <h3 className="mt-6 text-2xl font-bold">
                {action.title}
              </h3>

              <p className="mt-3 text-white/80 leading-7">
                {action.description}
              </p>

              <div className="mt-8 flex items-center font-semibold">

                Open

                <span className="ml-2 transition-transform duration-300 group-hover:translate-x-2">
                  →
                </span>

              </div>

            </div>

          </Link>

        ))}

      </div>

    </section>
  );
}