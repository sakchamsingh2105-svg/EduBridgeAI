import { useEffect, useState } from "react";

import { auth } from "../firebase";

import { getAnalytics } from "../services/admissionAnalyticsService";

export default function AdmissionAnalytics() {

  const [loading, setLoading] = useState(true);

  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {

    loadAnalytics();

  }, []);

  async function loadAnalytics() {

    if (!auth.currentUser) return;

    const data = await getAnalytics(auth.currentUser.uid);

    const latestResume =
      data.resumes.length > 0
        ? data.resumes[0]
        : null;

    const latestEssay =
      data.essays.length > 0
        ? data.essays[0]
        : null;

    const applications = data.applications;

    const totalApplications = applications.length;

    const submittedApplications =
      applications.filter(
        app =>
          app.status === "Submitted" ||
          app.status === "Accepted"
      ).length;

    const averageProgress =
      totalApplications === 0
        ? 0
        : Math.round(

            applications.reduce(
              (sum, app) => sum + Number(app.progress || 0),
              0
            ) / totalApplications

          );

    const resumeScore =
      latestResume?.resumeScore || 0;

    const essayScore =
      Number(latestEssay?.overallScore || 0);

    const readiness = Math.round(

      (
        resumeScore * 10 +
        essayScore +
        averageProgress
      ) / 3

    );

    setAnalytics({

      resumeScore,

      essayScore,

      readiness,

      totalApplications,

      submittedApplications,

      averageProgress,

      latestResume,

      latestEssay,

    });

    setLoading(false);

  }

  if (loading) {

    return (

      <div className="min-h-screen flex justify-center items-center">

        Loading Analytics...

      </div>

    );

  }

  return (

    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-7xl mx-auto">

        <h1 className="text-5xl font-bold mb-10">

          🎯 Admission Analytics

        </h1>

        <div className="grid md:grid-cols-4 gap-6">

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-lg font-bold">

              Admission Readiness

            </h2>

            <p className="text-5xl text-blue-600 mt-4 font-bold">

              {analytics.readiness}%

            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-lg font-bold">

              Resume Score

            </h2>

            <p className="text-5xl text-green-600 mt-4 font-bold">

              {analytics.resumeScore}/10

            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-lg font-bold">

              Essay Score

            </h2>

            <p className="text-5xl text-purple-600 mt-4 font-bold">

              {analytics.essayScore}

            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-lg font-bold">

              Applications

            </h2>

            <p className="text-5xl text-orange-600 mt-4 font-bold">

              {analytics.submittedApplications}/
              {analytics.totalApplications}

            </p>

          </div>

        </div>

        <div className="grid lg:grid-cols-2 gap-8 mt-10">

          <div className="bg-white rounded-2xl shadow-lg p-8">

            <h2 className="text-2xl font-bold mb-6">

              📄 Latest Resume Summary

            </h2>

            <p>

              {analytics.latestResume?.summary ||

                "No resume reviewed yet."}

            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">

            <h2 className="text-2xl font-bold mb-6">

              📝 Latest Essay Verdict

            </h2>

            <p>

              {analytics.latestEssay?.finalVerdict ||

                "No essay reviewed yet."}

            </p>

          </div>

        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 mt-10">

          <h2 className="text-2xl font-bold mb-6">

            📈 Application Progress

          </h2>

          <div className="w-full h-6 rounded-full bg-gray-200">

            <div

              className="bg-blue-600 h-6 rounded-full"

              style={{

                width: `${analytics.averageProgress}%`,

              }}

            />

          </div>

          <p className="mt-4 text-lg">

            Average Progress

            <strong>

              {" "}
              {analytics.averageProgress}%

            </strong>

          </p>

        </div>

      </div>

    </div>

  );

}