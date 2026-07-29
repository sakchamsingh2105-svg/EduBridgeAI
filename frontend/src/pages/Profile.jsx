import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../components/Sidebar";

import { auth } from "../firebase";
import { getProfile, saveProfile } from "../services/profileService";

import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileCompletion from "../components/profile/ProfileCompletion";
import PersonalInformation from "../components/profile/PersonalInformation";
import AcademicInformation from "../components/profile/AcademicInformation";
import TestScores from "../components/profile/TestScores";
import DreamUniversities from "../components/profile/DreamUniversities";
import ActivitiesSection from "../components/profile/ActivitiesSection";
import SaveProfileButton from "../components/profile/SaveProfileButton";

export default function Profile() {
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({});

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    if (!auth.currentUser) return;

    try {
      const data = await getProfile(auth.currentUser.uid);

      if (data) {
        setProfile(data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Unable to load profile.");
    }
  }

  function handleChange(field, value) {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSave() {
    if (!auth.currentUser) return;

    setLoading(true);

    try {
      await saveProfile(auth.currentUser.uid, profile);

      toast.success("Profile saved successfully!");
    } catch (err) {
      console.error(err);

      toast.error("Failed to save profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Sidebar />

      <div className="ml-72 min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-300">

        <div className="max-w-7xl mx-auto p-10">

          <ProfileHeader />

          <ProfileCompletion profile={profile} />

          <div className="grid xl:grid-cols-2 gap-8">

            <PersonalInformation
              profile={profile}
              handleChange={handleChange}
            />

            <AcademicInformation
              profile={profile}
              handleChange={handleChange}
            />

            <TestScores
              profile={profile}
              handleChange={handleChange}
            />

            <DreamUniversities
              profile={profile}
              handleChange={handleChange}
            />

          </div>

          <div className="mt-8">

            <ActivitiesSection
              profile={profile}
              handleChange={handleChange}
            />

          </div>

          <SaveProfileButton
            loading={loading}
            onSave={handleSave}
          />

        </div>

      </div>
    </>
  );
}