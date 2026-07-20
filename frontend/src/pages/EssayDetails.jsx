import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { auth } from "../firebase";
import { getEssayById } from "../services/essayService";

export default function EssayDetails() {
  const { id } = useParams();

  const [essay, setEssay] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEssay();
  }, []);

  async function loadEssay() {
    try {
      const data = await getEssayById(auth.currentUser.uid, id);
      setEssay(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load essay.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold">Loading Essay...</h1>
      </div>
    );
  }

  if (!essay) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold">
          Essay not found.
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-5xl font-bold mb-8">
          📝 Essay Review
        </h1>

        <div className="grid lg:grid-cols-2 gap-8">

          {/* Essay */}

          <div className="bg-white rounded-xl shadow-lg p-8">

            <h2 className="text-3xl font-bold mb-6">
              Original Essay
            </h2>

            <div className="whitespace-pre-wrap leading-8 text-gray-700">
              {essay.essay}
            </div>

          </div>

          {/* Feedback */}

          <div className="bg-white rounded-xl shadow-lg p-8">

            <h2 className="text-3xl font-bold mb-6">
              AI Feedback
            </h2>

            <div className="whitespace-pre-wrap leading-8 text-gray-700">
              {essay.feedback}
            </div>

          </div>

        </div>

        <div className="grid md:grid-cols-4 gap-6 mt-10">

          <div className="bg-blue-600 text-white rounded-xl p-6">

            <h3 className="text-lg">
              Overall Score
            </h3>

            <p className="text-4xl font-bold mt-2">
              {essay.score || "--"}
            </p>

          </div>

          <div className="bg-green-600 text-white rounded-xl p-6">

            <h3 className="text-lg">
              Grammar
            </h3>

            <p className="text-4xl font-bold mt-2">
              {essay.grammarScore || "--"}
            </p>

          </div>

          <div className="bg-purple-600 text-white rounded-xl p-6">

            <h3 className="text-lg">
              Structure
            </h3>

            <p className="text-4xl font-bold mt-2">
              {essay.structureScore || "--"}
            </p>

          </div>

          <div className="bg-orange-600 text-white rounded-xl p-6">

            <h3 className="text-lg">
              Reviewed
            </h3>

            <p className="mt-2">
              {essay.createdAt
                ? new Date(
                    essay.createdAt.seconds
                      ? essay.createdAt.seconds * 1000
                      : essay.createdAt
                  ).toLocaleDateString()
                : "--"}
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}