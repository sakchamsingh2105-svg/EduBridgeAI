import { useEffect, useState } from "react";
import {
  getSavedUniversities,
  deleteUniversity,
} from "../services/universityService";
import Sidebar from "../components/sidebar/Sidebar";

export default function SavedUniversities() {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUniversities = async () => {
    try {
      const data = await getSavedUniversities();
      setUniversities(data);
    } catch (error) {
      console.error(error);
      alert("Failed to load saved universities.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUniversities();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Remove this university from your saved list?"
    );

    if (!confirmDelete) return;

    try {
      await deleteUniversity(id);

      setUniversities((prev) =>
        prev.filter((uni) => uni.id !== id)
      );

      alert("University removed successfully.");
    } catch (error) {
      console.error(error);
      alert("Failed to remove university.");
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">

      <Sidebar />

      <div className="flex-1 ml-72 p-10">

        <h1 className="text-4xl font-bold text-blue-700 dark:text-blue-400">
          ⭐ Saved Universities
        </h1>

        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Your personal university shortlist.
        </p>

        {loading ? (

          <div className="mt-10 text-lg text-slate-700 dark:text-slate-300">
            Loading...
          </div>

        ) : universities.length === 0 ? (

          <div className="mt-10 rounded-2xl bg-white dark:bg-slate-900 shadow-xl p-8 text-center transition-colors">

            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              No Saved Universities
            </h2>

            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Save universities from the College Matcher page.
            </p>

          </div>

        ) : (

          <div className="grid gap-6 mt-10">

            {universities.map((uni) => (

              <div
                key={uni.id}
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 transition-colors"
              >

                <div className="flex justify-between items-start">

                  <div>

                    <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                      {uni.name}
                    </h2>

                    <p className="mt-1 text-slate-500 dark:text-slate-400">
                      🌍 {uni.country}
                    </p>

                  </div>

                  <button
                    onClick={() => handleDelete(uni.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg transition"
                  >
                    🗑 Remove
                  </button>

                </div>

                <div className="grid md:grid-cols-2 gap-4 mt-6 text-slate-700 dark:text-slate-300">

                  <p>
                    🎯 <strong>Match:</strong> {uni.match}
                  </p>

                  <p>
                    🏆 <strong>Category:</strong> {uni.category}
                  </p>

                  <p>
                    📉 <strong>Acceptance Rate:</strong>{" "}
                    {uni.acceptanceRate}
                  </p>

                  <p>
                    💰 <strong>Scholarship:</strong>{" "}
                    {uni.scholarship}
                  </p>

                </div>

                <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-4">

                  <p className="text-slate-700 dark:text-slate-300 leading-7">
                    {uni.reason}
                  </p>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}