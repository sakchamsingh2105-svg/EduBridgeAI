import { Link } from "react-router-dom";

export default function DashboardApplications({ applications }) {
  return (
    <section className="mb-14">

      <div className="flex justify-between items-center mb-8">

        <div>

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            📚 Recent Applications
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Your latest university applications.
          </p>

        </div>

        <Link
          to="/application-tracker"
          className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          View All →
        </Link>

      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">

        {applications.length === 0 ? (

          <div className="py-16 text-center">

            <div className="text-6xl">
              🎓
            </div>

            <h3 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
              No Applications Yet
            </h3>

            <p className="mt-3 text-slate-500 dark:text-slate-400">
              Start adding universities to track your admission journey.
            </p>

            <Link
              to="/college-recommendation"
              className="inline-block mt-8 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
            >
              Find Universities
            </Link>

          </div>

        ) : (

          <div className="divide-y divide-slate-200 dark:divide-slate-800">

            {applications.slice(0, 5).map((app) => (

              <ApplicationRow
                key={app.id}
                app={app}
              />

            ))}

          </div>

        )}

      </div>

    </section>
  );
}

function ApplicationRow({ app }) {
  const statusColors = {
    Submitted:
      "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",

    Accepted:
      "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",

    Rejected:
      "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",

    Pending:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",

    Waitlisted:
      "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  };

  return (
    <div className="flex justify-between items-center p-6 hover:bg-slate-50 dark:hover:bg-slate-800 transition">

      <div>

        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
          {app.university}
        </h3>

        <p className="mt-1 text-slate-500 dark:text-slate-400">
          {app.country}
        </p>

      </div>

      <span
        className={`px-4 py-2 rounded-full font-semibold ${
          statusColors[app.status] ||
          "bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-white"
        }`}
      >
        {app.status}
      </span>

    </div>
  );
}