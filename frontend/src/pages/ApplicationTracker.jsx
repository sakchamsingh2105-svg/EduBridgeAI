import { useEffect, useState } from "react";
import { auth } from "../firebase";

import {
  addApplication,
  getApplications,
  deleteApplication,
} from "../services/applicationService";

import ApplicationCard from "../components/ApplicationCard";

export default function ApplicationTracker() {
  const [applications, setApplications] = useState([]);

  const [formData, setFormData] = useState({
    university: "",
    country: "",
    deadline: "",
    status: "Not Started",
    essay: "Not Started",
    resume: "Not Started",
    recommendation: "Not Started",
    sat: "Not Submitted",
    progress: 0,
  });

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    if (!auth.currentUser) return;

    const data = await getApplications(auth.currentUser.uid);

    setApplications(data);
  }

  function calculateProgress(data) {
    let progress = 0;

    if (
      data.status === "In Progress" ||
      data.status === "Submitted" ||
      data.status === "Accepted"
    ) {
      progress += 20;
    }

    if (data.essay === "Complete") progress += 20;
    if (data.resume === "Complete") progress += 20;
    if (data.recommendation === "Complete") progress += 20;
    if (data.sat === "Submitted") progress += 20;

    return progress;
  }

  function handleChange(e) {
    const updatedData = {
      ...formData,
      [e.target.name]: e.target.value,
    };

    updatedData.progress = calculateProgress(updatedData);

    setFormData(updatedData);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!auth.currentUser) return;

    const applicationToSave = {
      ...formData,
      progress: calculateProgress(formData),
    };

    await addApplication(
      auth.currentUser.uid,
      applicationToSave
    );

    setFormData({
      university: "",
      country: "",
      deadline: "",
      status: "Not Started",
      essay: "Not Started",
      resume: "Not Started",
      recommendation: "Not Started",
      sat: "Not Submitted",
      progress: 0,
    });

    loadApplications();
  }

  async function handleDelete(id) {
    if (!auth.currentUser) return;

    await deleteApplication(auth.currentUser.uid, id);

    loadApplications();
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors p-8">

      <div className="max-w-7xl mx-auto">

        <h1 className="text-4xl font-bold mb-8 text-slate-900 dark:text-white">
          🎓 Application Tracker
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-8 mb-10 transition-colors"
        >

          <div className="grid md:grid-cols-2 gap-6">

            <input
              name="university"
              placeholder="University"
              value={formData.university}
              onChange={handleChange}
              required
              className="border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />

            <input
              name="country"
              placeholder="Country"
              value={formData.country}
              onChange={handleChange}
              className="border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />

            <input
              type="date"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              className="border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            >
              <option>Not Started</option>
              <option>In Progress</option>
              <option>Submitted</option>
              <option>Accepted</option>
              <option>Rejected</option>
            </select>

            <select
              name="essay"
              value={formData.essay}
              onChange={handleChange}
              className="border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            >
              <option>Not Started</option>
              <option>In Progress</option>
              <option>Complete</option>
            </select>

            <select
              name="resume"
              value={formData.resume}
              onChange={handleChange}
              className="border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            >
              <option>Not Started</option>
              <option>Complete</option>
            </select>

            <select
              name="recommendation"
              value={formData.recommendation}
              onChange={handleChange}
              className="border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            >
              <option>Not Started</option>
              <option>Pending</option>
              <option>Complete</option>
            </select>

            <select
              name="sat"
              value={formData.sat}
              onChange={handleChange}
              className="border border-slate-300 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            >
              <option>Not Submitted</option>
              <option>Submitted</option>
            </select>

          </div>
                    <div className="mt-8">

            <p className="font-semibold mb-2 text-slate-900 dark:text-white">
              Current Progress
            </p>

            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4">

              <div
                className="bg-blue-600 h-4 rounded-full transition-all duration-500"
                style={{
                  width: `${formData.progress}%`,
                }}
              />

            </div>

            <p className="mt-3 text-blue-600 dark:text-blue-400 font-bold text-lg">
              {formData.progress}%
            </p>

          </div>

          <button
            type="submit"
            className="mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition"
          >
            Add University
          </button>

        </form>

        {/* Saved Applications */}

        {applications.length === 0 ? (

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-12 text-center transition-colors">

            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              No Applications Yet
            </h2>

            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Add your first university application above.
            </p>

          </div>

        ) : (

          <div className="grid lg:grid-cols-2 gap-8">

            {applications.map((application) => (

              <ApplicationCard
                key={application.id}
                application={application}
                onDelete={handleDelete}
              />

            ))}

          </div>

        )}

      </div>

    </div>
  );
}