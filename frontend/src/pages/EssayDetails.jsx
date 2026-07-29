import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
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

      console.log("Essay Data:", data);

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
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Loading Essay...
        </h1>
      </div>
    );
  }

  if (!essay) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <h1 className="text-3xl font-bold text-red-600">
          Essay not found.
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors p-8">

      <div className="max-w-7xl mx-auto">

        <Link
          to="/essay-history"
          className="inline-block mb-6 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
        >
          ← Back to Essay History
        </Link>

        <h1 className="text-5xl font-bold mb-10 text-slate-900 dark:text-white">
          📝 Essay Review Report
        </h1>

        {/* Score Cards */}

        <div className="grid md:grid-cols-4 gap-6 mb-10">

          <ScoreCard
            title="Overall Score"
            value={essay.overallScore ?? "--"}
            color="bg-blue-600"
          />

          <ScoreCard
            title="Writing Score"
            value={essay.writingScore ?? "--"}
            color="bg-green-600"
          />

          <ScoreCard
            title="Storytelling"
            value={essay.storytellingScore ?? "--"}
            color="bg-purple-600"
          />

          <ScoreCard
            title="Authenticity"
            value={essay.authenticityScore ?? "--"}
            color="bg-orange-600"
          />

        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">

          <ScoreCard
            title="Admissions Impact"
            value={essay.admissionsImpactScore ?? "--"}
            color="bg-indigo-600"
          />

          <ScoreCard
            title="Reviewed On"
            value={
              essay.createdAt
                ? new Date(
                    essay.createdAt.seconds
                      ? essay.createdAt.seconds * 1000
                      : essay.createdAt
                  ).toLocaleDateString()
                : "--"
            }
            color="bg-slate-700"
          />

        </div>

        {/* Summary */}

        <Section title="📌 AI Summary">

          <p className="leading-8">
            {essay.summary}
          </p>

        </Section>

        {/* Essay */}

        <div className="grid lg:grid-cols-2 gap-8 mt-8">

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 transition-colors">

            <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">
              Original Essay
            </h2>

            <div className="whitespace-pre-wrap leading-8 text-slate-700 dark:text-slate-300">
              {essay.essay}
            </div>

          </div>

          <div className="space-y-6">

            <Section title="📖 Storytelling Review">

              <p className="leading-8">
                {essay.storytellingReview}
              </p>

            </Section>

            <Section title="✨ Authenticity Review">

              <p className="leading-8">
                {essay.authenticityReview}
              </p>

            </Section>

            <Section title="✍ Grammar Review">

              <p className="leading-8">
                {essay.grammarReview}
              </p>

            </Section>

          </div>

        </div>
                {/* Strengths & Weaknesses */}

        <div className="grid lg:grid-cols-2 gap-8 mt-8">

          <ListSection
            title="💪 Strengths"
            items={essay.strengths}
          />

          <ListSection
            title="⚠️ Weaknesses"
            items={essay.weaknesses}
          />

        </div>

        {/* Admissions Impact */}

        <Section title="🎯 Admissions Impact">

          <p className="leading-8">
            {essay.admissionsImpact}
          </p>

        </Section>

        {/* Suggestions */}

        <ListSection
          title="📌 AI Suggestions"
          items={essay.suggestions}
        />

        {/* Final Verdict */}

        <div className="bg-gradient-to-r from-indigo-600 to-blue-700 rounded-3xl shadow-xl p-8 text-white mt-8">

          <h2 className="text-3xl font-bold mb-5">
            🏆 Final Verdict
          </h2>

          <p className="leading-8 text-lg">
            {essay.finalVerdict}
          </p>

        </div>

      </div>

    </div>
  );
}

/* ========================================================= */

function Section({ title, children }) {

  return (

    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 transition-colors mt-8">

      <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">
        {title}
      </h2>

      <div className="text-slate-700 dark:text-slate-300">
        {children}
      </div>

    </div>

  );

}

/* ========================================================= */

function ListSection({ title, items }) {

  return (

    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 transition-colors">

      <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">
        {title}
      </h2>

      {items && items.length > 0 ? (

        <ul className="space-y-4 list-disc ml-6 text-slate-700 dark:text-slate-300">

          {items.map((item, index) => (

            <li key={index}>
              {item}
            </li>

          ))}

        </ul>

      ) : (

        <p className="text-slate-500 dark:text-slate-400">
          No information available.
        </p>

      )}

    </div>

  );

}

/* ========================================================= */

function ScoreCard({ title, value, color }) {

  return (

    <div className={`${color} rounded-3xl shadow-xl text-white p-8`}>

      <h3 className="text-xl font-bold">
        {title}
      </h3>

      <p className="text-5xl font-bold mt-5">
        {value}
      </p>

    </div>

  );

}