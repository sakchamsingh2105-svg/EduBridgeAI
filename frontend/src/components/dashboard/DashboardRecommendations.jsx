import RecommendationCard from "../ui/RecommendationCard";

export default function DashboardRecommendations({ dashboard }) {
  const recommendations = [];

  if (dashboard.totalEssays < 3) {
    recommendations.push(
      "Write another Common App essay. Students with multiple polished essays generally have stronger applications."
    );
  }

  if (dashboard.totalResumeReviews < 2) {
    recommendations.push(
      "Upload your resume again after implementing AI suggestions."
    );
  }

  if (dashboard.pendingApplications > 0) {
    recommendations.push(
      `You still have ${dashboard.pendingApplications} application(s) waiting for submission.`
    );
  }

  if ((Number(dashboard.profile?.sat) || 0) < 1500) {
    recommendations.push(
      "Improving your SAT score will significantly increase your chances at highly selective universities."
    );
  }

  if (dashboard.totalApplications < 8) {
    recommendations.push(
      "Apply to more target and safety schools to maximize your admission chances."
    );
  }

  if (dashboard.totalInterviews < 2) {
    recommendations.push(
      "Practice AI interviews before submitting applications."
    );
  }

  return (
    <section className="mb-14">

      <div className="flex justify-between items-center mb-8">

        <div>

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            🤖 AI Recommendations
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Personalized suggestions generated from your dashboard.
          </p>

        </div>

        <span className="rounded-full bg-blue-100 dark:bg-blue-900 px-4 py-2 font-semibold text-blue-700 dark:text-blue-200">
          Updated Today
        </span>

      </div>

      <div className="space-y-5">

        {recommendations.length === 0 ? (

          <div className="rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-8 text-center">

            <div className="text-5xl mb-4">
              🎉
            </div>

            <h3 className="text-2xl font-bold text-green-700 dark:text-green-300">
              Excellent Progress!
            </h3>

            <p className="mt-3 text-slate-600 dark:text-slate-400">
              You have completed all major recommendations for now.
            </p>

          </div>

        ) : (

          recommendations.map((text, index) => (
            <RecommendationCard
              key={index}
              text={text}
            />
          ))

        )}

      </div>

    </section>
  );
}