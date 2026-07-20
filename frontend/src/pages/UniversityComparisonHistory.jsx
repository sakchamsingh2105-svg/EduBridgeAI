import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { auth } from "../firebase";

import {
  getUniversityComparisons,
} from "../services/universityComparisonService";

export default function UniversityComparisonHistory() {
  const [comparisons, setComparisons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComparisons();
  }, []);

  async function loadComparisons() {
    try {
      if (!auth.currentUser) return;

      const data = await getUniversityComparisons(
        auth.currentUser.uid
      );

      setComparisons(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold">
          Loading Comparisons...
        </h1>
      </div>
    );
  }
    return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-7xl mx-auto">

        <h1 className="text-5xl font-bold text-blue-700">
          🏛 University Comparison History
        </h1>

        <p className="text-gray-600 mt-3 mb-10">
          View all your previous AI university comparisons.
        </p>

        {comparisons.length === 0 ? (

          <div className="bg-white rounded-3xl shadow-xl p-12 text-center">

            <h2 className="text-3xl font-bold">
              No Comparisons Yet
            </h2>

            <p className="text-gray-500 mt-4">
              Start comparing universities and they'll appear here.
            </p>

            <Link
              to="/university-compare"
              className="inline-block mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold"
            >
              Compare Universities
            </Link>

          </div>

        ) : (

          <div className="grid lg:grid-cols-2 gap-8">

            {comparisons.map((comparison) => (

             <Link
  key={comparison.id}
  to={`/university-comparison/${comparison.id}`}
  className="bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transition"
>

                <div className="flex justify-between items-center">

                  <div>

                    <h2 className="text-2xl font-bold">
                      {comparison.university1}
                    </h2>

                    <p className="text-gray-500 mt-2">
                      VS
                    </p>

                    <h2 className="text-2xl font-bold mt-2">
                      {comparison.university2}
                    </h2>

                  </div>

                  <div className="text-right">

                    <div className="text-5xl">
                      🏛
                    </div>

                    <p className="mt-3 text-gray-500">
                      {comparison.createdAt?.toDate
                        ? comparison.createdAt
                            .toDate()
                            .toLocaleDateString()
                        : ""}
                    </p>

                  </div>

                </div>

                <div className="mt-8 flex justify-between">

                  <div>

                    <p className="text-gray-500">
                      Winner
                    </p>

                    <h3 className="font-bold text-green-700">
                      {comparison.winner}
                    </h3>

                  </div>

                  <div>

                    <p className="text-gray-500">
                      Recommendation
                    </p>

                    <p className="font-semibold text-blue-700">
                      View Details →
                    </p>

                  </div>

                </div>

              </Link>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}