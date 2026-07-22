import { useState } from "react";
import axios from "axios";
import { auth, db } from "../firebase";
import { saveEssayReview } from "../services/essayService";
import API_BASE_URL from "../config";

function ReviewCard({ title, content }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
      <h3 className="text-xl font-bold mb-3">{title}</h3>

      {Array.isArray(content) ? (
        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          {content.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-700 whitespace-pre-wrap">
          {content || "No feedback available."}
        </p>
      )}
    </div>
  );
}

export default function EssayReviewer() {
  const [essay, setEssay] = useState("");
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);

  const wordCount = essay.trim()
    ? essay.trim().split(/\s+/).length
    : 0;

  async function reviewEssay() {
    if (!essay.trim()) {
      alert("Please enter your essay.");
      return;
    }

    try {
      setLoading(true);
      setReview(null);

      const response = await axios.post(
        `${API_BASE_URL}/review-essay`,
        {
          essay,
        }
      );

      const reviewData =
        response.data.review || response.data;

      setReview(reviewData);

      if (auth.currentUser) {
        console.log("========== ESSAY SAVE DEBUG ==========");
        console.log("UID:", auth.currentUser.uid);
        console.log("Project ID:", db.app.options.projectId);
        console.log("Review:", reviewData);

        const id = await saveEssayReview(
          auth.currentUser.uid,
          {
            essay,
            ...reviewData,
          }
        );

        console.log("Saved Document ID:", id);
        console.log("====================================");
      }

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.error ||
        "Essay review failed."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl p-8">

        <h1 className="text-4xl font-bold text-blue-700 text-center">
          📝 AI Essay Reviewer
        </h1>

        <p className="text-center text-gray-600 mt-3">
          Paste your college essay and receive AI feedback.
        </p>

        <textarea
          value={essay}
          onChange={(e) => setEssay(e.target.value)}
          placeholder="Paste your essay here..."
          className="mt-8 w-full h-80 border rounded-xl p-4"
        />

        <p className="mt-2 text-gray-500">
          Word Count: {wordCount}
        </p>

        <button
          onClick={reviewEssay}
          disabled={loading}
          className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold"
        >
          {loading
            ? "Reviewing..."
            : "Review Essay"}
        </button>

        {review && (
          <div className="mt-10 space-y-6">

            <div className="bg-blue-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">
                Overall Score
              </h3>

              <p className="text-4xl mt-2">
                {review.overallScore}
              </p>
            </div>

            <ReviewCard
              title="Summary"
              content={review.summary}
            />

            <div className="grid md:grid-cols-2 gap-6">

              <ReviewCard
                title="Strengths"
                content={review.strengths}
              />

              <ReviewCard
                title="Weaknesses"
                content={review.weaknesses}
              />

              <ReviewCard
                title="Grammar"
                content={review.grammarReview}
              />

              <ReviewCard
                title="Storytelling"
                content={review.storytellingReview}
              />

            </div>

            <ReviewCard
              title="Admissions Impact"
              content={review.admissionsImpact}
            />

            <ReviewCard
              title="Suggestions"
              content={review.suggestions}
            />

            <ReviewCard
              title="Final Verdict"
              content={review.finalVerdict}
            />

          </div>
        )}

      </div>
    </div>
  );
}