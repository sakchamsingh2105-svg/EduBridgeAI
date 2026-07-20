import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { auth, db } from "../firebase";

import {
  doc,
  getDoc,
} from "firebase/firestore";

export default function ViewResume() {

  const { id } = useParams();

  const [resume, setResume] = useState(null);

  useEffect(() => {

    loadResume();

  }, []);

  const loadResume = async () => {

    const user = auth.currentUser;

    if (!user) return;

    const ref = doc(
      db,
      "users",
      user.uid,
      "resumes",
      id
    );

    const snapshot = await getDoc(ref);

    if (snapshot.exists()) {

      setResume(snapshot.data());

    }

  };

  if (!resume)
    return (
      <div className="p-10 text-xl">
        Loading...
      </div>
    );

  return (

    <div className="min-h-screen bg-gray-100 p-10">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-4xl font-bold text-blue-700 mb-10">
          📄 Resume Analysis
        </h1>

        <div className="grid grid-cols-2 gap-6">

          <div className="bg-green-600 text-white rounded-xl p-6">
            <h2 className="text-xl font-bold">
              ATS Score
            </h2>

            <p className="text-5xl mt-4">
              {resume.atsScore}
            </p>
          </div>

          <div className="bg-blue-600 text-white rounded-xl p-6">
            <h2 className="text-xl font-bold">
              Resume Score
            </h2>

            <p className="text-5xl mt-4">
              {resume.resumeScore}/10
            </p>
          </div>

        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-8">

          <h2 className="text-2xl font-bold mb-4">
            Summary
          </h2>

          <p>{resume.summary}</p>

        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-8">

          <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-2xl font-bold text-green-700 mb-4">
              Strengths
            </h2>

            <ul className="list-disc ml-6">

              {resume.strengths?.map((item, index) => (
                <li key={index}>{item}</li>
              ))}

            </ul>

          </div>

          <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-2xl font-bold text-red-600 mb-4">
              Weaknesses
            </h2>

            <ul className="list-disc ml-6">

              {resume.weaknesses?.map((item, index) => (
                <li key={index}>{item}</li>
              ))}

            </ul>

          </div>

        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-8">

          <h2 className="text-2xl font-bold mb-4">
            Technical Skills
          </h2>

          <div className="flex flex-wrap gap-3">

            {resume.technicalSkills?.map((skill,index)=>(
              <span
                key={index}
                className="bg-blue-100 px-4 py-2 rounded-full"
              >
                {skill}
              </span>
            ))}

          </div>

        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-8">

          <h2 className="text-2xl font-bold mb-4">
            Missing Skills
          </h2>

          <div className="flex flex-wrap gap-3">

            {resume.missingSkills?.map((skill,index)=>(
              <span
                key={index}
                className="bg-red-100 px-4 py-2 rounded-full"
              >
                {skill}
              </span>
            ))}

          </div>

        </div>

        <div className="bg-white rounded-xl shadow p-6 mt-8">

          <h2 className="text-2xl font-bold mb-4">
            Suggestions
          </h2>

          <ol className="list-decimal ml-6 space-y-2">

            {resume.suggestions?.map((item,index)=>(
              <li key={index}>{item}</li>
            ))}

          </ol>

        </div>

        <div className="bg-indigo-600 text-white rounded-xl shadow p-6 mt-8">

          <h2 className="text-2xl font-bold">
            Final Verdict
          </h2>

          <p className="mt-4">
            {resume.verdict}
          </p>

        </div>

      </div>

    </div>

  );

}