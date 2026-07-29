import { useEffect, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { auth } from "../firebase";
import { getProfile } from "../services/profileService";
import { saveUniversityComparison } from "../services/universityComparisonService";

import API_BASE_URL from "../config";
import { exportPDF } from "../utils/exportPDF";
import AILoader from "../components/AILoader";

const universities = [
  "MIT",
  "Harvard",
  "Stanford",
  "Princeton",
  "Cornell",
  "UIUC",
  "Georgia Tech",
];

export default function UniversityCompare() {
  const resultRef = useRef(null);

  const [profile, setProfile] = useState(null);

  const [left, setLeft] = useState("MIT");
  const [right, setRight] = useState("Stanford");

  const [comparison, setComparison] = useState(null);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingComparison, setLoadingComparison] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      if (!auth.currentUser) {
        setLoadingProfile(false);
        return;
      }

      const data = await getProfile(auth.currentUser.uid);
      setProfile(data);
    } catch (error) {
      console.error(error);
      toast.error("Unable to load profile.");
    } finally {
      setLoadingProfile(false);
    }
  }

  async function compareUniversities() {
    try {
      if (left === right) {
        toast.error("Please choose two different universities.");
        return;
      }

      setLoadingComparison(true);

      const response = await axios.post(
        `${API_BASE_URL}/university-comparison`,
        {
          university1: left,
          university2: right,
          profile,
        }
      );

      console.log("University Comparison");
      console.log(response.data);

      if (
        !response.data ||
        !response.data.comparison ||
        !response.data.fitScore
      ) {
        throw new Error("Invalid AI response.");
      }

      setComparison(response.data);

      if (auth.currentUser) {
        await saveUniversityComparison(auth.currentUser.uid, {
          university1: left,
          university2: right,
          profile,
          ...response.data,
        });
      }

      toast.success("Comparison generated successfully.");

      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
        });
      }, 300);
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.error ||
          error.message ||
          "Comparison failed."
      );
    } finally {
      setLoadingComparison(false);
    }
  }

  async function copyComparison() {
    try {
      if (!comparison) {
        toast.error("Nothing to copy.");
        return;
      }

      await navigator.clipboard.writeText(
        JSON.stringify(comparison, null, 2)
      );

      toast.success("Comparison copied.");
    } catch (err) {
      console.error(err);
      toast.error("Copy failed.");
    }
  }

  async function downloadPDF() {
    try {
      if (!comparison) {
        toast.error("Nothing to export.");
        return;
      }

      await exportPDF(
        "university-report",
        `University-Comparison-${left}-vs-${right}`
      );

      toast.success("PDF exported successfully.");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Unable to export PDF.");
    }
  }

  function renderValue(field, university) {
    return (
      comparison?.comparison?.[field]?.[university] ??
      "Not Available"
    );
  }

  function renderRow(title, field) {
    return (
      <tr className="border-b border-slate-200 dark:border-slate-700">
        <td className="p-4 font-semibold text-slate-700 dark:text-slate-200">
          {title}
        </td>

        <td className="p-4 text-slate-700 dark:text-slate-300">
          {renderValue(field, left)}
        </td>

        <td className="p-4 text-slate-700 dark:text-slate-300">
          {renderValue(field, right)}
        </td>
      </tr>
    );
  }

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex justify-center items-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-6" />

          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
            Loading Profile...
          </h1>
        </div>
      </div>
    );
  }

  return (
    <>
      {loadingComparison && <AILoader />}

      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto p-8">

          <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl shadow-xl p-10 text-white mb-10">

            <h1 className="text-5xl font-bold">
              🏛 AI University Comparison
            </h1>

            <p className="mt-4 text-blue-100 text-lg">
              Compare universities with AI and discover which one best
              matches your academic profile, career goals and financial
              background.
            </p>

          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 mb-10">

            <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-8">
              Select Universities
            </h2>

            <div className="grid md:grid-cols-2 gap-6">

              <select
                value={left}
                onChange={(e) => setLeft(e.target.value)}
                className="border dark:border-slate-700 rounded-xl p-4 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
              >
                {universities.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>

              <select
                value={right}
                onChange={(e) => setRight(e.target.value)}
                className="border dark:border-slate-700 rounded-xl p-4 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
              >
                {universities.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>

            </div>

            <button
              onClick={compareUniversities}
              disabled={loadingComparison}
              className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold transition"
            >
              {loadingComparison
                ? "Comparing..."
                : "Compare Universities"}
            </button>
                        {!comparison && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-16 text-center transition-colors">

                <div className="text-8xl mb-8">
                  🏛
                </div>

                <h2 className="text-4xl font-bold text-slate-800 dark:text-white">
                  Ready to Compare Universities?
                </h2>

                <p className="text-slate-600 dark:text-slate-400 mt-6 max-w-3xl mx-auto leading-8">
                  EduBridgeAI compares academics,
                  admission difficulty,
                  research,
                  campus life,
                  career opportunities,
                  tuition,
                  scholarships,
                  and your personal profile
                  to recommend the better university.
                </p>

              </div>
            )}

            {comparison && (

              <div
                id="university-report"
                ref={resultRef}
                className="space-y-8"
              >

                <div className="flex flex-wrap gap-4">

                  <button
                    onClick={copyComparison}
                    className="bg-slate-700 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-bold transition"
                  >
                    📋 Copy Report
                  </button>

                  <button
                    onClick={downloadPDF}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold transition"
                  >
                    📄 Export PDF
                  </button>

                </div>

                <div className="grid lg:grid-cols-3 gap-8">

                  <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 overflow-x-auto transition-colors">

                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-8">
                      📊 University Comparison
                    </h2>

                    <table className="w-full">

                      <thead>

                        <tr className="border-b border-slate-200 dark:border-slate-700">

                          <th className="p-4 text-left text-slate-800 dark:text-white">
                            Metric
                          </th>

                          <th className="p-4 text-left text-blue-600">
                            {left}
                          </th>

                          <th className="p-4 text-left text-purple-600">
                            {right}
                          </th>

                        </tr>

                      </thead>

                      <tbody>

                        {renderRow("Acceptance Rate", "acceptanceRate")}

                        {renderRow("SAT Range", "satRange")}

                        {renderRow("Annual Tuition", "tuition")}

                        {renderRow("Computer Science", "computerScience")}

                        {renderRow("Research Opportunities", "research")}

                        {renderRow("Entrepreneurship", "entrepreneurship")}

                        {renderRow("Campus Culture", "campusCulture")}

                      </tbody>

                    </table>

                  </div>

                  <div className="space-y-6">

                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                      <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-8">
                        🎯 AI Fit Scores
                      </h2>

                      <div className="mb-8">

                        <h3 className="font-bold text-blue-600">
                          {left}
                        </h3>

                        <div className="w-full h-5 bg-slate-200 dark:bg-slate-700 rounded-full mt-4">

                          <div
                            className="h-5 rounded-full bg-blue-600 transition-all duration-700"
                            style={{
                              width: `${comparison?.fitScore?.[left] ?? 0}%`,
                            }}
                          />

                        </div>

                        <p className="mt-3 font-bold text-slate-700 dark:text-white">
                          {comparison?.fitScore?.[left] ?? 0}/100
                        </p>

                      </div>

                      <div>

                        <h3 className="font-bold text-purple-600">
                          {right}
                        </h3>

                        <div className="w-full h-5 bg-slate-200 dark:bg-slate-700 rounded-full mt-4">

                          <div
                            className="h-5 rounded-full bg-purple-600 transition-all duration-700"
                            style={{
                              width: `${comparison?.fitScore?.[right] ?? 0}%`,
                            }}
                          />

                        </div>

                        <p className="mt-3 font-bold text-slate-700 dark:text-white">
                          {comparison?.fitScore?.[right] ?? 0}/100
                        </p>

                      </div>

                    </div>

                    <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-3xl shadow-xl text-white p-8">

                      <h2 className="text-2xl font-bold">
                        🏆 AI Winner
                      </h2>

                      <h1 className="text-4xl font-bold mt-6">
                        {comparison?.winner || "No Recommendation"}
                      </h1>

                    </div>

                  </div>

                </div>

                {/* ================= PROS ================= */}

                <div className="grid lg:grid-cols-2 gap-8">

                  <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <h2 className="text-3xl font-bold text-green-700 mb-8">
                      ✅ Advantages
                    </h2>

                    <div className="grid md:grid-cols-2 gap-8">

                      <div>

                        <h3 className="text-2xl font-bold text-blue-600 mb-5">
                          {left}
                        </h3>

                        <ul className="space-y-4">

                          {(comparison?.pros?.[left] || []).length > 0 ? (

                            comparison.pros[left].map((item, index) => (
                              <li
                                key={index}
                                className="text-slate-700 dark:text-slate-300"
                              >
                                ✅ {item}
                              </li>
                            ))

                          ) : (

                            <li className="text-slate-500 dark:text-slate-400">
                              No information available.
                            </li>

                          )}

                        </ul>

                      </div>
                                            <div>

                        <h3 className="text-2xl font-bold text-purple-600 mb-5">
                          {right}
                        </h3>

                        <ul className="space-y-4">

                          {(comparison?.pros?.[right] || []).length > 0 ? (

                            comparison.pros[right].map((item, index) => (
                              <li
                                key={index}
                                className="text-slate-700 dark:text-slate-300"
                              >
                                ✅ {item}
                              </li>
                            ))

                          ) : (

                            <li className="text-slate-500 dark:text-slate-400">
                              No information available.
                            </li>

                          )}

                        </ul>

                      </div>

                    </div>

                  </div>

                  {/* ================= CONS ================= */}

                  <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <h2 className="text-3xl font-bold text-red-600 mb-8">
                      ❌ Disadvantages
                    </h2>

                    <div className="grid md:grid-cols-2 gap-8">

                      <div>

                        <h3 className="text-2xl font-bold text-blue-600 mb-5">
                          {left}
                        </h3>

                        <ul className="space-y-4">

                          {(comparison?.cons?.[left] || []).length > 0 ? (

                            comparison.cons[left].map((item, index) => (
                              <li
                                key={index}
                                className="text-slate-700 dark:text-slate-300"
                              >
                                ❌ {item}
                              </li>
                            ))

                          ) : (

                            <li className="text-slate-500 dark:text-slate-400">
                              No information available.
                            </li>

                          )}

                        </ul>

                      </div>

                      <div>

                        <h3 className="text-2xl font-bold text-purple-600 mb-5">
                          {right}
                        </h3>

                        <ul className="space-y-4">

                          {(comparison?.cons?.[right] || []).length > 0 ? (

                            comparison.cons[right].map((item, index) => (
                              <li
                                key={index}
                                className="text-slate-700 dark:text-slate-300"
                              >
                                ❌ {item}
                              </li>
                            ))

                          ) : (

                            <li className="text-slate-500 dark:text-slate-400">
                              No information available.
                            </li>

                          )}

                        </ul>

                      </div>

                    </div>

                  </div>

                </div>

                {/* ================= BEST FOR ================= */}

                <div className="grid lg:grid-cols-2 gap-8">

                  <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-8">
                      🎯 Best Fit For
                    </h2>

                    <div className="space-y-8">

                      <div>

                        <h3 className="text-2xl font-bold text-blue-600">
                          {left}
                        </h3>

                        <p className="mt-4 leading-8 text-slate-700 dark:text-slate-300">

                          {comparison?.bestFor?.[left] ||
                            "No recommendation available."}

                        </p>

                      </div>

                      <div>

                        <h3 className="text-2xl font-bold text-purple-600">
                          {right}
                        </h3>

                        <p className="mt-4 leading-8 text-slate-700 dark:text-slate-300">

                          {comparison?.bestFor?.[right] ||
                            "No recommendation available."}

                        </p>

                      </div>

                    </div>

                  </div>

                  <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl shadow-xl text-white p-8">

                    <h2 className="text-3xl font-bold mb-8">
                      🤖 Personalized Recommendation
                    </h2>

                    <div className="leading-8 whitespace-pre-wrap text-blue-100">

                      {comparison?.recommendation ||
                        "EduBridgeAI could not generate a personalized recommendation for these universities."}

                    </div>

                  </div>

                </div>

                {/* ================= MATCH SUMMARY ================= */}

                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                  <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-8">
                    📈 Match Summary
                  </h2>

                  <div className="grid md:grid-cols-2 gap-8">

                    <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-6">

                      <h3 className="text-xl font-bold text-blue-600 mb-4">
                        {left}
                      </h3>

                      <p className="text-slate-700 dark:text-slate-300">

                        AI Fit Score:

                        <span className="font-bold ml-2">

                          {comparison?.fitScore?.[left] ?? 0}/100

                        </span>

                      </p>

                    </div>

                    <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-6">

                      <h3 className="text-xl font-bold text-purple-600 mb-4">
                        {right}
                      </h3>

                      <p className="text-slate-700 dark:text-slate-300">

                        AI Fit Score:

                        <span className="font-bold ml-2">

                          {comparison?.fitScore?.[right] ?? 0}/100

                        </span>

                      </p>

                    </div>

                  </div>

                </div>
                                {/* ================= AI INSIGHTS ================= */}

                <div className="grid lg:grid-cols-2 gap-8">

                  <div className="bg-blue-50 dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <h2 className="text-3xl font-bold text-blue-700 mb-8">
                      💡 AI Insights
                    </h2>

                    <ul className="space-y-5 text-slate-700 dark:text-slate-300 leading-8">

                      <li>
                        ✅ Compare admission difficulty instead of only rankings.
                      </li>

                      <li>
                        ✅ Research opportunities often matter more than prestige.
                      </li>

                      <li>
                        ✅ Financial aid can dramatically reduce total cost.
                      </li>

                      <li>
                        ✅ Campus culture should match your personality.
                      </li>

                      <li>
                        ✅ Internship opportunities are extremely important for Computer Science.
                      </li>

                      <li>
                        ✅ Undergraduate research can strengthen graduate school applications.
                      </li>

                      <li>
                        ✅ Strong alumni networks often improve internship opportunities.
                      </li>

                      <li>
                        ✅ Consider location, weather and living expenses before deciding.
                      </li>

                    </ul>

                  </div>

                  <div className="bg-green-50 dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <h2 className="text-3xl font-bold text-green-700 mb-8">
                      🚀 Suggested Next Steps
                    </h2>

                    <div className="space-y-6">

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          1
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Visit the official websites of both universities.
                        </p>

                      </div>

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          2
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Compare scholarships and financial aid packages.
                        </p>

                      </div>

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          3
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Review Computer Science curriculum and research labs.
                        </p>

                      </div>

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          4
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Compare internship placement statistics.
                        </p>

                      </div>

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          5
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Save this comparison to revisit while preparing your college list.
                        </p>

                      </div>

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          6
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Schedule virtual campus tours before making your final decision.
                        </p>

                      </div>

                    </div>

                  </div>

                </div>

                {/* ================= DISCLAIMER ================= */}

                <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded-3xl p-8 transition-colors">

                  <h2 className="text-2xl font-bold mb-4 text-yellow-700 dark:text-yellow-300">
                    ⚠ AI Disclaimer
                  </h2>

                  <p className="leading-8 text-slate-700 dark:text-slate-300">

                    This comparison is generated using Artificial Intelligence
                    together with publicly available university information.

                    Tuition, rankings, acceptance rates, scholarships,
                    and admission policies may change every year.

                  </p>

                  <p className="leading-8 mt-5 text-slate-700 dark:text-slate-300">

                    Always verify information using the official university
                    website before making final admission decisions.

                  </p>

                </div>
                                {/* ================= QUICK ACTIONS ================= */}

                <div className="grid md:grid-cols-3 gap-6">

                  <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <div className="text-5xl mb-5">
                      🎓
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                      Admission Ready
                    </h3>

                    <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
                      Compare universities based on your academic profile
                      instead of relying only on rankings.
                    </p>

                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <div className="text-5xl mb-5">
                      💰
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                      Financial Planning
                    </h3>

                    <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
                      Compare tuition, scholarships and financial aid
                      opportunities before finalizing your applications.
                    </p>

                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <div className="text-5xl mb-5">
                      🚀
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                      Career Growth
                    </h3>

                    <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
                      Focus on research, internships, alumni network and
                      career outcomes—not just prestige.
                    </p>

                  </div>

                </div>

              </div>
            )}

          </div>

          {/* ================= FOOTER ================= */}

          <div className="mt-12 bg-slate-900 rounded-3xl p-10 text-center text-white">

            <h2 className="text-3xl font-bold">
              EduBridgeAI University Comparison
            </h2>

            <p className="mt-5 max-w-3xl mx-auto text-slate-300 leading-8">

              Compare universities intelligently using Artificial
              Intelligence.

              Analyze academics, tuition, scholarships,
              campus culture, research strength,
              career opportunities and admission fit
              to make smarter application decisions.

            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-6">

              <span className="px-5 py-2 rounded-full bg-slate-800">
                🏛 University Comparison
              </span>

              <span className="px-5 py-2 rounded-full bg-slate-800">
                🎓 Admission Strategy
              </span>

              <span className="px-5 py-2 rounded-full bg-slate-800">
                💰 Scholarships
              </span>

              <span className="px-5 py-2 rounded-full bg-slate-800">
                🤖 AI Guidance
              </span>

            </div>

          </div>

        </div>

      </div>

    </>
  );
}
