import { useState } from "react";

export default function EssayReview() {
  const [essay, setEssay] = useState("");
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);

  const reviewEssay = async () => {
    if (!essay.trim()) return;

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/review-essay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          essay,
        }),
      });

      const data = await response.json();

      setReview(data.review);

    } catch (error) {
      console.error(error);
      alert("Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      <h1 className="text-4xl font-bold text-blue-700 mb-8">
        📝 AI Essay Reviewer
      </h1>

      <textarea
        rows="15"
        className="w-full border rounded-lg p-4"
        placeholder="Paste your Common App Essay here..."
        value={essay}
        onChange={(e) => setEssay(e.target.value)}
      />

      <button
        onClick={reviewEssay}
        disabled={loading}
        className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
      >
        {loading ? "Reviewing..." : "Review Essay"}
      </button>

      {review && (
        <div className="mt-10 bg-white rounded-lg shadow-lg p-6">

          <h2 className="text-2xl font-bold mb-4">
            AI Feedback
          </h2>

          <p className="whitespace-pre-wrap">
            {review}
          </p>

        </div>
      )}

    </div>
  );
}