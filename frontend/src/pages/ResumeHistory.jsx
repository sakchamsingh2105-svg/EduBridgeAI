import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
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

export default function ResumeHistory() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchResumes(user);
      } else {
        console.log("No user logged in");
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchResumes = async (user) => {
    try {
      const q = query(
        collection(db, "users", user.uid, "resumes"),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      setResumes(data);
    } catch (error) {
      console.error("Firestore Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteResume = async (resumeId) => {
    const user = auth.currentUser;

    if (!user) {
      alert("You must be logged in.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this resume analysis?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(resumeId);

      await deleteDoc(
        doc(db, "users", user.uid, "resumes", resumeId)
      );

      setResumes((currentResumes) =>
        currentResumes.filter(
          (resume) => resume.id !== resumeId
        )
      );

      console.log("✅ Resume analysis deleted successfully");
    } catch (error) {
      console.error("Delete Error:", error);
      alert("Failed to delete resume analysis.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) {
      return "Date unavailable";
    }

    try {
      return timestamp.toDate().toLocaleString();
    } catch {
      return "Date unavailable";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center text-2xl">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <h1 className="text-4xl font-bold text-blue-700 mb-8">
        📂 Resume History
      </h1>

      {resumes.length === 0 ? (
        <p>No resumes analyzed yet.</p>
      ) : (
        resumes.map((resume) => (
          <div
            key={resume.id}
            className="bg-white rounded-xl shadow p-6 mb-6"
          >
            <h2 className="text-2xl font-bold">
              {resume.fileName}
            </h2>

            <p className="text-gray-500 mt-2">
              🕒 Analyzed: {formatDate(resume.createdAt)}
            </p>

            <p className="mt-4">
              ATS Score:
              <span className="font-bold text-green-600 ml-2">
                {resume.atsScore}
              </span>
            </p>

            <p>
              Resume Score:
              <span className="font-bold text-blue-600 ml-2">
                {resume.resumeScore}/10
              </span>
            </p>

            <p className="mt-3">
              {resume.summary}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to={`/resume/${resume.id}`}
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
              >
                View Full Analysis
              </Link>

              <button
                onClick={() => deleteResume(resume.id)}
                disabled={deletingId === resume.id}
                className="bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white px-5 py-2 rounded-lg"
              >
                {deletingId === resume.id
                  ? "Deleting..."
                  : "Delete"}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}