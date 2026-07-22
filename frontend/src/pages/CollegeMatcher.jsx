import { useState } from "react";
import axios from "axios";
import { saveUniversity } from "../services/universityService";
import API_BASE_URL from "../config";

export default function CollegeMatcher() {
  const [formData, setFormData] = useState({
    name: "",
    country: "",
    major: "",
    percentage: "",
    sat: "",
    budget: "",
    financialAid: "Yes",
    universitySize: "No Preference",
    researchInterest: "",
  });

  const [loading, setLoading] = useState(false);
  const [universities, setUniversities] = useState([]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setUniversities([]);

      const response = await axios.post(
        `${API_BASE_URL}/CollegeMatcher`,
        formData
      );

      setUniversities(response.data);

    } catch (error) {
      console.error(error);
      alert("Failed to generate recommendations.");
    } finally {
      setLoading(false);
    }
  };

  // ❤️ Save University
  const handleSaveUniversity = async (university) => {
    try {
      const result = await saveUniversity(university);
      alert(result.message);
    } catch (error) {
      console.error(error);
      alert("Failed to save university.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6">

      <div className="max-w-6xl mx-auto bg-white shadow-xl rounded-2xl p-10">

        <h1 className="text-4xl font-bold text-center text-blue-700">
          🎓 AI College Matcher
        </h1>

        <p className="text-center text-gray-600 mt-3">
          Enter your academic profile and let EduBridgeAI recommend the best
          universities for you.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 grid md:grid-cols-2 gap-6"
        >

          <div>
            <label className="font-semibold">
              Full Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              placeholder="Your Name"
            />
          </div>

          <div>
            <label className="font-semibold">
              Country
            </label>

            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              placeholder="India"
            />
          </div>

          <div>
            <label className="font-semibold">
              Intended Major
            </label>

            <input
              type="text"
              name="major"
              value={formData.major}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              placeholder="Computer Science"
            />
          </div>

          <div>
            <label className="font-semibold">
              Class 12 Percentage
            </label>

            <input
              type="number"
              name="percentage"
              value={formData.percentage}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              placeholder="95"
            />
          </div>

          <div>
            <label className="font-semibold">
              SAT Score (Optional)
            </label>

            <input
              type="number"
              name="sat"
              value={formData.sat}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              placeholder="1500"
            />
          </div>

          <div>
            <label className="font-semibold">
              Annual Budget (USD)
            </label>

            <input
              type="number"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              placeholder="10000"
            />
          </div>

          <div>
            <label className="font-semibold">
              Need Financial Aid?
            </label>

            <select
              name="financialAid"
              value={formData.financialAid}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
            >
              <option>Yes</option>
              <option>No</option>
            </select>
          </div>

          <div>
            <label className="font-semibold">
              Preferred University Size
            </label>

            <select
              name="universitySize"
              value={formData.universitySize}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
            >
              <option>No Preference</option>
              <option>Small</option>
              <option>Medium</option>
              <option>Large</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="font-semibold">
              Research Interests
            </label>

            <textarea
              name="researchInterest"
              value={formData.researchInterest}
              onChange={handleChange}
              rows="5"
              className="w-full mt-2 border rounded-lg p-3"
              placeholder="Artificial Intelligence, Machine Learning, Robotics..."
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-4 rounded-lg text-lg font-bold"
            >
              {loading
                ? "Finding Universities..."
                : "🎯 Find My Best Universities"}
            </button>
          </div>

        </form>

        {universities.length > 0 && (

  <div className="mt-12">

    <h2 className="text-3xl font-bold mb-6">
      🎓 Recommended Universities
    </h2>

    <div className="grid gap-6">

      {universities.map((uni, index) => (

        <div
          key={index}
          className="bg-gray-100 rounded-xl p-6 shadow-lg hover:shadow-xl transition"
        >

          <div className="flex justify-between items-start">

            <div>

              <h3 className="text-2xl font-bold text-blue-700">
                {uni.name}
              </h3>

              <p className="text-gray-500 mt-1">
                🌍 {uni.country}
              </p>

            </div>

            <button
              onClick={() => handleSaveUniversity(uni)}
              className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg font-semibold"
            >
              ❤️ Save
            </button>

          </div>

          <div className="grid md:grid-cols-2 gap-3 mt-6">

            <p>
              🎯 <strong>Match:</strong> {uni.match}
            </p>

            <p>
              🏆 <strong>Category:</strong> {uni.category}
            </p>

            <p>
              📉 <strong>Acceptance Rate:</strong>{" "}
              {uni.acceptanceRate}
            </p>

            <p>
              💰 <strong>Scholarship:</strong>{" "}
              {uni.scholarship}
            </p>

          </div>

          <div className="mt-6 border-t pt-5">

            <h4 className="font-bold text-lg mb-2">
              Why this university?
            </h4>

            <p className="text-gray-700 leading-7">
              {uni.reason}
            </p>

          </div>

        </div>

      ))}

    </div>

  </div>

)}

      </div>

    </div>

  );
}