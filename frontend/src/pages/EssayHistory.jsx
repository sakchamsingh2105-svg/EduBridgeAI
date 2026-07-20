import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth } from "../firebase";
import {
  getEssayHistory,
  deleteEssay,
} from "../services/essayService";

export default function EssayHistory() {
  const navigate = useNavigate();

  const [essays, setEssays] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEssays();
  }, []);

  async function loadEssays() {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    try {
      const data = await getEssayHistory(auth.currentUser.uid);
      setEssays(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(essayId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this essay review?"
    );

    if (!confirmDelete) return;

    try {
      await deleteEssay(auth.currentUser.uid, essayId);

      setEssays((prev) =>
        prev.filter((essay) => essay.id !== essayId)
      );
    } catch (error) {
      console.error(error);
      alert("Failed to delete essay.");
    }
  }

  const filteredEssays = essays.filter((essay) => {
    const text = (
      essay.summary ||
      essay.finalVerdict ||
      essay.feedback ||
      ""
    ).toLowerCase();

    return text.includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold">
          Loading Essays...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-5xl font-bold mb-10">
          📝 Essay Review History
        </h1>

        {/* Search */}

        <div className="mb-8">

          <input
            type="text"
            placeholder="🔍 Search essay reviews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-xl p-4 text-lg shadow-sm"
          />

        </div>

        {filteredEssays.length === 0 ? (

          <div className="bg-white rounded-xl shadow-lg p-12 text-center">

            <h2 className="text-3xl font-bold">

              {essays.length === 0
                ? "No Essay Reviews Yet"
                : "No Matching Essays"}

            </h2>

            <p className="text-gray-600 mt-4">

              {essays.length === 0
                ? "Review your first essay to see it here."
                : "Try another search term."}

            </p>

          </div>

        ) : (

          <div className="space-y-6">

            {filteredEssays.map((essay) => (

              <div
                key={essay.id}
                onClick={() => navigate(`/essay/${essay.id}`)}
                className="bg-white rounded-xl shadow-lg p-6 cursor-pointer hover:shadow-2xl transition"
              >

                <div className="flex justify-between items-center">

                  <div>

                    <h2 className="text-2xl font-bold">
                      Essay Review
                    </h2>

                    <p className="text-gray-500 mt-2">

                      {essay.createdAt
                        ? new Date(
                            essay.createdAt.seconds
                              ? essay.createdAt.seconds * 1000
                              : essay.createdAt
                          ).toLocaleDateString()
                        : "Unknown Date"}

                    </p>

                  </div>

                  <div className="text-right">

                    <p className="text-gray-500">
                      Score
                    </p>

                    <h2 className="text-4xl font-bold text-blue-600">

                      {essay.score ??
                        essay.overallScore ??
                        "--"}

                    </h2>

                  </div>

                </div>

                <div className="mt-6">

                  <p className="text-gray-700 line-clamp-3">

                    {essay.summary ||
                      essay.finalVerdict ||
                      "Click to view full feedback"}

                  </p>

                </div>

                <div className="mt-6 flex justify-between">

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(essay.id);
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg"
                  >
                    Delete
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/essay/${essay.id}`);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
                  >
                    View Details →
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