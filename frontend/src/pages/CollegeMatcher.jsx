import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import API_BASE_URL from "../config";

import InputField from "../components/ui/InputField";
import Textarea from "../components/ui/Textarea";
import Button from "../components/ui/Button";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import Card from "../components/ui/Card";

import { saveUniversity } from "../services/universityService";

export default function CollegeMatcher() {
  const [formData, setFormData] = useState({
    name: "",
    country: "",
    major: "",
    percentage: "",
    sat: "",
    budget: "",
    financialAid: "Yes",
    universitySize: "No Preference",
    researchInterest: "",
  });

  const [loading, setLoading] = useState(false);
  const [universities, setUniversities] = useState([]);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setUniversities([]);

      const response = await axios.post(
        `${API_BASE_URL}/college-match`,
        formData
      );

      setUniversities(response.data);

      toast.success("Recommendations generated successfully!");
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.error ||
          "Failed to generate recommendations."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveUniversity(university) {
    try {
      const result = await saveUniversity(university);

      toast.success(result.message);
    } catch (error) {
      console.error(error);
      toast.error("Failed to save university.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 py-10 px-6">

      {loading && <LoadingSpinner />}

      <div className="max-w-7xl mx-auto">

        {/* Header */}

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10">

          <h1 className="text-5xl font-bold text-center text-blue-700 dark:text-blue-400">
            🎓 AI College Matcher
          </h1>

          <p className="text-center text-slate-600 dark:text-slate-300 mt-4 text-lg">
            Enter your academic profile and let EduBridgeAI recommend the
            universities that best match your academic achievements,
            extracurricular profile, budget, and career goals.
          </p>

          <form
            onSubmit={handleSubmit}
            className="grid md:grid-cols-2 gap-6 mt-10"
          >

            <InputField
              label="Full Name"
              value={formData.name}
              placeholder="Your Name"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
            />

            <InputField
              label="Country"
              value={formData.country}
              placeholder="India"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  country: e.target.value,
                })
              }
            />

            <InputField
              label="Intended Major"
              value={formData.major}
              placeholder="Computer Science"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  major: e.target.value,
                })
              }
            />

            <InputField
              label="Class 12 Percentage"
              type="number"
              value={formData.percentage}
              placeholder="95"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  percentage: e.target.value,
                })
              }
            />

            <InputField
              label="SAT Score (Optional)"
              type="number"
              value={formData.sat}
              placeholder="1500"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  sat: e.target.value,
                })
              }
            />

            <InputField
              label="Annual Budget (USD)"
              type="number"
              value={formData.budget}
              placeholder="10000"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  budget: e.target.value,
                })
              }
            />
                        <div>
              <label className="block mb-2 font-semibold text-slate-700 dark:text-slate-300">
                Need Financial Aid?
              </label>

              <select
                name="financialAid"
                value={formData.financialAid}
                onChange={handleChange}
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-300
                  dark:border-slate-700
                  bg-white
                  dark:bg-slate-900
                  px-4
                  py-3
                  outline-none
                  focus:ring-2
                  focus:ring-blue-500
                "
              >
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-semibold text-slate-700 dark:text-slate-300">
                Preferred University Size
              </label>

              <select
                name="universitySize"
                value={formData.universitySize}
                onChange={handleChange}
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-300
                  dark:border-slate-700
                  bg-white
                  dark:bg-slate-900
                  px-4
                  py-3
                  outline-none
                  focus:ring-2
                  focus:ring-blue-500
                "
              >
                <option>No Preference</option>
                <option>Small</option>
                <option>Medium</option>
                <option>Large</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Textarea
                label="Research Interests"
                name="researchInterest"
                rows={5}
                value={formData.researchInterest}
                onChange={handleChange}
                placeholder="Artificial Intelligence, Machine Learning, Robotics, Cybersecurity..."
              />
            </div>

            <div className="md:col-span-2 pt-2">
              <Button
                type="submit"
                loading={loading}
                className="w-full"
              >
                🎯 Find My Best Universities
              </Button>
            </div>

          </form>

        </div>

        {/* ================= RESULTS ================= */}

        {universities.length > 0 && (

          <div className="mt-10">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

              <div>

                <h2 className="text-4xl font-bold text-slate-900 dark:text-white">
                  🎓 Recommended Universities
                </h2>

                <p className="text-slate-500 mt-2">
                  Personalized recommendations generated by EduBridgeAI.
                </p>

              </div>

              <div className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-5 py-3 rounded-full font-bold">
                {universities.length} Universities Found
              </div>

            </div>

            <div className="grid gap-8">
                            {universities.map((uni, index) => (

                <div
                  key={index}
                  className="
                    bg-white
                    dark:bg-slate-900
                    rounded-3xl
                    border
                    border-slate-200
                    dark:border-slate-700
                    shadow-xl
                    hover:shadow-2xl
                    transition-all
                    duration-300
                    overflow-hidden
                  "
                >

                  {/* Card Header */}

                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8">

                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-6">

                      <div>

                        <h3 className="text-3xl font-bold">
                          {uni.name}
                        </h3>

                        <p className="text-blue-100 mt-2 text-lg">
                          🌍 {uni.country}
                        </p>

                      </div>

                      <Button
                        onClick={() => handleSaveUniversity(uni)}
                        variant="secondary"
                      >
                        ❤️ Save University
                      </Button>

                    </div>

                  </div>

                  {/* Statistics */}

                  <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-5 p-8">

                    <div className="bg-blue-50 dark:bg-slate-800 rounded-2xl p-5">

                      <p className="text-slate-500 text-sm">
                        Match Score
                      </p>

                      <h4 className="text-3xl font-bold text-blue-700 dark:text-blue-400 mt-2">
                        {uni.match}
                      </h4>

                    </div>

                    <div className="bg-green-50 dark:bg-slate-800 rounded-2xl p-5">

                      <p className="text-slate-500 text-sm">
                        Category
                      </p>

                      <h4 className="text-2xl font-bold text-green-700 dark:text-green-400 mt-2">
                        {uni.category}
                      </h4>

                    </div>

                    <div className="bg-orange-50 dark:bg-slate-800 rounded-2xl p-5">

                      <p className="text-slate-500 text-sm">
                        Acceptance Rate
                      </p>

                      <h4 className="text-2xl font-bold text-orange-600 dark:text-orange-400 mt-2">
                        {uni.acceptanceRate}
                      </h4>

                    </div>

                    <div className="bg-purple-50 dark:bg-slate-800 rounded-2xl p-5">

                      <p className="text-slate-500 text-sm">
                        Scholarship
                      </p>

                      <h4 className="text-xl font-bold text-purple-700 dark:text-purple-400 mt-2">
                        {uni.scholarship}
                      </h4>

                    </div>

                  </div>

                  {/* AI Explanation */}

                  <div className="px-8 pb-8">

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-6">

                      <h4 className="text-2xl font-bold mb-4">
                        🎯 Why EduBridgeAI Recommended This University
                      </h4>

                      <p className="text-slate-600 dark:text-slate-300 leading-8 whitespace-pre-wrap">
                        {uni.reason}
                      </p>

                    </div>

                  </div>

                </div>

              ))}
            </div>

          </div>

        )}

        {/* Empty State */}

        {!loading && universities.length === 0 && (

          <div className="mt-12 bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-12 text-center">

            <div className="text-7xl mb-6">
              🎓
            </div>

            <h2 className="text-3xl font-bold text-slate-800 dark:text-white">
              Ready to Find Your Dream Universities?
            </h2>

            <p className="mt-4 text-slate-500 max-w-3xl mx-auto leading-8">

              Fill in your academic profile above and let EduBridgeAI analyze
              your grades, SAT score, budget, financial aid requirements,
              intended major and research interests to recommend universities
              that best fit your profile.

            </p>

            <div className="grid md:grid-cols-3 gap-6 mt-10">

              <div className="bg-blue-50 dark:bg-slate-800 rounded-2xl p-6">

                <div className="text-5xl mb-3">
                  🎯
                </div>

                <h3 className="text-xl font-bold">
                  Reach
                </h3>

                <p className="text-slate-500 mt-2">
                  Highly competitive universities where admission is difficult
                  but possible.
                </p>

              </div>

              <div className="bg-green-50 dark:bg-slate-800 rounded-2xl p-6">

                <div className="text-5xl mb-3">
                  ✅
                </div>

                <h3 className="text-xl font-bold">
                  Target
                </h3>

                <p className="text-slate-500 mt-2">
                  Universities that closely match your academic profile and
                  offer a strong chance of admission.
                </p>

              </div>

              <div className="bg-purple-50 dark:bg-slate-800 rounded-2xl p-6">

                <div className="text-5xl mb-3">
                  🛡️
                </div>

                <h3 className="text-xl font-bold">
                  Safety
                </h3>

                <p className="text-slate-500 mt-2">
                  Universities where your profile is well above the average
                  admitted student.
                </p>

              </div>

            </div>

          </div>

        )}

      </div>

      {/* Loading Overlay */}

      {loading && (
        <LoadingSpinner message="Finding your best universities..." />
      )}

    </div>

  );
}