import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { exportPDF } from "../utils/exportPDF";
import API_BASE_URL from "../config";

export default function ResumeAnalyzer() {
  const [file, setFile] = useState(null);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);

  const uploadResume = async () => {
    if (!file) {
      toast.error("Please select a PDF.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      setLoading(true);
      setReview(null);

      const response = await axios.post(
        `${API_BASE_URL}/resume-review`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 120000,
        }
      );

      setReview(response.data);

      try {
        const user = auth.currentUser;

        if (user) {
          await addDoc(
            collection(db, "users", user.uid, "resumes"),
            {
              fileName: file.name,

              atsScore: response.data.atsScore,
              resumeScore: response.data.resumeScore,
              keywordMatch: response.data.keywordMatch,

              summary: response.data.summary,

              strengths: response.data.strengths,
              weaknesses: response.data.weaknesses,

              technicalSkills: response.data.technicalSkills,
              softSkills: response.data.softSkills,
              missingSkills: response.data.missingSkills,
              missingKeywords: response.data.missingKeywords,

              projectReview: response.data.projectReview,
              educationReview: response.data.educationReview,
              experienceReview: response.data.experienceReview,
              leadershipReview: response.data.leadershipReview,

              formattingReview: response.data.formattingReview,
              grammarReview: response.data.grammarReview,

              suggestions: response.data.suggestions,

              verdict: response.data.verdict,

              createdAt: serverTimestamp(),
            }
          );
        }
      } catch (firestoreError) {
        console.error(firestoreError);
      }

      toast.success("Resume analyzed successfully!");
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.error ||
        error?.message ||
        "Resume analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  async function downloadPDF() {
    try {
      await exportPDF("resume-report", "Resume-Analysis");
      toast.success("PDF downloaded!");
    } catch (err) {
      console.error(err);
      toast.error("Unable to download PDF.");
    }
  }

  async function copySummary() {
    if (!review) return;

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(review, null, 2)
      );

      toast.success("Copied!");
    } catch {
      toast.error("Copy failed.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors py-10 px-5">

      <div className="max-w-6xl mx-auto">

        {/* Header */}

        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl shadow-xl p-10 text-white">

          <h1 className="text-5xl font-bold">
            📄 AI Resume Analyzer
          </h1>

          <p className="mt-4 text-lg text-blue-100">
            Upload your resume and receive a professional ATS review,
            resume score, strengths, weaknesses,
            missing skills, keyword analysis,
            and personalized AI suggestions.
          </p>

        </div>

        {/* Upload */}

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 mt-8 transition-colors">

          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">
            Upload Resume
          </h2>

          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="block w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white file:bg-blue-600 file:text-white file:border-0 file:px-5 file:py-3 file:mr-5 file:rounded-lg cursor-pointer"
          />

          {file && (
            <div className="mt-5 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">

              <p className="font-semibold text-green-700 dark:text-green-300">
                Selected File
              </p>

              <p className="text-slate-700 dark:text-slate-300 mt-1">
                {file.name}
              </p>

            </div>
          )}

          <button
            onClick={uploadResume}
            disabled={loading}
            className="mt-8 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-4 rounded-xl font-bold text-lg transition"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-3">

                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>

                <span>Analyzing Resume...</span>

              </div>
            ) : (
              "Analyze Resume"
            )}
          </button>

        </div>

        {/* Loading Animation */}

        {loading && (
          <div className="mt-10 bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10">

            <div className="flex flex-col items-center">

              <div className="relative w-24 h-24">

                <div className="absolute inset-0 rounded-full border-4 border-blue-200"></div>

                <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>

              </div>

              <h2 className="text-3xl font-bold mt-8 text-slate-900 dark:text-white">
                AI is analyzing your resume...
              </h2>

              <p className="mt-3 text-slate-600 dark:text-slate-400">
                This usually takes 20–60 seconds depending on your resume.
              </p>

            </div>
          </div>
        )}

        {review && (
          <div
            id="resume-report"
            className="mt-10 space-y-8 text-slate-900 dark:text-white"
          >
                        {/* Action Buttons */}

            <div className="flex flex-wrap gap-4">

              <button
                onClick={downloadPDF}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold transition"
              >
                📄 Export PDF
              </button>

              <button
                onClick={copySummary}
                className="bg-slate-700 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-bold transition"
              >
                📋 Copy Report
              </button>

            </div>

            {/* Score Cards */}

            <div className="grid md:grid-cols-3 gap-6">

              <motion.div
                whileHover={{ scale: 1.03 }}
                className="bg-green-600 rounded-3xl text-white p-8 shadow-lg"
              >

                <h3 className="text-xl font-bold">
                  ATS Score
                </h3>

                <p className="text-6xl font-bold mt-5">
                  {review?.atsScore ?? 0}
                </p>

                <p className="mt-3 text-green-100">
                  out of 100
                </p>

              </motion.div>

              <motion.div
                whileHover={{ scale: 1.03 }}
                className="bg-blue-600 rounded-3xl text-white p-8 shadow-lg"
              >

                <h3 className="text-xl font-bold">
                  Resume Score
                </h3>

                <p className="text-6xl font-bold mt-5">
                  {review?.resumeScore ?? 0}
                </p>

                <p className="mt-3 text-blue-100">
                  out of 10
                </p>

              </motion.div>

              <motion.div
                whileHover={{ scale: 1.03 }}
                className="bg-purple-600 rounded-3xl text-white p-8 shadow-lg"
              >

                <h3 className="text-xl font-bold">
                  Keyword Match
                </h3>

                <p className="text-6xl font-bold mt-5">
                  {review?.keywordMatch ?? "0%"}
                </p>

              </motion.div>

            </div>

            {/* Professional Summary */}

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

              <h2 className="text-3xl font-bold mb-6">
                📝 Professional Summary
              </h2>

              <p className="leading-8 text-slate-700 dark:text-slate-300">

                {review?.summary}

              </p>

            </div>

            {/* Strengths & Weaknesses */}

            <div className="grid lg:grid-cols-2 gap-8">

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

                <h2 className="text-3xl font-bold text-green-700 mb-6">
                  💪 Strengths
                </h2>

                <ul className="list-disc ml-6 space-y-3 text-slate-700 dark:text-slate-300">

                  {(review?.strengths || []).map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}

                </ul>

              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

                <h2 className="text-3xl font-bold text-red-600 mb-6">
                  ⚠ Weaknesses
                </h2>

                <ul className="list-disc ml-6 space-y-3 text-slate-700 dark:text-slate-300">

                  {(review?.weaknesses || []).map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}

                </ul>

              </div>

            </div>
                        {/* Technical Skills */}

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold mb-6">
                💻 Technical Skills
              </h2>

              <div className="flex flex-wrap gap-3">

                {(review?.technicalSkills || []).map((skill, index) => (

                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    key={index}
                    className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-full font-semibold"
                  >
                    {skill}
                  </motion.span>

                ))}

              </div>

            </div>

            {/* Soft Skills */}

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold mb-6">
                🤝 Soft Skills
              </h2>

              <div className="flex flex-wrap gap-3">

                {(review?.softSkills || []).map((skill, index) => (

                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    key={index}
                    className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-4 py-2 rounded-full font-semibold"
                  >
                    {skill}
                  </motion.span>

                ))}

              </div>

            </div>

            {/* Missing Skills */}

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold mb-6">
                🚨 Missing Skills
              </h2>

              <div className="flex flex-wrap gap-3">

                {(review?.missingSkills || []).map((skill, index) => (

                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    key={index}
                    className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-4 py-2 rounded-full font-semibold"
                  >
                    {skill}
                  </motion.span>

                ))}

              </div>

            </div>

            {/* Missing Keywords */}

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold mb-6">
                🔍 Missing Keywords
              </h2>

              <div className="flex flex-wrap gap-3">

                {(review?.missingKeywords || []).map((keyword, index) => (

                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    key={index}
                    className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 px-4 py-2 rounded-full font-semibold"
                  >
                    {keyword}
                  </motion.span>

                ))}

              </div>

            </div>

            {/* Detailed Review */}

            <div className="grid lg:grid-cols-2 gap-8">

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

                <h2 className="text-2xl font-bold mb-5">
                  🚀 Project Review
                </h2>

                <p className="leading-8 text-slate-700 dark:text-slate-300">
                  {review?.projectReview}
                </p>

              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

                <h2 className="text-2xl font-bold mb-5">
                  🎓 Education Review
                </h2>

                <p className="leading-8 text-slate-700 dark:text-slate-300">
                  {review?.educationReview}
                </p>

              </div>

            </div>

            <div className="grid lg:grid-cols-2 gap-8">

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

                <h2 className="text-2xl font-bold mb-5">
                  💼 Experience Review
                </h2>

                <p className="leading-8 text-slate-700 dark:text-slate-300">
                  {review?.experienceReview}
                </p>

              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

                <h2 className="text-2xl font-bold mb-5">
                  👑 Leadership Review
                </h2>

                <p className="leading-8 text-slate-700 dark:text-slate-300">
                  {review?.leadershipReview}
                </p>

              </div>

            </div>
                        {/* Formatting & Grammar */}

            <div className="grid lg:grid-cols-2 gap-8">

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

                <h2 className="text-2xl font-bold mb-5">
                  📑 Formatting Review
                </h2>

                <p className="leading-8 text-slate-700 dark:text-slate-300">
                  {review?.formattingReview}
                </p>

              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

                <h2 className="text-2xl font-bold mb-5">
                  ✍ Grammar Review
                </h2>

                <p className="leading-8 text-slate-700 dark:text-slate-300">
                  {review?.grammarReview}
                </p>

              </div>

            </div>

            {/* AI Suggestions */}

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold mb-8">
                🤖 AI Suggestions
              </h2>

              <div className="space-y-4">

                {(review?.suggestions || []).map((tip, index) => (

                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 p-5"
                  >

                    <div className="flex gap-4">

                      <div className="text-blue-600 font-bold text-xl">
                        {index + 1}
                      </div>

                      <div className="text-slate-700 dark:text-slate-300 leading-7">
                        {tip}
                      </div>

                    </div>

                  </motion.div>

                ))}

              </div>

            </div>

            {/* Final Verdict */}

            <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-700 shadow-xl p-10 text-white">

              <h2 className="text-3xl font-bold mb-6">
                🏆 Final Verdict
              </h2>

              <p className="leading-9 text-lg">
                {review?.verdict}
              </p>

            </div>

            {/* Resume Statistics */}

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold mb-8">
                📊 Resume Statistics
              </h2>

              <div className="grid md:grid-cols-4 gap-6">

                <motion.div
                  whileHover={{ scale: 1.03 }}
                  className="rounded-2xl bg-blue-600 text-white p-6 text-center"
                >

                  <h3 className="text-lg font-semibold">
                    ATS Score
                  </h3>

                  <p className="text-5xl font-bold mt-4">
                    {review?.atsScore ?? 0}
                  </p>

                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.03 }}
                  className="rounded-2xl bg-green-600 text-white p-6 text-center"
                >

                  <h3 className="text-lg font-semibold">
                    Resume Score
                  </h3>

                  <p className="text-5xl font-bold mt-4">
                    {review?.resumeScore ?? 0}
                  </p>

                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.03 }}
                  className="rounded-2xl bg-purple-600 text-white p-6 text-center"
                >

                  <h3 className="text-lg font-semibold">
                    Skills
                  </h3>

                  <p className="text-5xl font-bold mt-4">
                    {(review?.technicalSkills || []).length}
                  </p>

                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.03 }}
                  className="rounded-2xl bg-red-600 text-white p-6 text-center"
                >

                  <h3 className="text-lg font-semibold">
                    Missing
                  </h3>

                  <p className="text-5xl font-bold mt-4">
                    {(review?.missingSkills || []).length}
                  </p>

                </motion.div>

              </div>

            </div>
                        {/* ATS Progress */}

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold mb-6">
                ⭐ ATS Compatibility
              </h2>

              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-5 overflow-hidden">

                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${review?.atsScore ?? 0}%`,
                  }}
                  transition={{
                    duration: 1.2,
                  }}
                  className="h-full rounded-full bg-gradient-to-r from-green-500 via-blue-500 to-indigo-600"
                />

              </div>

              <div className="mt-4 flex justify-between text-sm text-slate-600 dark:text-slate-300">

                <span>Poor</span>

                <span>Average</span>

                <span>Excellent</span>

              </div>

            </div>

            {/* AI Resume Tips */}

            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl shadow-xl p-8 text-white">

              <h2 className="text-3xl font-bold">
                💡 AI Resume Tips
              </h2>

              <div className="mt-8 grid md:grid-cols-2 gap-6">

                <div className="bg-white/10 rounded-2xl p-6">

                  <h3 className="text-xl font-bold mb-3">
                    ✔ Use Strong Action Verbs
                  </h3>

                  <p className="text-blue-100">
                    Start bullet points with words like Built,
                    Developed, Designed, Optimized,
                    Implemented and Led.
                  </p>

                </div>

                <div className="bg-white/10 rounded-2xl p-6">

                  <h3 className="text-xl font-bold mb-3">
                    ✔ Quantify Achievements
                  </h3>

                  <p className="text-blue-100">
                    Add percentages, users, revenue,
                    rankings, downloads or measurable
                    impact wherever possible.
                  </p>

                </div>

                <div className="bg-white/10 rounded-2xl p-6">

                  <h3 className="text-xl font-bold mb-3">
                    ✔ Improve Projects
                  </h3>

                  <p className="text-blue-100">
                    Showcase GitHub repositories,
                    live demos, hackathons,
                    internships and research work.
                  </p>

                </div>

                <div className="bg-white/10 rounded-2xl p-6">

                  <h3 className="text-xl font-bold mb-3">
                    ✔ Customize Every Resume
                  </h3>

                  <p className="text-blue-100">
                    Tailor keywords and projects
                    according to every internship,
                    scholarship or university.
                  </p>

                </div>

              </div>

            </div>

            {/* Footer */}

            <div className="bg-slate-900 rounded-3xl p-10 text-center text-white">

              <h2 className="text-3xl font-bold">
                EduBridgeAI Resume Analyzer
              </h2>

              <p className="mt-5 max-w-3xl mx-auto text-slate-300 leading-8">
                This report was generated using Artificial Intelligence
                to improve your resume for ATS systems,
                internships, scholarships,
                and university admissions.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-5">

                <span className="px-5 py-2 rounded-full bg-slate-800">
                  📄 ATS Analysis
                </span>

                <span className="px-5 py-2 rounded-full bg-slate-800">
                  💻 Technical Skills
                </span>

                <span className="px-5 py-2 rounded-full bg-slate-800">
                  🎯 Resume Score
                </span>

                <span className="px-5 py-2 rounded-full bg-slate-800">
                  🤖 AI Suggestions
                </span>

              </div>

            </div>
                      </div>
        )}

      </div>

    </div>
  );
}