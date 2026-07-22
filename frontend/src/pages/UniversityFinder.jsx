import { useState } from "react";
import axios from "axios";
import API_BASE_URL from "../config";

export default function UniversityFinder() {
  const [form, setForm] = useState({
    major: "",
    gpa: "",
    sat: "",
    englishTest: "",
    country: "",
    budget: "",
    preference: "Target",
  });

  const [loading, setLoading] = useState(false);
  const [universities, setUniversities] = useState([]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const findUniversities = async () => {
    try {
      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/university-finder`,
        form
      );

      setUniversities(response.data.universities);

    } catch (err) {
      console.error(err);
      alert("Failed to fetch universities.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-5xl font-bold text-center text-blue-700">
          🎓 University Finder
        </h1>

        <p className="text-center text-gray-600 mt-3">
          Discover universities that match your academic profile.
        </p>

        <div className="bg-white rounded-2xl shadow-xl mt-10 p-8">

          <div className="grid md:grid-cols-2 gap-6">

            <input
              name="major"
              placeholder="Intended Major"
              onChange={handleChange}
              className="border rounded-lg p-3"
            />

            <input
              name="gpa"
              placeholder="GPA / Percentage"
              onChange={handleChange}
              className="border rounded-lg p-3"
            />

            <input
              name="sat"
              placeholder="SAT Score (optional)"
              onChange={handleChange}
              className="border rounded-lg p-3"
            />

            <input
              name="englishTest"
              placeholder="IELTS / TOEFL / Duolingo"
              onChange={handleChange}
              className="border rounded-lg p-3"
            />

            <input
              name="country"
              placeholder="Preferred Country"
              onChange={handleChange}
              className="border rounded-lg p-3"
            />

            <input
              name="budget"
              placeholder="Annual Budget (USD)"
              onChange={handleChange}
              className="border rounded-lg p-3"
            />

            <select
              name="preference"
              onChange={handleChange}
              className="border rounded-lg p-3"
            >
              <option>Dream</option>
              <option>Target</option>
              <option>Safe</option>
            </select>

          </div>

          <button
            onClick={findUniversities}
            className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl text-lg font-semibold"
          >
            {loading ? "Searching..." : "Find Universities"}
          </button>

        </div>

        {universities.length > 0 && (

          <div className="mt-10 space-y-6">

            {universities.map((uni, index) => (

              <div
                key={index}
                className="bg-white rounded-2xl shadow-xl p-8"
              >

                <div className="flex justify-between items-center">

                  <h2 className="text-3xl font-bold text-blue-700">
                    {uni.name}
                  </h2>

                  <span className="text-2xl font-bold text-green-600">
                    {uni.match}% Match
                  </span>

                </div>

                <div className="grid md:grid-cols-2 gap-4 mt-6">

                  <p><strong>Country:</strong> {uni.country}</p>

                  <p><strong>Tuition:</strong> {uni.tuition}</p>

                  <p><strong>Acceptance Rate:</strong> {uni.acceptanceRate}</p>

                  <p><strong>Difficulty:</strong> {uni.difficulty}</p>

                  <p><strong>Scholarships:</strong> {uni.scholarships}</p>

                </div>

                <div className="mt-6 bg-blue-50 rounded-xl p-5">

                  <h3 className="font-bold text-lg">
                    Why this university?
                  </h3>

                  <p className="mt-2">
                    {uni.reason}
                  </p>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}