import { useEffect, useState } from "react";
import {
  getSavedUniversities,
  deleteUniversity,
} from "../services/universityService";
import Sidebar from "../components/Sidebar";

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
    <div className="flex bg-gray-100 min-h-screen">

      <Sidebar />

      <div className="flex-1 ml-72 p-10">

        <h1 className="text-4xl font-bold text-blue-700">
          ⭐ Saved Universities
        </h1>

        <p className="text-gray-600 mt-2">
          Your personal university shortlist.
        </p>

        {loading ? (

          <div className="mt-10 text-lg">
            Loading...
          </div>

        ) : universities.length === 0 ? (

          <div className="mt-10 bg-white rounded-xl shadow p-8 text-center">

            <h2 className="text-2xl font-bold">
              No Saved Universities
            </h2>

            <p className="text-gray-600 mt-3">
              Save universities from the College Matcher page.
            </p>

          </div>

        ) : (

          <div className="grid gap-6 mt-10">

            {universities.map((uni) => (

              <div
                key={uni.id}
                className="bg-white rounded-xl shadow-lg p-6"
              >

                <div className="flex justify-between items-start">

                  <div>

                    <h2 className="text-2xl font-bold text-blue-700">
                      {uni.name}
                    </h2>

                    <p className="text-gray-500 mt-1">
                      🌍 {uni.country}
                    </p>

                  </div>

                  <button
                    onClick={() => handleDelete(uni.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg"
                  >
                    🗑 Remove
                  </button>

                </div>

                <div className="grid md:grid-cols-2 gap-3 mt-6">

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

                <div className="mt-6 border-t pt-4">

                  <p className="text-gray-700">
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
