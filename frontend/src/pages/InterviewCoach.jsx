import { useState } from "react";
import axios from "axios";
import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import API_BASE_URL from "../config";
import AILoader from "../components/AILoader";

const interviewTypes = [
  "Harvard",
  "MIT",
  "Stanford",
  "Princeton",
  "Yale",
  "General College Interview",
];

const defaultQuestions = {
  Harvard: "Tell me about yourself.",
  MIT: "Why do you want to study Computer Science at MIT?",
  Stanford: "Describe a problem you've solved creatively.",
  Princeton: "Tell us about a challenge that changed you.",
  Yale: "What inspires your curiosity?",
  "General College Interview":
    "Tell me about yourself.",
};

export default function InterviewCoach() {

  const [university, setUniversity] = useState("Harvard");

  const [question, setQuestion] = useState(
    defaultQuestions["Harvard"]
  );

  const [answer, setAnswer] = useState("");

  const [loading, setLoading] = useState(false);

  const [review, setReview] = useState(null);

  async function evaluateAnswer() {

    if (!answer.trim()) {
      alert("Please answer the question.");
      return;
    }

    try {

      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/interview-coach`,
        {
          university,
          question,
          answer,
        }
      );

      setReview(response.data);

      if (auth.currentUser) {

        await addDoc(
          collection(
            db,
            "users",
            auth.currentUser.uid,
            "interviews"
          ),
          {
            university,
            question,
            answer,

            overallScore: response.data.overallScore,
            confidence: response.data.confidence,
            clarity: response.data.clarity,
            authenticity: response.data.authenticity,
            leadership: response.data.leadership,
            communication: response.data.communication,

            strengths: response.data.strengths,
            weaknesses: response.data.weaknesses,
            improvedAnswer: response.data.improvedAnswer,
            feedback: response.data.feedback,

            createdAt: serverTimestamp(),
          }
        );

      }

    } catch (error) {

      console.error(error);
      alert("Interview evaluation failed.");

    } finally {

      setLoading(false);

    }

  }

  function nextQuestion() {

    if (review?.nextQuestion) {
      setQuestion(review.nextQuestion);
      setAnswer("");
      setReview(null);
    }

  }

  return (

    <>

      {loading && <AILoader />}

      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">

        <div className="max-w-6xl mx-auto p-8">

          {/* Hero */}

          <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl shadow-xl text-white p-10 mb-10">

            <h1 className="text-5xl font-bold">
              🎤 AI Interview Coach
            </h1>

            <p className="mt-4 text-blue-100 text-lg leading-8">

              Practice realistic university admission interviews,
              receive instant AI feedback,
              improve your confidence,
              communication,
              authenticity,
              and leadership skills before your actual interview.

            </p>

          </div>

          {/* Question Card */}

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

            <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-8">
              Select Interview Type
            </h2>

            <select
              value={university}
              onChange={(e) => {

                setUniversity(e.target.value);
                setQuestion(defaultQuestions[e.target.value]);

                setAnswer("");
                setReview(null);

              }}
              className="w-full border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl p-4"
            >

              {interviewTypes.map((item) => (

                <option key={item}>
                  {item}
                </option>

              ))}

            </select>

            <div className="mt-8 bg-blue-50 dark:bg-slate-800 rounded-2xl p-8">

              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                Interview Question
              </h2>

              <p className="mt-5 text-lg leading-8 text-slate-700 dark:text-slate-300">
                {question}
              </p>

            </div>

            <textarea
              rows={9}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer here..."
              className="mt-8 w-full border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-2xl p-6"
            />

            <button
              onClick={evaluateAnswer}
              disabled={loading}
              className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold transition"
            >
              {loading
                ? "Evaluating..."
                : "Evaluate My Answer"}
            </button>
                        {/* ================= AI RESULTS ================= */}

            {review && (

              <div className="mt-10 space-y-8">

                {/* AI Score Dashboard */}

                <div className="grid lg:grid-cols-6 md:grid-cols-3 grid-cols-2 gap-5">

                  {[
                    ["Overall", review.overallScore, "🏆", "blue"],
                    ["Confidence", review.confidence, "💪", "green"],
                    ["Clarity", review.clarity, "🗣", "purple"],
                    ["Authenticity", review.authenticity, "✨", "orange"],
                    ["Leadership", review.leadership, "👑", "red"],
                    ["Communication", review.communication, "🎯", "indigo"],
                  ].map(([title, score, icon, color]) => (

                    <div
                      key={title}
                      className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 text-center transition-colors"
                    >

                      <div className="text-4xl mb-3">
                        {icon}
                      </div>

                      <h3 className="font-bold text-slate-700 dark:text-slate-300">
                        {title}
                      </h3>

                      <h2
                        className={`text-4xl font-bold mt-3 text-${color}-600`}
                      >
                        {score}
                      </h2>

                      <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        /100
                      </p>

                    </div>

                  ))}

                </div>

                {/* Strengths */}

                <div className="bg-green-50 dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                  <h2 className="text-3xl font-bold text-green-700 mb-6">
                    ✅ Your Strengths
                  </h2>

                  <ul className="space-y-4">

                    {review.strengths?.map((item, index) => (

                      <li
                        key={index}
                        className="text-slate-700 dark:text-slate-300 leading-8"
                      >
                        ✅ {item}
                      </li>

                    ))}

                  </ul>

                </div>

                {/* Weaknesses */}

                <div className="bg-red-50 dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                  <h2 className="text-3xl font-bold text-red-600 mb-6">
                    ❌ Areas to Improve
                  </h2>

                  <ul className="space-y-4">

                    {review.weaknesses?.map((item, index) => (

                      <li
                        key={index}
                        className="text-slate-700 dark:text-slate-300 leading-8"
                      >
                        ❌ {item}
                      </li>

                    ))}

                  </ul>

                </div>
                                {/* ================= IMPROVED ANSWER ================= */}

                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                  <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">
                    ✍ Improved Answer
                  </h2>

                  <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6">

                    <p className="leading-8 whitespace-pre-wrap text-slate-700 dark:text-slate-300">

                      {review.improvedAnswer}

                    </p>

                  </div>

                </div>

                {/* ================= AI FEEDBACK ================= */}

                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                  <h2 className="text-3xl font-bold text-blue-700 mb-6">
                    🤖 AI Feedback
                  </h2>

                  <div className="leading-8 whitespace-pre-wrap text-slate-700 dark:text-slate-300">

                    {review.feedback}

                  </div>

                </div>

                {/* ================= AI INTERVIEW TIPS ================= */}

                <div className="grid lg:grid-cols-2 gap-8">

                  <div className="bg-blue-50 dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <h2 className="text-3xl font-bold text-blue-700 mb-8">
                      💡 AI Interview Tips
                    </h2>

                    <ul className="space-y-5 text-slate-700 dark:text-slate-300 leading-8">

                      <li>
                        ✅ Keep answers between 60–90 seconds.
                      </li>

                      <li>
                        ✅ Use real personal stories instead of generic responses.
                      </li>

                      <li>
                        ✅ Explain what you learned from every experience.
                      </li>

                      <li>
                        ✅ Show passion rather than memorized answers.
                      </li>

                      <li>
                        ✅ Maintain confidence and positive body language.
                      </li>

                      <li>
                        ✅ Always connect your experiences to your future goals.
                      </li>

                    </ul>

                  </div>

                  <div className="bg-green-50 dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-colors">

                    <h2 className="text-3xl font-bold text-green-700 mb-8">
                      🚀 Next Steps
                    </h2>

                    <div className="space-y-6">

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          1
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Read the AI feedback carefully.
                        </p>

                      </div>

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          2
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Practice the improved answer aloud.
                        </p>

                      </div>

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          3
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Record yourself and improve confidence.
                        </p>

                      </div>

                      <div className="flex gap-4">

                        <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                          4
                        </div>

                        <p className="text-slate-700 dark:text-slate-300">
                          Continue practicing with more AI interview questions.
                        </p>

                      </div>

                    </div>

                  </div>

                </div>

                <button
                  onClick={nextQuestion}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-bold text-lg transition"
                >
                  ➜ Next Question
                </button>

              </div>

            )}
                        {/* ================= EMPTY STATE ================= */}

            {!review && (

              <div className="mt-10 bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-16 text-center transition-colors">

                <div className="text-8xl mb-8">
                  🎤
                </div>

                <h2 className="text-4xl font-bold text-slate-800 dark:text-white">
                  Ready to Practice Your Interview?
                </h2>

                <p className="mt-6 max-w-3xl mx-auto text-lg leading-8 text-slate-600 dark:text-slate-400">

                  Our AI interviewer evaluates your answers just like a real
                  university interviewer. You'll receive detailed scores,
                  personalized feedback, stronger sample answers, and practical
                  suggestions to improve your confidence before your actual
                  college interview.

                </p>

                <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8 mt-14">

                  <div className="bg-blue-50 dark:bg-slate-800 rounded-3xl p-8">

                    <div className="text-5xl mb-5">
                      🎯
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
                      Real Questions
                    </h3>

                    <p className="text-slate-600 dark:text-slate-400">
                      Practice interview questions inspired by top universities.
                    </p>

                  </div>

                  <div className="bg-green-50 dark:bg-slate-800 rounded-3xl p-8">

                    <div className="text-5xl mb-5">
                      🤖
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
                      AI Evaluation
                    </h3>

                    <p className="text-slate-600 dark:text-slate-400">
                      Receive instant scores and detailed personalized feedback.
                    </p>

                  </div>

                  <div className="bg-purple-50 dark:bg-slate-800 rounded-3xl p-8">

                    <div className="text-5xl mb-5">
                      📈
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
                      Improve Answers
                    </h3>

                    <p className="text-slate-600 dark:text-slate-400">
                      Learn how to make your answers stronger and more memorable.
                    </p>

                  </div>

                  <div className="bg-orange-50 dark:bg-slate-800 rounded-3xl p-8">

                    <div className="text-5xl mb-5">
                      🚀
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
                      Build Confidence
                    </h3>

                    <p className="text-slate-600 dark:text-slate-400">
                      Practice repeatedly until you feel interview-ready.
                    </p>

                  </div>

                </div>

              </div>

            )}

            {/* ================= DISCLAIMER ================= */}

            <div className="mt-10 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded-3xl p-8 transition-colors">

              <h2 className="text-2xl font-bold text-yellow-700 dark:text-yellow-300 mb-4">
                ⚠ AI Interview Disclaimer
              </h2>

              <p className="leading-8 text-slate-700 dark:text-slate-300">

                This interview coach is powered by Artificial Intelligence and
                is intended for interview practice only. Scores and feedback are
                estimates based on your written response and should not be
                considered official admissions evaluations. Actual university
                interview outcomes depend on communication skills, personality,
                interviewer expectations, and many other real-world factors.

              </p>

            </div>

            {/* ================= FOOTER ================= */}

            <div className="mt-12 bg-slate-900 rounded-3xl p-10 text-center text-white">

              <h2 className="text-3xl font-bold">
                EduBridgeAI Interview Coach
              </h2>

              <p className="mt-5 max-w-3xl mx-auto leading-8 text-slate-300">

                Practice university interviews with AI, improve your confidence,
                strengthen your communication skills, and prepare for admissions
                at the world's top universities.

              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-6 text-slate-400">

                <span>🎤 Mock Interviews</span>

                <span>🤖 AI Feedback</span>

                <span>📈 Performance Analysis</span>

                <span>🚀 Admission Preparation</span>

              </div>

            </div>

          </div>

        </div>

      </div>

    </>

  );

}