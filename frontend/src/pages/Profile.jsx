import { useEffect, useState } from "react";
import { auth } from "../firebase";
import {
  saveProfile,
  getProfile,
} from "../services/profileService";

export default function Profile() {

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    fullName: "",
    currentClass: "",
    school: "",
    country: "",
    major: "",
    percentage: "",
    sat: "",
    dreamUniversity: "",
    extracurriculars: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {

    if (!auth.currentUser) return;

    const data = await getProfile(
      auth.currentUser.uid
    );

    if (data) {
      setProfile(data);
    }

    setLoading(false);

  }

  function handleChange(e) {

    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });

  }

  async function handleSave(e) {

    e.preventDefault();

    if (!auth.currentUser) return;

    try {

      setSaving(true);

      await saveProfile(
        auth.currentUser.uid,
        profile
      );

      alert("✅ Profile saved successfully.");

    } catch (err) {

      console.error(err);

      alert("Failed to save profile.");

    } finally {

      setSaving(false);

    }

  }

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center text-2xl">
        Loading...
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gray-100 p-8">

      <div className="max-w-5xl mx-auto bg-white shadow-xl rounded-2xl p-8">

        <h1 className="text-4xl font-bold text-blue-700 mb-8">

          👤 Student Profile

        </h1>

        <form
          onSubmit={handleSave}
          className="grid md:grid-cols-2 gap-6"
        >

          <input
            name="fullName"
            placeholder="Full Name"
            value={profile.fullName}
            onChange={handleChange}
            className="border rounded-lg p-3"
          />

          <input
            name="currentClass"
            placeholder="Current Class"
            value={profile.currentClass}
            onChange={handleChange}
            className="border rounded-lg p-3"
          />

          <input
            name="school"
            placeholder="School"
            value={profile.school}
            onChange={handleChange}
            className="border rounded-lg p-3"
          />

          <input
            name="country"
            placeholder="Country"
            value={profile.country}
            onChange={handleChange}
            className="border rounded-lg p-3"
          />

          <input
            name="major"
            placeholder="Intended Major"
            value={profile.major}
            onChange={handleChange}
            className="border rounded-lg p-3"
          />

          <input
            name="percentage"
            placeholder="Percentage / GPA"
            value={profile.percentage}
            onChange={handleChange}
            className="border rounded-lg p-3"
          />

          <input
            name="sat"
            placeholder="SAT Score"
            value={profile.sat}
            onChange={handleChange}
            className="border rounded-lg p-3"
          />

          <input
            name="dreamUniversity"
            placeholder="Dream University"
            value={profile.dreamUniversity}
            onChange={handleChange}
            className="border rounded-lg p-3"
          />

          <textarea
            name="extracurriculars"
            placeholder="Extracurricular Activities"
            value={profile.extracurriculars}
            onChange={handleChange}
            rows="5"
            className="border rounded-lg p-3 md:col-span-2"
          />

          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold md:col-span-2"
          >
            {saving ? "Saving..." : "💾 Save Profile"}
          </button>

        </form>

      </div>

    </div>

  );

}