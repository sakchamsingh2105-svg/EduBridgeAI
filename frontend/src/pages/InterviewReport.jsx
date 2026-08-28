import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { auth, db } from "../firebase";

import {
  doc,
  getDoc,
} from "firebase/firestore";

export default function InterviewReport() {
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [interview, setInterview] = useState(null);

  useEffect(() => {
    loadInterview();
  }, []);

  async function loadInterview() {
    try {
      const ref = doc(
        db,
        "users",
        auth.currentUser.uid,
        "interviews",
        id
      );

      const snapshot = await getDoc(ref);

      if (snapshot.exists()) {
        setInterview(snapshot.data());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">

        <h1 className="text-4xl font-bold">
          Interview Not Found
        </h1>

        <Link
          to="/interview-history"
          className="mt-8 px-6 py-3 rounded-xl bg-blue-600 text-white"
        >
          Back
        </Link>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">

      <div className="max-w-6xl mx-auto p-8">

        <Link
          to="/interview-history"
          className="text-blue-600 font-semibold"
        >
          ← Back to Interview History
        </Link>

        <div className="mt-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-10">

          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
            🎤 {interview.university}
          </h1>

          <div className="grid md:grid-cols-6 gap-5 mt-10">

            {[
              ["Overall", interview.overallScore],
              ["Confidence", interview.confidence],
              ["Clarity", interview.clarity],
              ["Authenticity", interview.authenticity],
              ["Leadership", interview.leadership],
              ["Communication", interview.communication],
            ].map(([title, score]) => (

              <div
                key={title}
                className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-6 text-center"
              >

                <h3 className="font-semibold text-slate-500 dark:text-slate-400">
                  {title}
                </h3>

                <p className="mt-3 text-3xl font-bold text-blue-600">
                  {score}
                </p>

              </div>

            ))}

          </div>

          <div className="mt-12">

            <h2 className="text-3xl font-bold text-green-600">
              ✅ Strengths
            </h2>

            <ul className="mt-6 space-y-3">

              {interview.strengths?.map((item, index) => (

                <li
                  key={index}
                  className="text-slate-700 dark:text-slate-300"
                >
                  • {item}
                </li>

              ))}

            </ul>

          </div>

          <div className="mt-12">

            <h2 className="text-3xl font-bold text-red-600">
              ❌ Weaknesses
            </h2>

            <ul className="mt-6 space-y-3">

              {interview.weaknesses?.map((item, index) => (

                <li
                  key={index}
                  className="text-slate-700 dark:text-slate-300"
                >
                  • {item}
                </li>

              ))}

            </ul>

          </div>

          <div className="mt-12">

            <h2 className="text-3xl font-bold">
              ✍ Improved Answer
            </h2>

            <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-slate-800 p-6 whitespace-pre-wrap">
              {interview.improvedAnswer}
            </div>

          </div>

          <div className="mt-12">

            <h2 className="text-3xl font-bold text-blue-600">
              🤖 AI Feedback
            </h2>

            <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-slate-800 p-6 whitespace-pre-wrap">
              {interview.feedback}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}