import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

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

      const response = await axios.post(
        `${API_BASE_URL}/resume-analyzer`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setReview(response.data);

      try {
        const user = auth.currentUser;

        if (!user) {
          console.log("No logged-in user.");
          return;
        }

        await addDoc(
          collection(db, "users", user.uid, "resumes"),
          {
            fileName: file.name,

            atsScore: response.data.atsScore,
            resumeScore: response.data.resumeScore,

            summary: response.data.summary,

            strengths: response.data.strengths,
            weaknesses: response.data.weaknesses,

            technicalSkills: response.data.technicalSkills,
            softSkills: response.data.softSkills,
            missingSkills: response.data.missingSkills,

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

        console.log("Resume saved.");
      } catch (firestoreError) {
        console.error("Firestore Error:", firestoreError);
      }

      toast.success("Resume analyzed successfully!");
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.error ||
          "Resume analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    try {
      await exportPDF(
        "resume-report",
        "Resume-Analysis"
      );

      toast.success("PDF downloaded!");
    } catch (err) {
      console.error(err);
      toast.error("Unable to download PDF.");
    }
  };

  const copySummary = async () => {
    if (!review) return;

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(review, null, 2)
      );

      toast.success("Copied!");
    } catch {
      toast.error("Copy failed.");
    }
  };
  return (
    <div className="min-h-screen bg-slate-100 py-10 px-5">

      <div className="max-w-6xl mx-auto">

        {/* Header */}

        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl shadow-xl p-10 text-white">

          <h1 className="text-5xl font-bold">
            📄 AI Resume Analyzer
          </h1>

          <p className="mt-4 text-lg text-blue-100">
            Upload your resume and receive a professional ATS review,
            resume score, strengths, weaknesses, missing skills,
            keyword analysis and personalized suggestions.
          </p>

        </div>

        {/* Upload Card */}

        <div className="bg-white rounded-3xl shadow-xl p-8 mt-8">

          <h2 className="text-3xl font-bold mb-6">
            Upload Resume
          </h2>

          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full border rounded-xl p-4"
          />

          {file && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">

              <p className="font-semibold text-green-700">
                Selected File
              </p>

              <p className="text-gray-700 mt-1">
                {file.name}
              </p>

            </div>
          )}

          <button
            onClick={uploadResume}
            disabled={loading}
            className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg transition"
          >
            {loading
              ? "Analyzing Resume..."
              : "Analyze Resume"}
          </button>

        </div>

        {/* Result */}

        {review && (

        <div
          id="resume-report"
          className="mt-10 space-y-8"
        >

          {/* Buttons */}

          <div className="flex flex-wrap gap-4">

            <button
              onClick={downloadPDF}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold"
            >
              📄 Export PDF
            </button>

            <button
              onClick={copySummary}
              className="bg-slate-700 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-bold"
            >
              📋 Copy Report
            </button>

          </div>

          {/* Score Cards */}

          <div className="grid md:grid-cols-3 gap-6">

            <div className="bg-green-600 rounded-3xl text-white p-8">

              <h3 className="text-xl font-bold">
                ATS Score
              </h3>

              <p className="text-6xl font-bold mt-5">
                {review.atsScore}
              </p>

              <p className="mt-2">
                out of 100
              </p>

            </div>

            <div className="bg-blue-600 rounded-3xl text-white p-8">

              <h3 className="text-xl font-bold">
                Resume Score
              </h3>

              <p className="text-6xl font-bold mt-5">
                {review.resumeScore}
              </p>

              <p className="mt-2">
                out of 10
              </p>

            </div>

            <div className="bg-purple-600 rounded-3xl text-white p-8">

              <h3 className="text-xl font-bold">
                Keyword Match
              </h3>

              <p className="text-6xl font-bold mt-5">
                {review.keywordMatch}
              </p>

            </div>

          </div>

          {/* Summary */}

          <div className="bg-white rounded-3xl shadow-xl p-8">

            <h2 className="text-3xl font-bold mb-5">
              📝 Professional Summary
            </h2>

            <p className="leading-8 text-gray-700">
              {review.summary}
            </p>

          </div>
                    {/* Strengths & Weaknesses */}

          <div className="grid lg:grid-cols-2 gap-8">

            <div className="bg-white rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold text-green-700 mb-6">
                💪 Strengths
              </h2>

              <ul className="list-disc ml-6 space-y-3">

                {review.strengths?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}

              </ul>

            </div>

            <div className="bg-white rounded-3xl shadow-xl p-8">

              <h2 className="text-3xl font-bold text-red-600 mb-6">
                ⚠ Weaknesses
              </h2>

              <ul className="list-disc ml-6 space-y-3">

                {review.weaknesses?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}

              </ul>

            </div>

          </div>

          {/* Technical Skills */}

          <div className="bg-white rounded-3xl shadow-xl p-8">

            <h2 className="text-3xl font-bold mb-6">
              💻 Technical Skills
            </h2>

            <div className="flex flex-wrap gap-3">

              {review.technicalSkills?.map((skill, index) => (

                <span
                  key={index}
                  className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-semibold"
                >
                  {skill}
                </span>

              ))}

            </div>

          </div>

          {/* Soft Skills */}

          <div className="bg-white rounded-3xl shadow-xl p-8">

            <h2 className="text-3xl font-bold mb-6">
              🤝 Soft Skills
            </h2>

            <div className="flex flex-wrap gap-3">

              {review.softSkills?.map((skill, index) => (

                <span
                  key={index}
                  className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold"
                >
                  {skill}
                </span>

              ))}

            </div>

          </div>

          {/* Missing Skills */}

          <div className="bg-white rounded-3xl shadow-xl p-8">

            <h2 className="text-3xl font-bold mb-6">
              🚨 Missing Skills
            </h2>

            <div className="flex flex-wrap gap-3">

              {review.missingSkills?.map((skill, index) => (

                <span
                  key={index}
                  className="bg-red-100 text-red-700 px-4 py-2 rounded-full font-semibold"
                >
                  {skill}
                </span>

              ))}

            </div>

          </div>

          {/* Missing Keywords */}

          <div className="bg-white rounded-3xl shadow-xl p-8">

            <h2 className="text-3xl font-bold mb-6">
              🔍 Missing Keywords
            </h2>

            <div className="flex flex-wrap gap-3">

              {review.missingKeywords?.map((keyword, index) => (

                <span
                  key={index}
                  className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full font-semibold"
                >
                  {keyword}
                </span>

              ))}

            </div>

          </div>

          {/* Reviews */}

          <div className="grid lg:grid-cols-2 gap-8">

            <div className="bg-white rounded-3xl shadow-xl p-8">

              <h2 className="text-2xl font-bold mb-4">
                📁 Project Review
              </h2>

              <p className="leading-8">
                {review.projectReview}
              </p>

            </div>

            <div className="bg-white rounded-3xl shadow-xl p-8">

              <h2 className="text-2xl font-bold mb-4">
                🎓 Education Review
              </h2>

              <p className="leading-8">
                {review.educationReview}
              </p>

            </div>

            <div className="bg-white rounded-3xl shadow-xl p-8">

              <h2 className="text-2xl font-bold mb-4">
                💼 Experience Review
              </h2>

              <p className="leading-8">
                {review.experienceReview}
              </p>

            </div>

            <div className="bg-white rounded-3xl shadow-xl p-8">

              <h2 className="text-2xl font-bold mb-4">
                👑 Leadership Review
              </h2>

              <p className="leading-8">
                {review.leadershipReview}
              </p>

            </div>

            <div className="bg-white rounded-3xl shadow-xl p-8">

              <h2 className="text-2xl font-bold mb-4">
                📝 Formatting Review
              </h2>

              <p className="leading-8">
                {review.formattingReview}
              </p>

            </div>

            <div className="bg-white rounded-3xl shadow-xl p-8">

              <h2 className="text-2xl font-bold mb-4">
                ✍ Grammar Review
              </h2>

              <p className="leading-8">
                {review.grammarReview}
              </p>

            </div>

          </div>
                    {/* Suggestions */}

          <div className="bg-white rounded-3xl shadow-xl p-8">

            <h2 className="text-3xl font-bold mb-6">
              📋 AI Suggestions
            </h2>

            <ol className="list-decimal ml-6 space-y-4">

              {review.suggestions?.map((item, index) => (
                <li key={index} className="leading-8">
                  {item}
                </li>
              ))}

            </ol>

          </div>

          {/* Final Verdict */}

          <div className="bg-gradient-to-r from-indigo-600 to-blue-700 rounded-3xl shadow-xl p-8 text-white">

            <h2 className="text-3xl font-bold">
              🏆 Final Verdict
            </h2>

            <p className="mt-5 text-lg leading-8">
              {review.verdict}
            </p>

          </div>

          {/* Footer */}

          <div className="bg-slate-900 text-white rounded-3xl p-10 text-center">

            <h2 className="text-3xl font-bold">
              EduBridgeAI Resume Analyzer
            </h2>

            <p className="mt-4 text-gray-300 max-w-3xl mx-auto leading-8">

              This report has been generated using Artificial Intelligence
              to help improve your resume for ATS systems and recruiters.
              Use these recommendations to strengthen your resume before
              applying for internships, jobs, or universities.

            </p>

          </div>

        </div>

        )}

      </div>

    </div>
  );
}