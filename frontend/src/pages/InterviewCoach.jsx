import { useState } from "react";
import axios from "axios";
import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import API_BASE_URL from "../config";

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
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl p-10">

        <h1 className="text-5xl font-bold text-blue-700">
          🎤 AI Interview Coach
        </h1>

        <p className="text-gray-600 mt-3 mb-8">
          Practice real admissions interviews with AI.
        </p>

        <select
          value={university}
          onChange={(e) => {
            setUniversity(e.target.value);
            setQuestion(defaultQuestions[e.target.value]);
            setReview(null);
            setAnswer("");
          }}
          className="w-full border rounded-xl p-4"
        >
          {interviewTypes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <div className="mt-8 bg-blue-50 rounded-xl p-6">

          <h2 className="text-2xl font-bold">
            Interview Question
          </h2>

          <p className="mt-4 text-lg">
            {question}
          </p>

        </div>

        <textarea
          rows={8}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type your answer..."
          className="mt-8 w-full border rounded-xl p-5"
        />

        <button
          onClick={evaluateAnswer}
          disabled={loading}
          className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold"
        >
          {loading ? "Evaluating..." : "Evaluate Answer"}
        </button>

        {review && (
          <div className="mt-10 space-y-8">

            <div className="grid md:grid-cols-6 gap-4">

              {[
                ["Overall", review.overallScore],
                ["Confidence", review.confidence],
                ["Clarity", review.clarity],
                ["Authenticity", review.authenticity],
                ["Leadership", review.leadership],
                ["Communication", review.communication],
              ].map(([label, score]) => (
                <div
                  key={label}
                  className="bg-blue-600 text-white rounded-xl p-4 text-center"
                >
                  <h3 className="font-bold">{label}</h3>
                  <p className="text-3xl mt-2">{score}</p>
                </div>
              ))}

            </div>

            <div className="bg-green-50 rounded-xl p-6">
              <h2 className="text-2xl font-bold">Strengths</h2>
              <ul className="list-disc ml-6 mt-3">
                {review.strengths?.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-red-50 rounded-xl p-6">
              <h2 className="text-2xl font-bold">Weaknesses</h2>
              <ul className="list-disc ml-6 mt-3">
                {review.weaknesses?.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white border rounded-xl p-6">
              <h2 className="text-2xl font-bold">Improved Answer</h2>
              <p className="mt-3">{review.improvedAnswer}</p>
            </div>

            <div className="bg-white border rounded-xl p-6">
              <h2 className="text-2xl font-bold">AI Feedback</h2>
              <p className="mt-3">{review.feedback}</p>
            </div>

            <button
              onClick={nextQuestion}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-bold"
            >
              Next Question →
            </button>

          </div>
        )}

      </div>

    </div>
  );
}