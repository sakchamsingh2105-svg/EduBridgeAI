import { useEffect, useState } from "react";
import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { getProfile } from "../services/profileService";
import { getApplications } from "../services/applicationService";
import { getEssayHistory } from "../services/essayService";
import { getAnalytics } from "../services/admissionAnalyticsService";
import API_BASE_URL from "../config";

export default function AdmissionPredictor() {

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [profile, setProfile] = useState(null);

  const [predictionData, setPredictionData] = useState({
    analytics: null,
    essays: [],
    applications: [],
  });

  const [aiPrediction, setAiPrediction] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {

    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    try {

      const uid = auth.currentUser.uid;

      const profileData = await getProfile(uid);

      const analytics = await getAnalytics(uid);

      const essays = await getEssayHistory(uid);

      const applications = await getApplications(uid);

      setProfile(profileData);

      setPredictionData({
        analytics,
        essays,
        applications,
      });

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  }

  async function generatePrediction() {

    if (!profile) return;

    setGenerating(true);

    try {

      const response = await fetch(
        `${API_BASE_URL}/AdmissionPredictor`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({

            profile,

            essays: predictionData.essays,

            resumes:
              predictionData.analytics?.resumes || [],

            applications:
              predictionData.applications,

          }),

        }
      );

      const data = await response.json();

      setAiPrediction(data);

if (auth.currentUser) {
  await addDoc(
    collection(
      db,
      "users",
      auth.currentUser.uid,
      "admissionPredictions"
    ),
    {
      profile,

      overallScore: data.overallScore,

      universities: data.universities,

      strengths: data.strengths,

      weaknesses: data.weaknesses,

      missingActivities: data.missingActivities,

      roadmap: data.roadmap,

      finalVerdict: data.finalVerdict,

      createdAt: serverTimestamp(),
    }
  );
}

    } catch (error) {

      console.error(error);

      alert("Prediction Failed");

    } finally {

      setGenerating(false);

    }

  }

  function getOverallScore() {

    let score = 0;

    if (profile?.sat >= 1550) score += 30;
    else if (profile?.sat >= 1500) score += 25;
    else if (profile?.sat >= 1450) score += 20;
    else if (profile?.sat >= 1400) score += 15;
    else score += 10;

    score += Math.min(
      predictionData.applications.length * 3,
      15
    );

    score += Math.min(
      predictionData.essays.length * 5,
      20
    );

    score += 20;

    score += 15;

    return Math.min(score, 100);

  }

  const overallScore = getOverallScore();

  if (loading) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        <h1 className="text-4xl font-bold">

          Loading...

        </h1>

      </div>

    );

  }

  return (

    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-7xl mx-auto">
              {/* Header */}

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">

        <div>

          <h1 className="text-5xl font-bold">
            🎯 AI Admission Predictor
          </h1>

          <p className="text-gray-600 mt-3 text-lg">
            Analyze your complete application using AI and estimate your
            admission chances for top universities.
          </p>

        </div>

        <button
          onClick={generatePrediction}
          disabled={generating}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-8 py-4 rounded-xl text-lg font-semibold transition"
        >
          {generating
            ? "Generating Prediction..."
            : "🚀 Predict My Chances"}
        </button>

      </div>

      {/* Student Profile */}

      <div className="bg-white rounded-2xl shadow-lg p-8 mb-10">

        <h2 className="text-3xl font-bold mb-8">
          👤 Student Profile
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

          <div>
            <p className="text-gray-500">Name</p>
            <h3 className="text-xl font-bold">
              {profile?.fullName || "Not Provided"}
            </h3>
          </div>

          <div>
            <p className="text-gray-500">Major</p>
            <h3 className="text-xl font-bold">
              {profile?.major || "Not Provided"}
            </h3>
          </div>

          <div>
            <p className="text-gray-500">Dream University</p>
            <h3 className="text-xl font-bold">
              {profile?.dreamUniversity || "Not Selected"}
            </h3>
          </div>

          <div>
            <p className="text-gray-500">SAT</p>
            <h3 className="text-xl font-bold">
              {profile?.sat || "Not Available"}
            </h3>
          </div>

        </div>

      </div>

      {!aiPrediction && (

        <div className="bg-white rounded-2xl shadow-lg p-16 text-center">

          <h2 className="text-3xl font-bold mb-6">
            Ready for Your AI Evaluation?
          </h2>

          <p className="text-gray-600 text-lg max-w-3xl mx-auto">
            EduBridgeAI will analyze your profile, essays,
            resume history and application tracker to estimate
            your admission chances at top universities.
          </p>

        </div>

      )}

      {aiPrediction && (
        <>
  {/* Overall Competitiveness */}

  <div className="grid lg:grid-cols-3 gap-8 mb-10">

    <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">

      <h2 className="text-2xl font-bold mb-6">
        🏆 Overall Competitiveness
      </h2>

      <div className="relative w-52 h-52">

        <svg className="w-52 h-52 -rotate-90">

          <circle
            cx="104"
            cy="104"
            r="85"
            stroke="#E5E7EB"
            strokeWidth="15"
            fill="none"
          />

          <circle
            cx="104"
            cy="104"
            r="85"
            stroke="#2563EB"
            strokeWidth="15"
            fill="none"
            strokeDasharray={534}
            strokeDashoffset={
              534 - (534 * overallScore) / 100
            }
            strokeLinecap="round"
          />

        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">

          <h1 className="text-5xl font-bold text-blue-700">
            {aiPrediction.overallScore}
          </h1>

          <p className="text-gray-500">
            /100
          </p>

        </div>

      </div>

      <p className="mt-8 text-center text-gray-600">
        AI evaluation based on your complete profile.
      </p>

    </div>

    {/* Admission Chances */}

    <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-8">

      <h2 className="text-3xl font-bold mb-8">
        🎓 Estimated Admission Chances
      </h2>

      {Object.entries({
  MIT: aiPrediction.universities.MIT,
  Harvard: aiPrediction.universities.Harvard,
  Stanford: aiPrediction.universities.Stanford,
  Princeton: aiPrediction.universities.Princeton,
  Cornell: aiPrediction.universities.Cornell,
  UIUC: aiPrediction.universities.UIUC,
  "Georgia Tech": aiPrediction.universities.GeorgiaTech,
}).map(([school, score]) => (

        <div key={school} className="mb-6">

          <div className="flex justify-between mb-2">

            <span className="font-semibold">
              {school}
            </span>

            <span className="font-bold">
              {score}%
            </span>

          </div>

          <div className="w-full bg-gray-200 rounded-full h-4">

            <div
              className="bg-blue-600 h-4 rounded-full"
              style={{
                width:`${score}%`,
              }}
            />

          </div>

        </div>

      ))}

    </div>

  </div>

  {/* Strengths & Weaknesses */}

  <div className="grid lg:grid-cols-2 gap-8 mb-10">

    <div className="bg-white rounded-2xl shadow-lg p-8">

      <h2 className="text-3xl font-bold mb-6 text-green-700">
        💪 Strengths
      </h2>

      <div className="whitespace-pre-wrap leading-8 text-gray-700">

        <ul className="space-y-3">
  {aiPrediction.strengths.map((item, index) => (
    <li key={index}>✅ {item}</li>
  ))}
</ul>

      </div>

    </div>

    <div className="bg-white rounded-2xl shadow-lg p-8">

      <h2 className="text-3xl font-bold mb-6 text-red-600">
        ⚠ Weaknesses
      </h2>

      <div className="whitespace-pre-wrap leading-8 text-gray-700">

        <ul className="space-y-3">
  {aiPrediction.weaknesses.map((item, index) => (
    <li key={index}>⚠️ {item}</li>
  ))}
</ul>

      </div>

    </div>

  </div>
    {/* Missing Activities */}

  <div className="bg-white rounded-2xl shadow-lg p-8 mb-10">

    <h2 className="text-3xl font-bold mb-6 text-orange-600">
      🎯 Missing Extracurriculars
    </h2>

    <div className="whitespace-pre-wrap leading-8 text-gray-700">

      <ul className="space-y-3">
  {aiPrediction.missingActivities.map((item, index) => (
    <li key={index}>🎯 {item}</li>
  ))}
</ul>

    </div>

  </div>

  {/* Roadmap */}

  <div className="bg-white rounded-2xl shadow-lg p-8 mb-10">

    <h2 className="text-3xl font-bold mb-6 text-blue-700">
      🚀 12-Month Improvement Roadmap
    </h2>

    <div className="whitespace-pre-wrap leading-8 text-gray-700">

      <ol className="space-y-3 list-decimal ml-6">
  {aiPrediction.roadmap.map((item, index) => (
    <li key={index}>{item}</li>
  ))}
</ol>

    </div>

  </div>

  {/* Final Verdict */}

  <div className="bg-green-50 rounded-2xl shadow-lg border border-green-300 p-8 mb-10">

    <h2 className="text-3xl font-bold mb-6 text-green-700">
      ⭐ Final Verdict
    </h2>

    <div className="whitespace-pre-wrap leading-8 text-gray-700">

      <p>{aiPrediction.finalVerdict}</p>

    </div>

  </div>

</>

)}

</div>

</div>

);

}