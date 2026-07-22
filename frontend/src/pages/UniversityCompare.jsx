import { useEffect, useState } from "react";
import axios from "axios";

import { auth } from "../firebase";
import { getProfile } from "../services/profileService";
import { saveUniversityComparison } from "../services/universityComparisonService";
import API_BASE_URL from "../config";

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
  const [profile, setProfile] = useState(null);

  const [left, setLeft] = useState("MIT");
  const [right, setRight] = useState("Stanford");

  const [comparison, setComparison] = useState(null);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      if (!auth.currentUser) return;

      const data = await getProfile(auth.currentUser.uid);

      setProfile(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function compareUniversities() {
    try {
      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/university-compare`,
        {
          university1: left,
          university2: right,
          profile,
        }
      );

      setComparison(response.data);

      // Save comparison to Firestore
      if (auth.currentUser) {
        await saveUniversityComparison(auth.currentUser.uid, {
          university1: left,
          university2: right,
          profile,
          ...response.data,
        });

        console.log("✅ University comparison saved.");
      }
    } catch (error) {
      console.error(error);
      alert("Comparison failed.");
    } finally {
      setLoading(false);
    }
  }

  function renderRow(title, field) {
    return (
      <tr className="border-b">
        <td className="p-4 font-semibold">{title}</td>

        <td className="p-4">
          {comparison.comparison[field][left]}
        </td>

        <td className="p-4">
          {comparison.comparison[field][right]}
        </td>
      </tr>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-7xl mx-auto">

        <h1 className="text-5xl font-bold text-blue-700">
          🏛 AI University Comparison
        </h1>

        <p className="text-gray-600 mt-3 mb-10">
          Compare two universities using AI and receive a
          personalized recommendation based on your profile.
        </p>

        <div className="grid md:grid-cols-2 gap-6">

          <select
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            className="border rounded-xl p-4"
          >
            {universities.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>

          <select
            value={right}
            onChange={(e) => setRight(e.target.value)}
            className="border rounded-xl p-4"
          >
            {universities.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>

        </div>

        <button
          onClick={compareUniversities}
          disabled={loading}
          className="mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold"
        >
          {loading
            ? "Comparing..."
            : "Compare Universities"}
        </button>
                {!comparison && (
          <div className="mt-12 bg-white rounded-2xl shadow-lg p-12 text-center">
            <h2 className="text-3xl font-bold">
              Ready to Compare?
            </h2>

            <p className="text-gray-600 mt-4">
              Select two universities and let AI compare them based on
              academics, admissions, campus culture and your personal
              profile.
            </p>
          </div>
        )}

        {comparison && (
          <>
            <div className="mt-10 grid lg:grid-cols-3 gap-8">

              <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-8 overflow-x-auto">

                <h2 className="text-3xl font-bold mb-8">
                  📊 University Comparison
                </h2>

                <table className="w-full">

                  <thead>
                    <tr className="border-b">
                      <th className="p-4 text-left">
                        Metric
                      </th>

                      <th className="p-4 text-left text-blue-700">
                        {left}
                      </th>

                      <th className="p-4 text-left text-purple-700">
                        {right}
                      </th>
                    </tr>
                  </thead>

                  <tbody>

                    {renderRow(
                      "Acceptance Rate",
                      "acceptanceRate"
                    )}

                    {renderRow(
                      "SAT Range",
                      "satRange"
                    )}

                    {renderRow(
                      "Tuition",
                      "tuition"
                    )}

                    {renderRow(
                      "Computer Science",
                      "computerScience"
                    )}

                    {renderRow(
                      "Research",
                      "research"
                    )}

                    {renderRow(
                      "Entrepreneurship",
                      "entrepreneurship"
                    )}

                    {renderRow(
                      "Campus Culture",
                      "campusCulture"
                    )}

                  </tbody>

                </table>

              </div>

              <div className="space-y-6">

                <div className="bg-white rounded-3xl shadow-xl p-8">

                  <h2 className="text-2xl font-bold mb-6">
                    🎯 AI Fit Scores
                  </h2>

                  <div className="mb-8">

                    <h3 className="font-semibold text-lg">
                      {left}
                    </h3>

                    <div className="w-full bg-gray-200 rounded-full h-5 mt-3">

                      <div
                        className="bg-blue-600 h-5 rounded-full"
                        style={{
                          width: `${comparison.fitScore[left]}%`,
                        }}
                      />

                    </div>

                    <p className="mt-2 font-bold">
                      {comparison.fitScore[left]}/100
                    </p>

                  </div>

                  <div>

                    <h3 className="font-semibold text-lg">
                      {right}
                    </h3>

                    <div className="w-full bg-gray-200 rounded-full h-5 mt-3">

                      <div
                        className="bg-purple-600 h-5 rounded-full"
                        style={{
                          width: `${comparison.fitScore[right]}%`,
                        }}
                      />

                    </div>

                    <p className="mt-2 font-bold">
                      {comparison.fitScore[right]}/100
                    </p>

                  </div>

                </div>

                <div className="bg-green-50 rounded-3xl shadow-xl border border-green-300 p-8">

                  <h2 className="text-2xl font-bold text-green-700">
                    🏆 Winner
                  </h2>

                  <h1 className="text-4xl font-bold mt-6">
                    {comparison.winner}
                  </h1>

                </div>

              </div>

            </div>

            <div className="grid lg:grid-cols-2 gap-8 mt-10">

              <div className="bg-white rounded-3xl shadow-xl p-8">

                <h2 className="text-3xl font-bold text-green-700 mb-6">
                  ✅ Pros
                </h2>

                <div className="grid md:grid-cols-2 gap-8">

                  <div>

                    <h3 className="text-xl font-bold mb-4">
                      {left}
                    </h3>

                    <ul className="space-y-3">

                      {comparison.pros[left].map((item, index) => (
                        <li key={index}>
                          ✅ {item}
                        </li>
                      ))}

                    </ul>

                  </div>

                  <div>

                    <h3 className="text-xl font-bold mb-4">
                      {right}
                    </h3>

                    <ul className="space-y-3">

                      {comparison.pros[right].map((item, index) => (
                        <li key={index}>
                          ✅ {item}
                        </li>
                      ))}

                    </ul>

                  </div>

                </div>

              </div>

              <div className="bg-white rounded-3xl shadow-xl p-8">

                <h2 className="text-3xl font-bold text-red-600 mb-6">
                  ❌ Cons
                </h2>

                <div className="grid md:grid-cols-2 gap-8">

                  <div>

                    <h3 className="text-xl font-bold mb-4">
                      {left}
                    </h3>

                    <ul className="space-y-3">

                      {comparison.cons[left].map((item, index) => (
                        <li key={index}>
                          ❌ {item}
                        </li>
                      ))}

                    </ul>

                  </div>

                  <div>

                    <h3 className="text-xl font-bold mb-4">
                      {right}
                    </h3>

                    <ul className="space-y-3">

                      {comparison.cons[right].map((item, index) => (
                        <li key={index}>
                          ❌ {item}
                        </li>
                      ))}

                    </ul>

                  </div>

                </div>

              </div>

            </div>

            <div className="grid lg:grid-cols-2 gap-8 mt-10">

              <div className="bg-white rounded-3xl shadow-xl p-8">

                <h2 className="text-3xl font-bold mb-6">
                  🎯 Best For
                </h2>

                <div className="space-y-8">

                  <div>

                    <h3 className="text-2xl font-bold text-blue-700">
                      {left}
                    </h3>

                    <p className="mt-3 text-gray-700 leading-7">
                      {comparison.bestFor[left]}
                    </p>

                  </div>

                  <div>

                    <h3 className="text-2xl font-bold text-purple-700">
                      {right}
                    </h3>

                    <p className="mt-3 text-gray-700 leading-7">
                      {comparison.bestFor[right]}
                    </p>

                  </div>

                </div>

              </div>

              <div className="bg-blue-50 rounded-3xl shadow-xl border border-blue-300 p-8">

                <h2 className="text-3xl font-bold text-blue-700 mb-6">
                  🤖 Personalized Recommendation
                </h2>

                <p className="text-lg leading-8 whitespace-pre-wrap">
                  {comparison.recommendation}
                </p>

              </div>

            </div>

          </>
        )}

      </div>
    </div>
  );
}