import { useEffect, useState } from "react";
import axios from "axios";

import { auth } from "../firebase";
import { getProfile } from "../services/profileService";
import API_BASE_URL from "../config";

export default function ScholarshipFinder() {

  const [formData, setFormData] = useState({
    country: "",
    major: "",
    percentage: "",
    sat: "",
    income: "",
    financialAid: "Yes",
  });

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [scholarships, setScholarships] = useState([]);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {

    if (!auth.currentUser) {
      setProfileLoading(false);
      return;
    }

    try {

      const profile = await getProfile(auth.currentUser.uid);

      setFormData((prev) => ({
        ...prev,
        country: profile?.country || "",
        major: profile?.major || "",
        percentage: profile?.percentage || "",
        sat: profile?.sat || "",
      }));

    } catch (error) {

      console.error(error);

    } finally {

      setProfileLoading(false);

    }

  }

  const handleChange = (e) => {

    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  };

  const findScholarships = async () => {

    try {

      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/scholarship-finder`,
        formData
      );

      setScholarships(response.data);

    } catch (err) {

      console.error(err);
      alert("Failed to fetch scholarships.");

    } finally {

      setLoading(false);

    }

  };

  if (profileLoading) {

    return (

      <div className="min-h-screen flex items-center justify-center">

        <h1 className="text-3xl font-bold">
          Loading Profile...
        </h1>

      </div>

    );

  }

  return (

    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-10">

        <h1 className="text-5xl font-bold text-blue-700 mb-3">

          💰 AI Scholarship Finder

        </h1>

        <p className="text-gray-600 mb-10">

          Discover scholarships personalized to your academic profile.

        </p>

        <div className="grid md:grid-cols-2 gap-5">

          <input
            name="country"
            value={formData.country}
            readOnly
            className="border p-3 rounded-lg bg-gray-100"
          />

          <input
            name="major"
            value={formData.major}
            readOnly
            className="border p-3 rounded-lg bg-gray-100"
          />

          <input
            name="percentage"
            value={formData.percentage}
            readOnly
            className="border p-3 rounded-lg bg-gray-100"
          />

          <input
            name="sat"
            value={formData.sat}
            readOnly
            className="border p-3 rounded-lg bg-gray-100"
          />

          <input
            name="income"
            value={formData.income}
            placeholder="Annual Family Income (USD)"
            onChange={handleChange}
            className="border p-3 rounded-lg"
          />

          <select
            name="financialAid"
            value={formData.financialAid}
            onChange={handleChange}
            className="border p-3 rounded-lg"
          >

            <option>Yes</option>
            <option>No</option>

          </select>

        </div>

        <button
          onClick={findScholarships}
          disabled={loading}
          className="mt-8 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold text-lg"
        >

          {loading
            ? "Finding Scholarships..."
            : "Find Scholarships"}

        </button>

        <div className="mt-12 space-y-8">

          {scholarships.map((s, index) => (

            <div
              key={index}
              className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8"
            >

              <div className="flex justify-between items-start">

                <div>

                  <h2 className="text-3xl font-bold text-blue-700">

                    {s.name}

                  </h2>

                  <p className="text-gray-500 mt-1">

                    {s.organization}

                  </p>

                </div>

                <span className="bg-blue-100 text-blue-700 px-5 py-2 rounded-full font-bold">

                  {s.match}

                </span>

              </div>

              <div className="grid md:grid-cols-2 gap-8 mt-8">

                <div>

                  <p>
                    <strong>💰 Amount:</strong> {s.amount}
                  </p>

                  <p className="mt-2">
                    <strong>⏰ Deadline:</strong> {s.deadline}
                  </p>

                  <p className="mt-2">
                    <strong>⭐ Priority:</strong> {s.priority}
                  </p>

                  <p className="mt-2">
                    <strong>📊 Difficulty:</strong> {s.difficulty}
                  </p>

                </div>

                <div>

                  <h3 className="font-bold">

                    Eligibility

                  </h3>

                  <p className="mt-2 text-gray-700">

                    {s.eligibility}

                  </p>

                </div>

              </div>

              <div className="mt-8">

                <h3 className="font-bold text-lg">

                  🤖 Why this scholarship?

                </h3>

                <p className="mt-3 text-gray-700">

                  {s.reason}

                </p>

              </div>

              <div className="mt-8">

                <h3 className="font-bold text-lg">

                  💡 AI Tips

                </h3>

                <p className="mt-3 text-gray-700">

                  {s.tips}

                </p>

              </div>

              <div className="mt-8">

                <h3 className="font-bold text-lg">

                  📄 Required Documents

                </h3>

                <ul className="list-disc ml-6 mt-3 space-y-2">

                  {s.documents?.map((doc, i) => (

                    <li key={i}>

                      {doc}

                    </li>

                  ))}

                </ul>

              </div>

              <a
                href={s.link}
                target="_blank"
                rel="noreferrer"
                className="inline-block mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold"
              >

                Apply Now →

              </a>

            </div>

          ))}

        </div>

      </div>

    </div>

  );

}