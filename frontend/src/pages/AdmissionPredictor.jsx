import { useEffect, useState } from "react";
import toast from "react-hot-toast";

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

import Button from "../components/ui/Button";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import AILoader from "../components/ui/AILoader";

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

      const [
        profileData,
        analytics,
        essays,
        applications,
      ] = await Promise.all([
        getProfile(uid),
        getAnalytics(uid),
        getEssayHistory(uid),
        getApplications(uid),
      ]);

      setProfile(profileData);

      setPredictionData({
        analytics,
        essays,
        applications,
      });

    } catch (error) {

      console.error(error);

      toast.error(
        "Failed to load your admission profile."
      );

    } finally {

      setLoading(false);

    }

  }

  async function generatePrediction() {

    if (!profile) {

      toast.error("Profile not found.");

      return;

    }

    setGenerating(true);

    try {

      const response = await fetch(

        `${API_BASE_URL}/admission-predictor`,

        {

          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({

            profile,

            essays:
              predictionData.essays,

            resumes:
              predictionData.analytics?.resumes || [],

            applications:
              predictionData.applications,

          }),

        }

      );

      if (!response.ok) {

        throw new Error("Server Error");

      }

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

            overallScore:
              data.overallScore,

            universities:
              data.universities,

            strengths:
              data.strengths,

            weaknesses:
              data.weaknesses,

            missingActivities:
              data.missingActivities,

            roadmap:
              data.roadmap,

            finalVerdict:
              data.finalVerdict,

            predictionVersion: "2.0",

            createdAt:
              serverTimestamp(),

          }

        );

      }

      toast.success(
        "Admission prediction generated successfully!"
      );

    } catch (error) {

      console.error(error);

      toast.error(
        "Failed to generate admission prediction."
      );

    } finally {

      setGenerating(false);

    }

  }
    function getOverallScore() {

    if (aiPrediction?.overallScore) {
      return aiPrediction.overallScore;
    }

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

      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950">

        <LoadingSpinner />

      </div>

    );

  }

  return (

    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-300">

      <div className="max-w-7xl mx-auto p-8">

        {/* Header */}

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">

          <div>

            <h1 className="text-5xl font-bold text-slate-900 dark:text-white">
              🎯 AI Admission Predictor
            </h1>

            <p className="text-slate-600 dark:text-slate-300 mt-3 text-lg">

              Analyze your profile, essays, resumes,
              extracurriculars and applications using
              EduBridgeAI's AI engine.

            </p>

          </div>

          <Button
            onClick={generatePrediction}
            loading={generating}
          >
            🚀 Predict My Chances
          </Button>

        </div>

        {/* Student Profile */}

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 mb-10 transition-colors">

          <h2 className="text-3xl font-bold mb-8 text-slate-900 dark:text-white">
            👤 Student Profile
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

            <div>

              <p className="text-slate-500 dark:text-slate-400">
                Name
              </p>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white">

                {profile?.fullName || "Not Provided"}

              </h3>

            </div>

            <div>

              <p className="text-slate-500 dark:text-slate-400">
                Major
              </p>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white">

                {profile?.major || "Not Provided"}

              </h3>

            </div>

            <div>

              <p className="text-slate-500 dark:text-slate-400">
                Dream University
              </p>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white">

                {profile?.dreamUniversity || "Not Selected"}

              </h3>

            </div>

            <div>

              <p className="text-slate-500 dark:text-slate-400">
                SAT
              </p>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white">

                {profile?.sat || "Not Available"}

              </h3>

            </div>

          </div>

        </div>

        {!aiPrediction && !generating && (

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-16 text-center transition-colors">

            <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">

              Ready for Your AI Evaluation?

            </h2>

            <p className="text-lg max-w-3xl mx-auto text-slate-600 dark:text-slate-300">

              EduBridgeAI will analyze your profile,
              essays, resume history,
              extracurriculars and application tracker
              to estimate your admission chances.

            </p>

          </div>

        )}

        {generating && (

          <div className="my-12">

            <AILoader
              title="Analyzing Your Admission Profile..."
              subtitle="Reviewing academics, essays, activities and university fit..."
            />

          </div>

        )}

        {aiPrediction && (

          <>

            {/* Overall Competitiveness */}

            <div className="grid lg:grid-cols-3 gap-8 mb-10">

              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 flex flex-col items-center transition-colors">

                <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">

                  🏆 Overall Competitiveness

                </h2>

                <div className="relative w-56 h-56">

                  <svg className="w-56 h-56 -rotate-90">

                    <circle
                      cx="112"
                      cy="112"
                      r="90"
                      stroke="#E5E7EB"
                      strokeWidth="15"
                      fill="none"
                    />

                    <circle
                      cx="112"
                      cy="112"
                      r="90"
                      stroke="#2563EB"
                      strokeWidth="15"
                      fill="none"
                      strokeDasharray={565}
                      strokeDashoffset={
                        565 - (565 * overallScore) / 100
                      }
                      strokeLinecap="round"
                    />

                  </svg>

                  <div className="absolute inset-0 flex flex-col justify-center items-center">

                    <h1 className="text-5xl font-bold text-blue-600 dark:text-blue-400">

                      {overallScore}

                    </h1>

                    <p className="text-slate-500 dark:text-slate-400">

                      /100

                    </p>

                  </div>

                </div>

                <p className="mt-8 text-center text-slate-600 dark:text-slate-300">

                  AI evaluation based on your complete application profile.

                </p>

              </div>
                            {/* Admission Chances */}

              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 transition-colors">

                <h2 className="text-3xl font-bold mb-8 text-slate-900 dark:text-white">
                  🎓 Estimated Admission Chances
                </h2>

                {Object.entries({

                  MIT: aiPrediction.universities?.MIT,

                  Harvard:
                    aiPrediction.universities?.Harvard,

                  Stanford:
                    aiPrediction.universities?.Stanford,

                  Princeton:
                    aiPrediction.universities?.Princeton,

                  Cornell:
                    aiPrediction.universities?.Cornell,

                  UIUC:
                    aiPrediction.universities?.UIUC,

                  "Georgia Tech":
                    aiPrediction.universities?.GeorgiaTech,

                }).map(([school, score]) => (

                  <div
                    key={school}
                    className="mb-6"
                  >

                    <div className="flex justify-between mb-2">

                      <span className="font-semibold text-slate-900 dark:text-white">
                        {school}
                      </span>

                      <span className="font-bold text-blue-600 dark:text-blue-400">
                        {score ?? 0}%
                      </span>

                    </div>

                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4">

                      <div
                        className="bg-blue-600 h-4 rounded-full transition-all duration-700"
                        style={{
                          width: `${score ?? 0}%`,
                        }}
                      />

                    </div>

                  </div>

                ))}

              </div>

            </div>

            {/* Strengths & Weaknesses */}

            <div className="grid lg:grid-cols-2 gap-8 mb-10">

              {/* Strengths */}

              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 transition-colors">

                <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">
                  💪 Strengths
                </h2>

                <ul className="space-y-4">

                  {aiPrediction.strengths?.map(
                    (item, index) => (

                      <li
                        key={index}
                        className="flex gap-3"
                      >

                        <span>✅</span>

                        <span className="leading-7 text-slate-700 dark:text-slate-300">
                          {item}
                        </span>

                      </li>

                    )
                  )}

                </ul>

              </div>

              {/* Weaknesses */}

              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 transition-colors">

                <h2 className="text-3xl font-bold text-red-600 dark:text-red-400 mb-6">
                  ⚠ Weaknesses
                </h2>

                <ul className="space-y-4">

                  {aiPrediction.weaknesses?.map(
                    (item, index) => (

                      <li
                        key={index}
                        className="flex gap-3"
                      >

                        <span>⚠️</span>

                        <span className="leading-7 text-slate-700 dark:text-slate-300">
                          {item}
                        </span>

                      </li>

                    )
                  )}

                </ul>

              </div>

            </div>
                        {/* Missing Activities */}

            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 mb-10 transition-colors">

              <h2 className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-6">
                🎯 Missing Extracurriculars
              </h2>

              <ul className="space-y-4">

                {aiPrediction.missingActivities?.map(
                  (item, index) => (

                    <li
                      key={index}
                      className="flex gap-3"
                    >

                      <span>🎯</span>

                      <span className="leading-7 text-slate-700 dark:text-slate-300">
                        {item}
                      </span>

                    </li>

                  )
                )}

              </ul>

            </div>

            {/* Roadmap */}

            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 mb-10 transition-colors">

              <h2 className="text-3xl font-bold text-blue-700 dark:text-blue-400 mb-6">
                🚀 12-Month Improvement Roadmap
              </h2>

              <ol className="space-y-5 list-decimal ml-6 text-slate-700 dark:text-slate-300">

                {aiPrediction.roadmap?.map(
                  (step, index) => (

                    <li
                      key={index}
                      className="leading-8"
                    >
                      {step}
                    </li>

                  )
                )}

              </ol>

            </div>

            {/* Final Verdict */}

            <div
              className="
                bg-green-50
                dark:bg-green-950/30
                border
                border-green-300
                dark:border-green-700
                rounded-2xl
                shadow-lg
                p-8
                mb-10
              "
            >

              <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">
                ⭐ Final Verdict
              </h2>

              <p className="leading-8 text-slate-700 dark:text-slate-300 whitespace-pre-wrap">

                {aiPrediction.finalVerdict}

              </p>

            </div>

            {/* Recommendation */}

            <div className="bg-blue-50 dark:bg-blue-950/30 rounded-2xl p-8 border border-blue-200 dark:border-blue-700">

              <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-400 mb-4">
                💡 EduBridgeAI Recommendation
              </h2>

              <p className="leading-8 text-slate-700 dark:text-slate-300">

                Your admission prediction is an AI estimate based on your
                academics, standardized test scores, essays, extracurricular
                activities, resume, and application history.

                Continue strengthening weak areas, improve your essays,
                participate in meaningful extracurriculars, pursue leadership
                opportunities, and maintain a balanced college list consisting
                of Reach, Target, and Safety universities.

              </p>

            </div>

          </>

        )}

      </div>

    </div>

  );

}