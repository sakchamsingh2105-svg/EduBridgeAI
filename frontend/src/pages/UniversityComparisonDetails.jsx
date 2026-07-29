import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { auth } from "../firebase";
import { getUniversityComparison } from "../services/universityComparisonService";

export default function UniversityComparisonDetails() {
  const { id } = useParams();

  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        if (!auth.currentUser) return;

        const data = await getUniversityComparison(
          auth.currentUser.uid,
          id
        );

        console.log("Firestore document:", data);

        setComparison(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Loading...
        </h1>
      </div>
    );
  }

  if (!comparison) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <h1 className="text-3xl font-bold text-red-600">
          Comparison Not Found
        </h1>
      </div>
    );
  }

  function renderRow(title, field) {
    return (
      <tr className="border-b border-slate-200 dark:border-slate-700">
        <td className="p-4 font-semibold text-slate-900 dark:text-white">
          {title}
        </td>

        <td className="p-4 text-slate-700 dark:text-slate-300">
          {comparison.comparison[field][comparison.university1]}
        </td>

        <td className="p-4 text-slate-700 dark:text-slate-300">
          {comparison.comparison[field][comparison.university2]}
        </td>
      </tr>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors p-8">

      <div className="max-w-7xl mx-auto">

        <h1 className="text-5xl font-bold text-blue-700">
          🏛 AI University Comparison
        </h1>

        <p className="text-slate-600 dark:text-slate-300 mt-3 mb-10">
          Saved University Comparison
        </p>

        <div className="mt-10 grid lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors overflow-x-auto">

            <h2 className="text-3xl font-bold mb-8 text-slate-900 dark:text-white">
              📊 University Comparison
            </h2>

            <table className="w-full">

              <thead>

                <tr className="border-b border-slate-200 dark:border-slate-700">

                  <th className="p-4 text-left text-slate-900 dark:text-white">
                    Metric
                  </th>

                  <th className="p-4 text-left text-blue-600">
                    {comparison.university1}
                  </th>

                  <th className="p-4 text-left text-purple-600">
                    {comparison.university2}
                  </th>

                </tr>

              </thead>

              <tbody>

                {renderRow("Acceptance Rate", "acceptanceRate")}
                {renderRow("SAT Range", "satRange")}
                {renderRow("Tuition", "tuition")}
                {renderRow("Computer Science", "computerScience")}
                {renderRow("Research", "research")}
                {renderRow("Entrepreneurship", "entrepreneurship")}
                {renderRow("Campus Culture", "campusCulture")}

              </tbody>

            </table>

          </div>

          <div className="space-y-6">

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

              <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">
                🎯 AI Fit Scores
              </h2>

              <div className="mb-8">

                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">
                  {comparison.university1}
                </h3>

                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-5 mt-3">

                  <div
                    className="bg-blue-600 h-5 rounded-full"
                    style={{
                      width: `${comparison.fitScore[comparison.university1]}%`,
                    }}
                  />

                </div>

                <p className="mt-2 font-bold text-slate-900 dark:text-white">
                  {comparison.fitScore[comparison.university1]}/100
                </p>

              </div>

              <div>

                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">
                  {comparison.university2}
                </h3>

                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-5 mt-3">

                  <div
                    className="bg-purple-600 h-5 rounded-full"
                    style={{
                      width: `${comparison.fitScore[comparison.university2]}%`,
                    }}
                  />

                </div>

                <p className="mt-2 font-bold text-slate-900 dark:text-white">
                  {comparison.fitScore[comparison.university2]}/100
                </p>

              </div>

            </div>

            <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-3xl shadow-xl p-8 transition-colors">

              <h2 className="text-2xl font-bold text-green-700">
                🏆 Winner
              </h2>

              <h1 className="text-4xl font-bold mt-6 text-slate-900 dark:text-white">
                {comparison.winner}
              </h1>

            </div>

          </div>

        </div>
                <div className="grid lg:grid-cols-2 gap-8 mt-10">

          {/* Pros */}

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

            <h2 className="text-3xl font-bold text-green-700 mb-6">
              ✅ Pros
            </h2>

            <div className="grid md:grid-cols-2 gap-8">

              <div>

                <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
                  {comparison.university1}
                </h3>

                <ul className="space-y-3 text-slate-700 dark:text-slate-300">

                  {comparison.pros[comparison.university1].map(
                    (item, index) => (
                      <li key={index}>
                        ✅ {item}
                      </li>
                    )
                  )}

                </ul>

              </div>

              <div>

                <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
                  {comparison.university2}
                </h3>

                <ul className="space-y-3 text-slate-700 dark:text-slate-300">

                  {comparison.pros[comparison.university2].map(
                    (item, index) => (
                      <li key={index}>
                        ✅ {item}
                      </li>
                    )
                  )}

                </ul>

              </div>

            </div>

          </div>

          {/* Cons */}

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

            <h2 className="text-3xl font-bold text-red-600 mb-6">
              ❌ Cons
            </h2>

            <div className="grid md:grid-cols-2 gap-8">

              <div>

                <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
                  {comparison.university1}
                </h3>

                <ul className="space-y-3 text-slate-700 dark:text-slate-300">

                  {comparison.cons[comparison.university1].map(
                    (item, index) => (
                      <li key={index}>
                        ❌ {item}
                      </li>
                    )
                  )}

                </ul>

              </div>

              <div>

                <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
                  {comparison.university2}
                </h3>

                <ul className="space-y-3 text-slate-700 dark:text-slate-300">

                  {comparison.cons[comparison.university2].map(
                    (item, index) => (
                      <li key={index}>
                        ❌ {item}
                      </li>
                    )
                  )}

                </ul>

              </div>

            </div>

          </div>

        </div>

        {/* Best For & Recommendation */}

        <div className="grid lg:grid-cols-2 gap-8 mt-10">

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

            <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">
              🎯 Best For
            </h2>

            <div className="space-y-8">

              <div>

                <h3 className="text-2xl font-bold text-blue-700">
                  {comparison.university1}
                </h3>

                <p className="mt-3 leading-8 text-slate-700 dark:text-slate-300">
                  {comparison.bestFor[comparison.university1]}
                </p>

              </div>

              <div>

                <h3 className="text-2xl font-bold text-purple-700">
                  {comparison.university2}
                </h3>

                <p className="mt-3 leading-8 text-slate-700 dark:text-slate-300">
                  {comparison.bestFor[comparison.university2]}
                </p>

              </div>

            </div>

          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700 rounded-3xl shadow-xl p-8 transition-colors">

            <h2 className="text-3xl font-bold text-blue-700 mb-6">
              🤖 Personalized Recommendation
            </h2>

            <p className="leading-8 whitespace-pre-wrap text-slate-700 dark:text-slate-300">
              {comparison.recommendation}
            </p>

          </div>

        </div>

      </div>

    </div>

  );

}