import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { auth, db } from "../firebase";

import { saveEssayReview } from "../services/essayService";

import API_BASE_URL from "../config";

import Textarea from "../components/ui/Textarea";
import Button from "../components/ui/Button";
import AILoader from "../components/ui/AILoader";

function ReviewCard({ title, content }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm">

      <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
        {title}
      </h3>

      {Array.isArray(content) ? (
        <ul className="list-disc pl-6 space-y-2 text-slate-700 dark:text-slate-300">
          {content.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-7">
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
      toast.error("Please enter your essay.");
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

        await saveEssayReview(
          auth.currentUser.uid,
          {
            essay,
            ...reviewData,
          }
        );

      }

      toast.success("Essay reviewed successfully!");

    } catch (error) {

      console.error(error);

      toast.error(
        error.response?.data?.error ||
        "Essay review failed."
      );

    } finally {

      setLoading(false);

    }

  }

  return (

    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-300 p-8">

      <div className="max-w-5xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-8">

        <h1 className="text-4xl font-bold text-blue-600 dark:text-blue-400 text-center">
          📝 AI Essay Reviewer
        </h1>

        <p className="text-center text-slate-600 dark:text-slate-400 mt-3">
          Paste your college essay and receive AI-powered admissions feedback.
        </p>

        <Textarea
          value={essay}
          onChange={(e) => setEssay(e.target.value)}
          placeholder="Paste your Common App essay here..."
          className="mt-8 h-80"
        />

        <div className="flex justify-between items-center mt-3">

          <p className="text-slate-500 dark:text-slate-400">
            Word Count: {wordCount}
          </p>

          <p className="text-sm text-slate-400">
            Recommended: 500–650 words
          </p>

        </div>

        <Button
          onClick={reviewEssay}
          loading={loading}
          className="mt-8 w-full"
        >
          ✨ Review Essay
        </Button>

        {loading && (

          <div className="mt-10">

            <AILoader
              title="Reviewing your essay..."
              subtitle="Analyzing grammar, storytelling, admissions impact, structure and overall quality."
            />

          </div>

        )}

        {review && (

          <div className="mt-12 space-y-8">

            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-2xl p-10 shadow-xl">

              <h3 className="text-xl font-bold">
                Overall Score
              </h3>

              <p className="text-6xl mt-4 font-extrabold">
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
                title="Grammar Review"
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
              title="Suggestions for Improvement"
              content={review.suggestions}
            />

            <ReviewCard
              title="Final Verdict"
              content={review.finalVerdict}
            />

            {/* Extra AI Metrics */}

            <div className="grid md:grid-cols-2 gap-6">

              <ReviewCard
                title="Originality"
                content={
                  review.originality ||
                  "Your essay appears authentic and reflects your own voice."
                }
              />

              <ReviewCard
                title="Emotional Impact"
                content={
                  review.emotionalImpact ||
                  "The essay creates a meaningful emotional connection."
                }
              />

              <ReviewCard
                title="Clarity"
                content={
                  review.clarity ||
                  "The writing is clear and easy to follow."
                }
              />

              <ReviewCard
                title="Admissions Officer Perspective"
                content={
                  review.admissionOfficerView ||
                  "Overall this essay leaves a positive impression."
                }
              />

            </div>

            {/* Improvement Score */}

            {review.improvementPotential && (

              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-2xl p-8">

                <h3 className="text-2xl font-bold text-amber-700 dark:text-amber-400 mb-4">
                  📈 Improvement Potential
                </h3>

                <p className="text-slate-700 dark:text-slate-300 leading-8">
                  {review.improvementPotential}
                </p>

              </div>

            )}

            {/* Next Steps */}

            <div className="bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 rounded-2xl p-8">

              <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-400 mb-4">
                🚀 EduBridgeAI Recommendation
              </h2>

              <p className="leading-8 text-slate-700 dark:text-slate-300">

                Don't stop after one review. The strongest Common App essays
                usually go through multiple revisions. Use the suggestions above,
                improve your storytelling, strengthen your personal reflection,
                and make every sentence reveal something meaningful about you.
                After revising, run another AI review to measure your progress.

              </p>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}