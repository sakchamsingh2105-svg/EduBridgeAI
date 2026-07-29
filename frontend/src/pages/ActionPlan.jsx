import { useState } from "react";
import axios from "axios";
import { auth } from "../firebase";
import { saveActionPlan } from "../services/actionPlanService";
import API_BASE_URL from "../config";

export default function ActionPlan() {
  const [formData, setFormData] = useState({
    currentClass: "",
    major: "",
    dreamUniversity: "",
    percentage: "",
    sat: "",
    extracurriculars: "",
  });

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const generatePlan = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setPlan(null);

      const response = await axios.post(
        `${API_BASE_URL}/action-plan`,
        formData
      );

      setPlan(response.data);
    } catch (err) {
      console.error(err);
      alert("Failed to generate action plan.");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePlan = async () => {
    if (!plan) {
      alert("Generate an action plan first.");
      return;
    }

    if (!auth.currentUser) {
      alert("Please login first.");
      return;
    }

    try {
      setSaving(true);

      await saveActionPlan(auth.currentUser.uid, plan);

      alert("✅ Action Plan Saved Successfully!");
    } catch (error) {
      console.error(error);
      alert("Failed to save action plan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors py-10 px-6">

      <div className="max-w-6xl mx-auto bg-white dark:bg-slate-900 shadow-xl rounded-2xl p-10 transition-colors">

        <h1 className="text-4xl font-bold text-center text-blue-700 dark:text-blue-400">
          🎯 AI Admission Action Plan
        </h1>

        <p className="text-center text-slate-600 dark:text-slate-300 mt-3">
          Receive a personalized roadmap to maximize your college admission chances.
        </p>

        <form
          onSubmit={generatePlan}
          className="grid md:grid-cols-2 gap-6 mt-10"
        >

          <div>
            <label className="font-semibold text-slate-900 dark:text-white">
              Current Class
            </label>

            <input
              type="text"
              name="currentClass"
              value={formData.currentClass}
              onChange={handleChange}
              placeholder="Class 11"
              className="w-full mt-2 border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-900 dark:text-white">
              Intended Major
            </label>

            <input
              type="text"
              name="major"
              value={formData.major}
              onChange={handleChange}
              placeholder="Computer Science"
              className="w-full mt-2 border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-900 dark:text-white">
              Dream University
            </label>

            <input
              type="text"
              name="dreamUniversity"
              value={formData.dreamUniversity}
              onChange={handleChange}
              placeholder="MIT"
              className="w-full mt-2 border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-900 dark:text-white">
              Percentage / GPA
            </label>

            <input
              type="number"
              name="percentage"
              value={formData.percentage}
              onChange={handleChange}
              placeholder="95"
              className="w-full mt-2 border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-900 dark:text-white">
              SAT Score
            </label>

            <input
              type="number"
              name="sat"
              value={formData.sat}
              onChange={handleChange}
              placeholder="1500"
              className="w-full mt-2 border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-900 dark:text-white">
              Extracurricular Activities
            </label>

            <textarea
              name="extracurriculars"
              value={formData.extracurriculars}
              onChange={handleChange}
              rows="4"
              placeholder="Debate, AI Projects, YouTube, Volunteering..."
              className="w-full mt-2 border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
          </div>

          <div className="md:col-span-2">

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white py-4 rounded-lg font-bold text-lg transition"
            >
              {loading
                ? "Generating Action Plan..."
                : "🚀 Generate My Admission Plan"}
            </button>

          </div>

        </form>
                {plan && (

          <div className="mt-12">

            <h2 className="text-3xl font-bold text-blue-700 dark:text-blue-400">
              Your AI Admission Plan
            </h2>

            <div className="mt-8 grid md:grid-cols-2 gap-8">

              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6 transition-colors">

                <h3 className="text-2xl font-bold text-green-700 dark:text-green-400">
                  💪 Strengths
                </h3>

                <ul className="list-disc pl-6 mt-4 space-y-2 text-slate-700 dark:text-slate-300">

                  {plan.strengths?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}

                </ul>

              </div>

              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 transition-colors">

                <h3 className="text-2xl font-bold text-red-700 dark:text-red-400">
                  📈 Areas to Improve
                </h3>

                <ul className="list-disc pl-6 mt-4 space-y-2 text-slate-700 dark:text-slate-300">

                  {plan.improvements?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}

                </ul>

              </div>

            </div>

            <div className="mt-10 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 transition-colors">

              <h3 className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                🗺️ Personalized Roadmap
              </h3>

              <div className="space-y-5 mt-6">

                {plan.roadmap?.map((step, index) => (

                  <div
                    key={index}
                    className="border-l-4 border-blue-600 pl-4"
                  >

                    <h4 className="font-bold text-lg text-slate-900 dark:text-white">
                      {step.title}
                    </h4>

                    <p className="text-slate-700 dark:text-slate-300 leading-7">
                      {step.description}
                    </p>

                  </div>

                ))}

              </div>

            </div>

            <div className="mt-10 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6 transition-colors">

              <h3 className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">
                🎓 Final Advice
              </h3>

              <p className="mt-4 text-slate-700 dark:text-slate-300 leading-8">
                {plan.finalAdvice}
              </p>

            </div>

            <div className="mt-8 flex justify-center">

              <button
                onClick={handleSavePlan}
                disabled={saving}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-500 text-white px-8 py-4 rounded-xl font-bold text-lg transition"
              >
                {saving
                  ? "Saving..."
                  : "💾 Save Action Plan"}
              </button>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}