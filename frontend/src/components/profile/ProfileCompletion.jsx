export default function ProfileCompletion({ profile }) {
  const fields = [
    profile.fullName,
    profile.email,
    profile.phone,
    profile.country,
    profile.school,
    profile.grade,
    profile.gpa,
    profile.major,
    profile.sat,
    profile.dreamUniversity,
    profile.activity1,
  ];

  const completed = fields.filter(
    (item) =>
      item !== undefined &&
      item !== null &&
      item !== ""
  ).length;

  const percentage = Math.round(
    (completed / fields.length) * 100
  );

  let color =
    "from-red-500 to-orange-500";

  if (percentage >= 80)
    color = "from-green-500 to-emerald-600";
  else if (percentage >= 60)
    color = "from-blue-500 to-indigo-600";
  else if (percentage >= 40)
    color = "from-yellow-500 to-orange-500";

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 mb-10">

      <div className="flex justify-between items-center">

        <div>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            📈 Profile Completion
          </h2>

          <p className="text-slate-500 dark:text-slate-400 mt-2">
            Complete your profile to improve AI recommendations.
          </p>

        </div>

        <div className="text-right">

          <h1 className="text-5xl font-bold text-blue-600">
            {percentage}%
          </h1>

        </div>

      </div>

      <div className="mt-8 w-full h-5 rounded-full bg-slate-200 dark:bg-slate-700">

        <div
          className={`h-5 rounded-full bg-gradient-to-r ${color} transition-all duration-700`}
          style={{
            width: `${percentage}%`,
          }}
        />

      </div>

      <div className="mt-6">

        {percentage >= 90 && (
          <span className="inline-flex px-5 py-2 rounded-full bg-green-100 text-green-700 font-semibold">
            🌟 Excellent Profile
          </span>
        )}

        {percentage >= 70 &&
          percentage < 90 && (
            <span className="inline-flex px-5 py-2 rounded-full bg-blue-100 text-blue-700 font-semibold">
              👍 Looking Good
            </span>
          )}

        {percentage >= 40 &&
          percentage < 70 && (
            <span className="inline-flex px-5 py-2 rounded-full bg-yellow-100 text-yellow-700 font-semibold">
              📄 Needs More Information
            </span>
          )}

        {percentage < 40 && (
          <span className="inline-flex px-5 py-2 rounded-full bg-red-100 text-red-700 font-semibold">
            ⚠ Complete Your Profile
          </span>
        )}

      </div>

    </div>
  );
}