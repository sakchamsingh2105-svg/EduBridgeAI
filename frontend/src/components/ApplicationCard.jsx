export default function ApplicationCard({
  application,
  onDelete,
}) {
  const progress = Number(application.progress || 0);

  const getProgressColor = () => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div
      className="
        bg-white
        dark:bg-slate-900
        rounded-2xl
        shadow-xl
        border
        border-slate-200
        dark:border-slate-700
        p-6
        hover:shadow-2xl
        transition-all
      "
    >
      <div className="flex justify-between items-start">

        <div>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {application.university}
          </h2>

          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {application.country}
          </p>

        </div>

        <button
          onClick={() => onDelete(application.id)}
          className="
            bg-red-600
            hover:bg-red-700
            text-white
            px-4
            py-2
            rounded-lg
            font-semibold
            transition
          "
        >
          Delete
        </button>

      </div>

      <div className="grid grid-cols-2 gap-5 mt-8">

        <Info
          title="Status"
          value={application.status}
        />

        <Info
          title="Deadline"
          value={application.deadline || "Not Set"}
        />

        <Info
          title="Essay"
          value={application.essay}
        />

        <Info
          title="Resume"
          value={application.resume}
        />

        <Info
          title="Recommendation"
          value={application.recommendation}
        />

        <Info
          title="SAT"
          value={application.sat}
        />

      </div>

      <div className="mt-8">

        <div className="flex justify-between mb-3">

          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Progress
          </span>

          <span className="font-bold text-blue-600 dark:text-blue-400">
            {progress}%
          </span>

        </div>

        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4 overflow-hidden">

          <div
            className={`h-4 rounded-full transition-all duration-500 ${getProgressColor()}`}
            style={{
              width: `${progress}%`,
            }}
          />

        </div>

      </div>
    </div>
  );
}

function Info({ title, value }) {
  return (
    <div>

      <p className="font-semibold text-slate-700 dark:text-slate-300">
        {title}
      </p>

      <p className="mt-1 text-slate-900 dark:text-white">
        {value}
      </p>

    </div>
  );
}