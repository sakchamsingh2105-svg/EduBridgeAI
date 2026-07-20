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

  // ==========================
  // Auto Progress Calculator
  // ==========================

  function calculateProgress(data) {

    let progress = 0;

    if (
      data.status === "In Progress" ||
      data.status === "Submitted" ||
      data.status === "Accepted"
    ) {
      progress += 20;
    }

    if (data.essay === "Complete") {
      progress += 20;
    }

    if (data.resume === "Complete") {
      progress += 20;
    }

    if (data.recommendation === "Complete") {
      progress += 20;
    }

    if (data.sat === "Submitted") {
      progress += 20;
    }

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

    // Always calculate again before saving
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

    await deleteApplication(
      auth.currentUser.uid,
      id
    );

    loadApplications();

  }

  return (

    <div className="min-h-screen bg-gray-100 p-8">

      <div className="max-w-7xl mx-auto">

        <h1 className="text-4xl font-bold mb-8">
          🎓 Application Tracker
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-8 mb-10"
        >

          <div className="grid md:grid-cols-2 gap-6">

            <input
              name="university"
              placeholder="University"
              value={formData.university}
              onChange={handleChange}
              className="border rounded-lg p-3"
              required
            />

            <input
              name="country"
              placeholder="Country"
              value={formData.country}
              onChange={handleChange}
              className="border rounded-lg p-3"
            />

            <input
              type="date"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              className="border rounded-lg p-3"
            />

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="border rounded-lg p-3"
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
              className="border rounded-lg p-3"
            >
              <option>Not Started</option>
              <option>In Progress</option>
              <option>Complete</option>
            </select>

            <select
              name="resume"
              value={formData.resume}
              onChange={handleChange}
              className="border rounded-lg p-3"
            >
              <option>Not Started</option>
              <option>Complete</option>
            </select>

            <select
              name="recommendation"
              value={formData.recommendation}
              onChange={handleChange}
              className="border rounded-lg p-3"
            >
              <option>Not Started</option>
              <option>Pending</option>
              <option>Complete</option>
            </select>

            <select
              name="sat"
              value={formData.sat}
              onChange={handleChange}
              className="border rounded-lg p-3"
            >
              <option>Not Submitted</option>
              <option>Submitted</option>
            </select>

          </div>

          <div className="mt-6">

            <p className="font-semibold mb-2">
              Current Progress
            </p>

            <div className="w-full bg-gray-200 rounded-full h-4">

              <div
                className="bg-blue-600 h-4 rounded-full transition-all"
                style={{
                  width: `${formData.progress}%`,
                }}
              />

            </div>

            <p className="mt-2 text-blue-600 font-bold">
              {formData.progress}%
            </p>

          </div>

          <button
            className="mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg"
          >
            Add University
          </button>

        </form>

        <div className="grid lg:grid-cols-2 gap-8">

          {applications.map((application) => (

            <ApplicationCard
              key={application.id}
              application={application}
              onDelete={handleDelete}
            />

          ))}

        </div>

      </div>

    </div>

  );

}