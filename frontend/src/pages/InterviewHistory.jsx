import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { auth, db } from "../firebase";

import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  deleteDoc,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

export default function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchHistory(user);
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  async function fetchHistory(user) {
    try {
      const q = query(
        collection(db, "users", user.uid, "interviews"),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      setInterviews(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function deleteInterview(id) {
    const user = auth.currentUser;

    if (!user) return;

    const confirmed = window.confirm(
      "Delete this interview permanently?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await deleteDoc(
        doc(db, "users", user.uid, "interviews", id)
      );

      setInterviews((current) =>
        current.filter((item) => item.id !== id)
      );
    } catch (error) {
      console.error(error);
      alert("Unable to delete interview.");
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(timestamp) {
    if (!timestamp) return "Unknown";

    return timestamp.toDate().toLocaleString();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold">
          Loading Interview History...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-5xl font-bold text-blue-700 mb-10">
          🎤 Interview History
        </h1>

        {interviews.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-10 text-center">

            <h2 className="text-3xl font-bold">
              No interviews completed yet.
            </h2>

            <p className="text-gray-500 mt-4">
              Practice your first AI interview to see it here.
            </p>

            <Link
              to="/interview-coach"
              className="inline-block mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl"
            >
              Start Interview
            </Link>

          </div>
        ) : (
          interviews.map((interview) => (
            <div
              key={interview.id}
              className="bg-white rounded-2xl shadow-xl p-8 mb-8"
            >

              <div className="flex justify-between items-start">

                <div>

                  <h2 className="text-3xl font-bold">
                    {interview.university}
                  </h2>

                  <p className="text-gray-500 mt-2">
                    {formatDate(interview.createdAt)}
                  </p>

                </div>

                <div className="text-right">

                  <h1 className="text-5xl font-bold text-blue-600">
                    {interview.overallScore}/10
                  </h1>

                  <p className="text-gray-500">
                    Overall Score
                  </p>

                </div>

              </div>

              <div className="mt-8">

                <h3 className="font-bold text-lg">
                  Interview Question
                </h3>

                <p className="mt-3 text-gray-700">
                  {interview.question}
                </p>

              </div>

              <div className="mt-6">

                <h3 className="font-bold text-lg">
                  Your Answer
                </h3>

                <p className="mt-3 text-gray-700">
                  {interview.answer}
                </p>

              </div>

              <div className="mt-8 flex flex-wrap gap-4">

                <Link
                  to={`/interview/${interview.id}`}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl"
                >
                  👁 View Full Report
                </Link>

                <button
                  onClick={() => deleteInterview(interview.id)}
                  disabled={deletingId === interview.id}
                  className="bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white px-6 py-3 rounded-xl"
                >
                  {deletingId === interview.id
                    ? "Deleting..."
                    : "🗑 Delete"}
                </button>

              </div>

            </div>
          ))
        )}

      </div>

    </div>
  );
}