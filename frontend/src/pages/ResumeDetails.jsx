import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { auth, db } from "../firebase";

import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function ResumeDetails() {
  const { id } = useParams();

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("You must be logged in to view this analysis.");
        setLoading(false);
        return;
      }

      try {
        const resumeRef = doc(
          db,
          "users",
          user.uid,
          "resumes",
          id
        );

        const resumeSnapshot = await getDoc(resumeRef);

        if (resumeSnapshot.exists()) {
          setResume({
            id: resumeSnapshot.id,
            ...resumeSnapshot.data(),
          });
        } else {
          setError("Resume analysis not found.");
        }
      } catch (err) {
        console.error("Error loading resume:", err);
        setError("Failed to load resume analysis.");
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-2xl font-semibold">
          Loading analysis...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
        <p className="text-xl text-red-600 font-semibold">
          {error}
        </p>

        <Link
          to="/history"
          className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          Back to Resume History
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">

        <Link
          to="/history"
          className="inline-block mb-6 text-blue-600 font-semibold"
        >
          ← Back to Resume History
        </Link>

        <div className="bg-white rounded-2xl shadow-xl p-8">

          <h1 className="text-4xl font-bold text-blue-700">
            📄 Resume Analysis
          </h1>

          <h2 className="text-2xl font-bold mt-4">
            {resume.fileName}
          </h2>

          <div className="grid md:grid-cols-2 gap-6 mt-8">

            <div className="bg-green-600 text-white rounded-xl p-6">
              <h3 className="text-xl font-bold">
                ATS Score
              </h3>

              <p className="text-5xl mt-4">
                {resume.atsScore}
              </p>
            </div>

            <div className="bg-blue-600 text-white rounded-xl p-6">
              <h3 className="text-xl font-bold">
                Resume Score
              </h3>

              <p className="text-5xl mt-4">
                {resume.resumeScore}/10
              </p>
            </div>

          </div>

          <Section title="📋 Summary">
            <p>{resume.summary}</p>
          </Section>

          <div className="grid md:grid-cols-2 gap-6">

            <ListSection
              title="💪 Strengths"
              items={resume.strengths}
            />

            <ListSection
              title="⚠️ Weaknesses"
              items={resume.weaknesses}
            />

          </div>

          <ListSection
            title="💻 Technical Skills"
            items={resume.technicalSkills}
          />

          <ListSection
            title="🤝 Soft Skills"
            items={resume.softSkills}
          />

          <ListSection
            title="🚨 Missing Skills"
            items={resume.missingSkills}
          />

          <Section title="📁 Project Review">
            <p>{resume.projectReview}</p>
          </Section>

          <Section title="🎓 Education Review">
            <p>{resume.educationReview}</p>
          </Section>

          <Section title="💼 Experience Review">
            <p>{resume.experienceReview}</p>
          </Section>

          <Section title="👑 Leadership Review">
            <p>{resume.leadershipReview}</p>
          </Section>

          <Section title="📝 Formatting Review">
            <p>{resume.formattingReview}</p>
          </Section>

          <Section title="✍️ Grammar Review">
            <p>{resume.grammarReview}</p>
          </Section>

          <ListSection
            title="📌 Suggestions"
            items={resume.suggestions}
          />

          <div className="bg-indigo-600 text-white rounded-xl p-6 mt-6">
            <h2 className="text-2xl font-bold">
              Final Verdict
            </h2>

            <p className="mt-4">
              {resume.verdict}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white border rounded-xl p-6 mt-6">
      <h2 className="text-2xl font-bold mb-4">
        {title}
      </h2>

      {children}
    </div>
  );
}

function ListSection({ title, items }) {
  return (
    <div className="bg-white border rounded-xl p-6 mt-6">
      <h2 className="text-2xl font-bold mb-4">
        {title}
      </h2>

      {items && items.length > 0 ? (
        <ul className="list-disc ml-6 space-y-2">
          {items.map((item, index) => (
            <li key={index}>
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">
          No information available.
        </p>
      )}
    </div>
  );
}