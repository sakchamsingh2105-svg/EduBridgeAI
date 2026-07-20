import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { auth, db } from "../firebase";

import { doc, getDoc } from "firebase/firestore";

export default function InterviewDetails() {

  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [interview, setInterview] = useState(null);

  useEffect(() => {
    loadInterview();
  }, []);

  async function loadInterview() {

    try {

      const user = auth.currentUser;

      if (!user) return;

      const document = await getDoc(
        doc(db, "users", user.uid, "interviews", id)
      );

      if (document.exists()) {
        setInterview(document.data());
      }

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  }

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold">
          Loading...
        </h1>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <h1 className="text-3xl font-bold">
          Interview not found.
        </h1>
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl p-10">

        <div className="flex justify-between items-center">

          <h1 className="text-5xl font-bold text-blue-700">
            🎤 Interview Report
          </h1>

          <Link
            to="/interview-history"
            className="bg-blue-600 text-white px-5 py-3 rounded-xl"
          >
            ← Back
          </Link>

        </div>

        <div className="mt-10">

          <h2 className="text-3xl font-bold">
            {interview.university}
          </h2>

          <p className="text-gray-500 mt-2">
            {interview.createdAt?.toDate().toLocaleString()}
          </p>

        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-10">

          <ScoreCard
            title="Overall"
            score={interview.overallScore}
          />

          <ScoreCard
            title="Confidence"
            score={interview.confidence}
          />

          <ScoreCard
            title="Clarity"
            score={interview.clarity}
          />

          <ScoreCard
            title="Leadership"
            score={interview.leadership}
          />

          <ScoreCard
            title="Communication"
            score={interview.communication}
          />

          <ScoreCard
            title="Authenticity"
            score={interview.authenticity}
          />

        </div>

        <Section
          title="Interview Question"
          content={interview.question}
        />

        <Section
          title="Your Answer"
          content={interview.answer}
        />

        <ListSection
          title="Strengths"
          items={interview.strengths}
          color="green"
        />

        <ListSection
          title="Weaknesses"
          items={interview.weaknesses}
          color="red"
        />

        <Section
          title="AI Feedback"
          content={interview.feedback}
        />

        <Section
          title="Improved Answer"
          content={interview.improvedAnswer}
        />

      </div>

    </div>

  );

}

function ScoreCard({ title, score }) {

  return (

    <div className="bg-blue-600 text-white rounded-2xl p-6 text-center">

      <h3 className="text-xl font-bold">
        {title}
      </h3>

      <p className="text-5xl mt-4">
        {score}
      </p>

    </div>

  );

}

function Section({ title, content }) {

  return (

    <div className="bg-white border rounded-2xl p-6 mt-8">

      <h2 className="text-2xl font-bold mb-4">
        {title}
      </h2>

      <p>{content}</p>

    </div>

  );

}

function ListSection({ title, items, color }) {

  return (

    <div className="bg-white border rounded-2xl p-6 mt-8">

      <h2
        className={`text-2xl font-bold mb-4 ${
          color === "green"
            ? "text-green-700"
            : "text-red-700"
        }`}
      >
        {title}
      </h2>

      <ul className="list-disc ml-6">

        {items?.map((item, index) => (
          <li key={index}>{item}</li>
        ))}

      </ul>

    </div>

  );

}