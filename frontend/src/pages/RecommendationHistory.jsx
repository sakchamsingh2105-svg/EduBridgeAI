import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { auth } from "../firebase";

import {
  getRecommendationHistory,
  deleteRecommendation,
} from "../services/recommendationService";

export default function RecommendationHistory() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, []);

  async function loadRecommendations() {
    try {
      const data = await getRecommendationHistory(
        auth.currentUser.uid
      );

      setRecommendations(data);

    } catch (error) {

      console.error(error);

      toast.error("Failed to load recommendations.");

    } finally {

      setLoading(false);

    }
  }

  async function handleDelete(id) {

    if (!window.confirm("Delete this recommendation?")) {
      return;
    }

    try {

      await deleteRecommendation(auth.currentUser.uid, id);

      toast.success("Recommendation deleted.");

      loadRecommendations();

    } catch (error) {

      console.error(error);

      toast.error("Unable to delete recommendation.");

    }

  }

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold">
          Loading Recommendation History...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-7xl mx-auto">

        <h1 className="text-5xl font-bold text-blue-700 mb-10">
          🎓 Recommendation History
        </h1>

        {recommendations.length === 0 ? (

          <div className="bg-white rounded-3xl shadow-xl p-16 text-center">

            <div className="text-7xl mb-6">
              📄
            </div>

            <h2 className="text-3xl font-bold mb-4">
              No Recommendation Reports Yet
            </h2>

            <p className="text-gray-500">
              Generate your first AI recommendation report to see it here.
            </p>

          </div>

        ) : (

          <div className="grid gap-6">

            {recommendations.map((recommendation) => (

              <div
                key={recommendation.id}
                className="bg-white rounded-3xl shadow-lg p-8 flex flex-col md:flex-row md:justify-between md:items-center"
              >

                <div>

                  <h2 className="text-2xl font-bold">

                    {recommendation.profile?.dreamUniversity ||
                      "AI Recommendation"}

                  </h2>

                  <p className="text-gray-500 mt-2">

                    {recommendation.profile?.major}

                  </p>

                  <p className="text-sm text-gray-400 mt-2">

                    {recommendation.createdAt?.toDate?.().toLocaleString() ||
                      "Recently Generated"}

                  </p>

                </div>

                <div className="flex gap-4 mt-6 md:mt-0">

                  <Link
                    to={`/recommendation/${recommendation.id}`}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold"
                  >
                    View
                  </Link>

                  <button
                    onClick={() =>
                      handleDelete(recommendation.id)
                    }
                    className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-bold"
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}