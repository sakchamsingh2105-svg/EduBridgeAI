import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { auth } from "../firebase";

import {
  getUniversityComparisons,
  deleteUniversityComparison,
} from "../services/universityComparisonService";

export default function UniversityComparisonHistory() {
  const [comparisons, setComparisons] = useState([]);
  const [filteredComparisons, setFilteredComparisons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadComparisons();
  }, []);

  useEffect(() => {
    const filtered = comparisons.filter((comparison) => {
      const left = comparison.university1?.toLowerCase() || "";
      const right = comparison.university2?.toLowerCase() || "";
      const winner = comparison.winner?.toLowerCase() || "";

      return (
        left.includes(search.toLowerCase()) ||
        right.includes(search.toLowerCase()) ||
        winner.includes(search.toLowerCase())
      );
    });

    setFilteredComparisons(filtered);
  }, [search, comparisons]);

  async function loadComparisons() {
    try {
      if (!auth.currentUser) return;

      const data = await getUniversityComparisons(auth.currentUser.uid);

      setComparisons(data);
      setFilteredComparisons(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Delete this university comparison?"
    );

    if (!confirmed) return;

    try {
      await deleteUniversityComparison(auth.currentUser.uid, id);

      const updated = comparisons.filter(
        (comparison) => comparison.id !== id
      );

      setComparisons(updated);
      setFilteredComparisons(updated);
    } catch (error) {
      console.error(error);
      alert("Unable to delete comparison.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center transition-colors">

        <div className="text-center">

          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-6"></div>

          <h1 className="text-3xl font-bold text-blue-700">
            Loading Comparisons...
          </h1>

        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">

      <div className="max-w-7xl mx-auto p-8">

        {/* Header */}

        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl shadow-xl p-10 text-white mb-10">

          <h1 className="text-5xl font-bold">
            🏛 University Comparison History
          </h1>

          <p className="mt-4 text-blue-100 text-lg">
            Review every AI university comparison you've generated
            throughout your admission journey.
          </p>

        </div>

        {/* Stats */}

        <div className="grid md:grid-cols-3 gap-6 mb-10">

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6">

            <p className="text-slate-500 dark:text-slate-400">
              Total Comparisons
            </p>

            <h2 className="text-4xl font-bold text-blue-600 mt-2">
              {comparisons.length}
            </h2>

          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6">

            <p className="text-slate-500 dark:text-slate-400">
              Universities Compared
            </p>

            <h2 className="text-4xl font-bold text-purple-600 mt-2">
              {comparisons.length * 2}
            </h2>

          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6">

            <p className="text-slate-500 dark:text-slate-400">
              AI Reports
            </p>

            <h2 className="text-4xl font-bold text-green-600 mt-2">
              {comparisons.length}
            </h2>

          </div>

        </div>

        {/* Search */}

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 mb-10">

          <input
            type="text"
            placeholder="🔍 Search university..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl p-4"
          />

        </div>
                {filteredComparisons.length === 0 ? (

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-16 text-center transition-colors">

            <div className="text-8xl mb-8">
              🏛
            </div>

            <h2 className="text-4xl font-bold text-slate-800 dark:text-white">
              {comparisons.length === 0
                ? "No Comparisons Yet"
                : "No Matching Comparisons"}
            </h2>

            <p className="text-slate-600 dark:text-slate-400 mt-6 max-w-3xl mx-auto leading-8">

              {comparisons.length === 0
                ? "Compare universities using EduBridgeAI and every comparison will be stored here automatically."
                : "Try searching using another university name."}

            </p>

            <Link
              to="/university-compare"
              className="inline-block mt-10 bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-xl font-bold transition"
            >
              Compare Universities
            </Link>

          </div>

        ) : (

          <div className="grid lg:grid-cols-2 gap-8">

            {filteredComparisons.map((comparison) => (

              <div
                key={comparison.id}
                className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 hover:shadow-2xl transition"
              >

                <div className="flex justify-between items-start">

                  <div>

                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                      {comparison.university1}
                    </h2>

                    <p className="text-slate-400 my-2">
                      VS
                    </p>

                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                      {comparison.university2}
                    </h2>

                  </div>

                  <div className="text-right">

                    <div className="text-5xl">
                      🏛
                    </div>

                    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">

                      {comparison.createdAt?.toDate
                        ? comparison.createdAt
                            .toDate()
                            .toLocaleDateString()
                        : "Unknown"}

                    </p>

                  </div>

                </div>

                <div className="mt-8 grid grid-cols-2 gap-4">

                  <div className="bg-blue-50 dark:bg-slate-800 rounded-2xl p-5">

                    <p className="text-slate-500 dark:text-slate-400">
                      Winner
                    </p>

                    <h3 className="text-xl font-bold text-green-600 mt-2">
                      {comparison.winner}
                    </h3>

                  </div>

                  <div className="bg-purple-50 dark:bg-slate-800 rounded-2xl p-5">

                    <p className="text-slate-500 dark:text-slate-400">
                      AI Report
                    </p>

                    <h3 className="text-xl font-bold text-blue-600 mt-2">
                      Ready
                    </h3>

                  </div>

                </div>

                <div className="flex gap-4 mt-8">

                  <Link
                    to={`/university-comparison/${comparison.id}`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-3 rounded-xl font-bold transition"
                  >
                    View Report →
                  </Link>

                  <button
                    onClick={() => handleDelete(comparison.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 rounded-xl font-bold transition"
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

        {/* Footer */}

        <div className="mt-14 bg-slate-900 rounded-3xl p-10 text-center text-white">

          <h2 className="text-3xl font-bold">
            EduBridgeAI University Comparison
          </h2>

          <p className="mt-5 max-w-3xl mx-auto text-slate-300 leading-8">

            Compare universities intelligently using Artificial Intelligence.
            Review previous reports anytime and make smarter admission
            decisions with personalized insights.

          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-6 text-slate-400">

            <span>🏛 AI Comparison</span>
            <span>🎓 University Research</span>
            <span>💰 Scholarships</span>
            <span>🤖 Personalized Guidance</span>

          </div>

        </div>

      </div>

    </div>
  );
}