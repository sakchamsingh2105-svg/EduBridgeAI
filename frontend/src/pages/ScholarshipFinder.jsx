import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { auth } from "../firebase";
import { getProfile } from "../services/profileService";
import API_BASE_URL from "../config";

export default function ScholarshipFinder() {

  const [formData, setFormData] = useState({
    country: "",
    major: "",
    percentage: "",
    sat: "",
    income: "",
    financialAid: "Yes",
  });

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [scholarships, setScholarships] = useState([]);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {

    if (!auth.currentUser) {
      setProfileLoading(false);
      return;
    }

    try {

      const profile = await getProfile(auth.currentUser.uid);

      setFormData((prev) => ({
        ...prev,
        country: profile?.country || "",
        major: profile?.major || "",
        percentage: profile?.percentage || "",
        sat: profile?.sat || "",
      }));

    } catch (error) {

      console.error(error);
      toast.error("Unable to load profile.");

    } finally {

      setProfileLoading(false);

    }

  }

  function handleChange(e) {

    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  }

  async function findScholarships() {

    try {

      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/scholarship-finder`,
        formData
      );

      setScholarships(response.data);

      toast.success("Scholarships loaded!");

    } catch (err) {

      console.error(err);

      toast.error("Failed to fetch scholarships.");

    } finally {

      setLoading(false);

    }

  }

  if (profileLoading) {

    return (

      <div className="min-h-screen flex justify-center items-center bg-slate-100 dark:bg-slate-950">

        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>

      </div>

    );

  }

  return (

    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-300 p-8">

      <div className="max-w-7xl mx-auto">

        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl shadow-xl p-10 text-white">

          <h1 className="text-5xl font-bold">

            💰 AI Scholarship Finder

          </h1>

          <p className="mt-4 text-blue-100 text-lg">

            Discover scholarships perfectly matched to your academic profile.

          </p>

        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl mt-8 p-8 border border-slate-200 dark:border-slate-700">

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">

            Student Profile

          </h2>

          <div className="grid md:grid-cols-2 gap-6">

            <input
              type="text"
              name="country"
              value={formData.country}
              readOnly
              placeholder="Country"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3"
            />

            <input
              type="text"
              name="major"
              value={formData.major}
              readOnly
              placeholder="Major"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3"
            />

            <input
              type="text"
              name="percentage"
              value={formData.percentage}
              readOnly
              placeholder="Percentage"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3"
            />

            <input
              type="text"
              name="sat"
              value={formData.sat}
              readOnly
              placeholder="SAT"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3"
            />

            <input
              type="text"
              name="income"
              value={formData.income}
              onChange={handleChange}
              placeholder="Annual Family Income (USD)"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3"
            />

            <select
              name="financialAid"
              value={formData.financialAid}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3"
            >
              <option>Yes</option>
              <option>No</option>
            </select>

          </div>

          <div className="mt-8">

            <button
              onClick={findScholarships}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold transition"
            >
              {loading ? "Finding Scholarships..." : "🔍 Find Scholarships"}
            </button>

          </div>

        </div>
                {/* Scholarship Results */}

        <div className="mt-10">

          {scholarships.length === 0 && !loading && (

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-16 text-center">

              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">

                🎓 No Scholarships Yet

              </h2>

              <p className="mt-4 text-slate-600 dark:text-slate-400">

                Click "Find Scholarships" to receive AI-powered scholarship recommendations.

              </p>

            </div>

          )}

          <div className="space-y-8">

            {scholarships.map((s, index) => (

              <div
                key={index}
                className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-8 transition hover:shadow-2xl"
              >

                <div className="flex flex-col lg:flex-row justify-between gap-6">

                  <div>

                    <h2 className="text-3xl font-bold text-blue-700 dark:text-blue-400">

                      {s.name}

                    </h2>

                    <p className="mt-2 text-slate-600 dark:text-slate-400">

                      {s.organization}

                    </p>

                  </div>

                  <span className="self-start bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-5 py-2 rounded-full font-bold">

                    {s.match}

                  </span>

                </div>

                <div className="grid lg:grid-cols-2 gap-8 mt-8">

                  <div className="space-y-3 text-slate-700 dark:text-slate-300">

                    <p><strong>💰 Amount:</strong> {s.amount}</p>

                    <p><strong>📅 Deadline:</strong> {s.deadline}</p>

                    <p><strong>⭐ Priority:</strong> {s.priority}</p>

                    <p><strong>📊 Difficulty:</strong> {s.difficulty}</p>

                  </div>

                  <div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">

                      Eligibility

                    </h3>

                    <p className="mt-3 text-slate-700 dark:text-slate-300 leading-7">

                      {s.eligibility}

                    </p>

                  </div>

                </div>

                <div className="mt-8">

                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">

                    🤖 Why this Scholarship?

                  </h3>

                  <p className="mt-3 text-slate-700 dark:text-slate-300 leading-7">

                    {s.reason}

                  </p>

                </div>

                <div className="mt-8">

                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">

                    💡 AI Tips

                  </h3>

                  <p className="mt-3 text-slate-700 dark:text-slate-300 leading-7">

                    {s.tips}

                  </p>

                </div>

                <div className="mt-8">

                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">

                    📄 Required Documents

                  </h3>

                  <div className="flex flex-wrap gap-3">

                    {s.documents?.map((doc, i) => (

                      <span
                        key={i}
                        className="px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        {doc}
                      </span>

                    ))}

                  </div>

                </div>

                <a
                  href={s.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition"
                >
                  Apply Now →
                </a>

              </div>

            ))}

          </div>

        </div>
              </div>

    </div>

  );

}