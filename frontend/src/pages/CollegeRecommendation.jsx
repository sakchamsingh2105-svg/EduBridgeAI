import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { auth } from "../firebase";
import { getProfile } from "../services/profileService";
import { saveRecommendation } from "../services/recommendationService";

import AIResultCard from "../components/AIResultCard";
import AILoader from "../components/AILoader";

import { exportPDF } from "../utils/exportPDF";
import API_BASE_URL from "../config";

export default function CollegeRecommendation() {
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState("");

  // Report Information
  const [reportData, setReportData] = useState(null);
  const [saved, setSaved] = useState(false);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const resultRef = useRef(null);

  useEffect(() => {
    loadProfile();
  }, []);

  // ==========================================
  // Load Student Profile
  // ==========================================

  async function loadProfile() {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    try {
      const data = await getProfile(auth.currentUser.uid);
      setProfile(data);
    } catch (error) {
      console.error(error);
      toast.error("Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // Generate AI Recommendation
  // ==========================================

  async function generateRecommendations() {
    if (generating) return;

    if (!profile) {
      toast.error("Please complete your profile first.");
      return;
    }

    setGenerating(true);
    setSaved(false);

    try {
      const response = await fetch(
        `${API_BASE_URL}/CollegeRecommendation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            profile,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Server Error");
      }

      const data = await response.json();

      setRecommendations(data.recommendations);
      setReportData(data);

      await saveRecommendation(
        auth.currentUser.uid,
        data.recommendations,
        profile
      );

      setSaved(true);

      toast.success("Recommendation saved successfully!");

      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 300);
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate recommendations.");
    } finally {
      setGenerating(false);
    }
  }

  // ==========================================
  // Copy Report
  // ==========================================

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(recommendations);
      toast.success("Report copied to clipboard!");
    } catch {
      toast.error("Failed to copy report.");
    }
  }

  // ==========================================
  // Export PDF
  // ==========================================

  // ==========================================
// Export PDF
// ==========================================

async function downloadPDF() {
  try {
    await exportPDF(
      "Personalized University Recommendations",
      recommendations
    );

    toast.success("PDF downloaded!");
  } catch (error) {
    console.error(error);
    toast.error("Failed to export PDF.");
  }
}
  // ==========================================
  // Loading Screen
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">

          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-6"></div>

          <h1 className="text-3xl font-bold text-blue-700">
            Loading Profile...
          </h1>

          <p className="text-gray-500 mt-2">
            Please wait while we load your information.
          </p>

        </div>
      </div>
    );
  }

  return (
    <>
      {generating && <AILoader />}

      <div className="min-h-screen bg-slate-100 p-8">

        <div className="max-w-7xl mx-auto">
          {/* ================= HEADER ================= */}

<div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-10">

  <div>

    <h1 className="text-5xl font-bold text-blue-700">
      🎓 AI College Recommendation
    </h1>

    <p className="text-gray-500 mt-3 text-lg">
      Discover universities, scholarships and admission strategies
      personalized to your academic profile.
    </p>

  </div>

  <div className="flex flex-wrap gap-3">

    <button
      onClick={generateRecommendations}
      disabled={generating}
      className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-8 py-4 rounded-xl font-bold transition"
    >
      {generating ? "Generating..." : "Generate AI Report"}
    </button>

    {recommendations && (
      <>
        <button
          onClick={copyReport}
          className="bg-slate-700 hover:bg-slate-800 text-white px-6 py-4 rounded-xl font-bold"
        >
          📋 Copy
        </button>

       <button
  onClick={downloadPDF}
  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold"
>
  📄 Export PDF
</button>
      </>
    )}

  </div>

</div>

{/* ================= STUDENT PROFILE ================= */}

<div className="bg-white rounded-3xl shadow-xl p-8 mb-10">

  <div className="flex justify-between items-center mb-8">

    <div>

      <h2 className="text-3xl font-bold">
        Student Profile
      </h2>

      <p className="text-gray-500 mt-2">
        Information used by AI to build your personalized admission report.
      </p>

    </div>

    <span className="bg-blue-100 text-blue-700 px-5 py-2 rounded-full font-bold">
      AI Ready
    </span>

  </div>

  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

    <div className="bg-slate-50 rounded-2xl p-5">
      <p className="text-gray-500 text-sm">Full Name</p>
      <h3 className="text-xl font-bold mt-2">
        {profile?.fullName || "Not Set"}
      </h3>
    </div>

    <div className="bg-slate-50 rounded-2xl p-5">
      <p className="text-gray-500 text-sm">Major</p>
      <h3 className="text-xl font-bold mt-2">
        {profile?.major || "Not Set"}
      </h3>
    </div>

    <div className="bg-slate-50 rounded-2xl p-5">
      <p className="text-gray-500 text-sm">Academic Percentage</p>
      <h3 className="text-xl font-bold mt-2">
        {profile?.percentage || "Not Set"}
      </h3>
    </div>

    <div className="bg-slate-50 rounded-2xl p-5">
      <p className="text-gray-500 text-sm">SAT Score</p>
      <h3 className="text-xl font-bold mt-2">
        {profile?.sat || "Not Provided"}
      </h3>
    </div>

    <div className="bg-slate-50 rounded-2xl p-5">
      <p className="text-gray-500 text-sm">Dream University</p>
      <h3 className="text-xl font-bold mt-2">
        {profile?.dreamUniversity || "Not Set"}
      </h3>
    </div>

    <div className="bg-slate-50 rounded-2xl p-5">
      <p className="text-gray-500 text-sm">Country</p>
      <h3 className="text-xl font-bold mt-2">
        {profile?.country || "Not Set"}
      </h3>
    </div>

    <div className="bg-slate-50 rounded-2xl p-5">
      <p className="text-gray-500 text-sm">Family Income</p>
      <h3 className="text-xl font-bold mt-2">
        {profile?.income || "Not Set"}
      </h3>
    </div>

    <div className="bg-slate-50 rounded-2xl p-5">
      <p className="text-gray-500 text-sm">Financial Aid</p>
      <h3 className="text-xl font-bold mt-2">
        {profile?.financialAid || "Not Specified"}
      </h3>
    </div>

  </div>

</div>
{/* ================= AI DASHBOARD ================= */}

<div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6 mb-10">

  <div className="bg-blue-50 rounded-2xl p-6">
    <p className="text-gray-500 text-sm">
      Admission Score
    </p>

    <h2 className="text-4xl font-bold text-blue-700 mt-2">
      {profile?.sat
        ? Math.min(
            100,
            Math.round(
              Number(profile.sat) / 16 +
              Number(profile.percentage || 70) / 3
            )
          )
        : Math.min(
            100,
            Math.round(Number(profile?.percentage || 70))
          )}
      %
    </h2>
  </div>

  <div className="bg-green-50 rounded-2xl p-6">
    <p className="text-gray-500 text-sm">
      Universities
    </p>

    <h2 className="text-4xl font-bold text-green-700 mt-2">
      15+
    </h2>
  </div>

  <div className="bg-purple-50 rounded-2xl p-6">
    <p className="text-gray-500 text-sm">
      Scholarships
    </p>

    <h2 className="text-4xl font-bold text-purple-700 mt-2">
      10+
    </h2>
  </div>

  <div className="bg-orange-50 rounded-2xl p-6">
    <p className="text-gray-500 text-sm">
      AI Confidence
    </p>

    <h2 className="text-4xl font-bold text-orange-600 mt-2">
      98%
    </h2>
  </div>

</div>

{/* ================= REPORT ================= */}

{recommendations && (

<div
  id="recommendation-report"
  ref={resultRef}
  className="space-y-8"
>

  <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-3xl p-8">

    <h2 className="text-4xl font-bold">
      🎓 Personalized Admission Report
    </h2>

    <p className="mt-3 text-blue-100 text-lg">
      Generated using your academic profile,
      intended major, financial background,
      extracurricular activities and career goals.
    </p>

  </div>

  <div className="bg-white rounded-3xl shadow-xl p-8">

    <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

      <div>

        <h2 className="text-3xl font-bold">
          AI Recommendation Report
        </h2>

        <p className="text-gray-500 mt-2">
          Personalized universities, scholarships
          and admission roadmap.
        </p>

      </div>

      <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold">
        {saved ? "Saved ✓" : "Generated"}
      </span>

    </div>

    <AIResultCard
      title="🎯 Personalized University Recommendations"
      subtitle="Reach • Target • Safety • Scholarships • Roadmap"
      content={recommendations}
    />

  </div>

</div>

)}
{/* ================= EMPTY STATE ================= */}

{!recommendations && (

<div className="space-y-10">

  <div className="bg-white rounded-3xl shadow-xl p-16 text-center">

    <div className="text-8xl mb-8">
      🤖
    </div>

    <h2 className="text-5xl font-bold text-gray-800">
      Ready to Discover Your Dream Universities?
    </h2>

    <p className="text-gray-500 text-lg mt-6 max-w-4xl mx-auto leading-8">

      Our AI analyzes your academics,
      standardized test scores,
      extracurricular activities,
      intended major,
      financial background,
      career goals,
      and university preferences to create a complete
      admission strategy.

    </p>

    <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8 mt-14">

      <div className="bg-blue-50 rounded-3xl p-8">

        <div className="text-5xl mb-4">🎓</div>

        <h3 className="text-2xl font-bold mb-3">
          Best Universities
        </h3>

        <p className="text-gray-600">
          Reach, Target and Safety universities
          personalized for your profile.
        </p>

      </div>

      <div className="bg-green-50 rounded-3xl p-8">

        <div className="text-5xl mb-4">💰</div>

        <h3 className="text-2xl font-bold mb-3">
          Scholarships
        </h3>

        <p className="text-gray-600">
          Find scholarships based on your
          academics, country and income.
        </p>

      </div>

      <div className="bg-purple-50 rounded-3xl p-8">

        <div className="text-5xl mb-4">📈</div>

        <h3 className="text-2xl font-bold mb-3">
          Admission Chances
        </h3>

        <p className="text-gray-600">
          Estimate your admission probability
          for every university.
        </p>

      </div>

      <div className="bg-orange-50 rounded-3xl p-8">

        <div className="text-5xl mb-4">🚀</div>

        <h3 className="text-2xl font-bold mb-3">
          Improvement Plan
        </h3>

        <p className="text-gray-600">
          Get personalized steps to build a
          stronger application.
        </p>

      </div>

    </div>

    <button
      onClick={generateRecommendations}
      disabled={generating}
      className="mt-14 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold text-xl px-12 py-5 rounded-2xl transition"
    >
      {generating
        ? "Generating AI Report..."
        : "Generate My AI Report"}
    </button>

  </div>

  {/* ================= WHY EDUBRIDGE AI ================= */}

  <div className="grid lg:grid-cols-3 gap-8">

    <div className="bg-white rounded-3xl shadow-lg p-8">

      <h3 className="text-2xl font-bold mb-5">
        🎯 Personalized
      </h3>

      <p className="text-gray-600 leading-8">
        Recommendations are generated specifically
        for your profile instead of generic rankings.
      </p>

    </div>

    <div className="bg-white rounded-3xl shadow-lg p-8">

      <h3 className="text-2xl font-bold mb-5">
        ⚡ AI Powered
      </h3>

      <p className="text-gray-600 leading-8">
        Powered by advanced AI models that analyze
        academics, finances and career goals.
      </p>

    </div>

    <div className="bg-white rounded-3xl shadow-lg p-8">

      <h3 className="text-2xl font-bold mb-5">
        📚 Complete Roadmap
      </h3>

      <p className="text-gray-600 leading-8">
        Universities, scholarships, admission chances
        and next steps in one report.
      </p>

    </div>

  </div>

</div>

)}

{/* ================= AI INSIGHTS ================= */}

<div className="mt-10 grid lg:grid-cols-2 gap-8">

  <div className="bg-blue-50 rounded-3xl p-8">

    <h2 className="text-2xl font-bold mb-6">
      💡 AI Tips
    </h2>

    <ul className="space-y-4 text-gray-700 leading-7">

      <li>✅ Apply to Reach, Target and Safety colleges.</li>

      <li>✅ Build leadership-based extracurricular activities.</li>

      <li>✅ Improve your essays with authentic storytelling.</li>

      <li>✅ Ask teachers early for recommendation letters.</li>

      <li>✅ Improve SAT/ACT if your target colleges expect higher scores.</li>

      <li>✅ Apply for scholarships as early as possible.</li>

    </ul>

  </div>

  <div className="bg-green-50 rounded-3xl p-8">

    <h2 className="text-2xl font-bold mb-6">
      🚀 Next Steps
    </h2>

    <div className="space-y-5">

      <div className="flex gap-4 items-center">
        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
          1
        </div>
        <p>Review every recommended university.</p>
      </div>

      <div className="flex gap-4 items-center">
        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
          2
        </div>
        <p>Research scholarships that match your profile.</p>
      </div>

      <div className="flex gap-4 items-center">
        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
          3
        </div>
        <p>Strengthen weak areas highlighted by AI.</p>
      </div>

      <div className="flex gap-4 items-center">
        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
          4
        </div>
        <p>Save this report for your application journey.</p>
      </div>

    </div>

  </div>

</div>
{/* ================= DISCLAIMER ================= */}

<div className="mt-10 bg-yellow-50 border-l-4 border-yellow-500 rounded-2xl p-6">

  <h3 className="text-xl font-bold mb-3">
    ⚠ AI Recommendation Disclaimer
  </h3>

  <p className="text-gray-700 leading-8">

    These recommendations are generated using Artificial Intelligence
    based on the information you provide. They should be considered
    guidance rather than guaranteed admission outcomes. Final admission
    decisions depend on your essays, recommendation letters, academic
    record, standardized test scores, extracurricular achievements and
    the university's holistic review process.

  </p>

</div>

{/* ================= FOOTER ================= */}

<div className="mt-12 bg-slate-900 text-white rounded-3xl p-10 text-center">

  <h2 className="text-3xl font-bold mb-3">
    EduBridgeAI
  </h2>

  <p className="text-gray-300 max-w-3xl mx-auto leading-8">

    Helping students discover the best universities,
    scholarships and admission strategies using
    Artificial Intelligence.

  </p>

  <div className="mt-8 flex flex-wrap justify-center gap-6 text-gray-400">

    <span>🎓 College Recommendations</span>

    <span>💰 Scholarships</span>

    <span>📈 Admission Analytics</span>

    <span>🤖 AI Guidance</span>

  </div>

</div>

</div>
</div>

</>
);

}