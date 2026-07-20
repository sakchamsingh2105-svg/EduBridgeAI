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
    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition">

      <div className="flex justify-between items-start">

        <div>
          <h2 className="text-2xl font-bold">
            {application.university}
          </h2>

          <p className="text-gray-500">
            {application.country}
          </p>
        </div>

        <button
          onClick={() => onDelete(application.id)}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
        >
          Delete
        </button>

      </div>

      <div className="grid grid-cols-2 gap-5 mt-6">

        <div>
          <p className="font-semibold">Status</p>
          <p>{application.status}</p>
        </div>

        <div>
          <p className="font-semibold">Deadline</p>
          <p>{application.deadline || "Not Set"}</p>
        </div>

        <div>
          <p className="font-semibold">Essay</p>
          <p>{application.essay}</p>
        </div>

        <div>
          <p className="font-semibold">Resume</p>
          <p>{application.resume}</p>
        </div>

        <div>
          <p className="font-semibold">Recommendation</p>
          <p>{application.recommendation}</p>
        </div>

        <div>
          <p className="font-semibold">SAT</p>
          <p>{application.sat}</p>
        </div>

      </div>

      <div className="mt-8">

        <div className="flex justify-between mb-2">

          <span className="font-semibold">
            Progress
          </span>

          <span className="font-bold text-blue-600">
            {progress}%
          </span>

        </div>

        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">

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