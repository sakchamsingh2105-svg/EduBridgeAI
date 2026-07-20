import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

import { getProfile } from "./profileService";
import { getApplications } from "./applicationService";
import { getEssayHistory } from "./essayService";
import { getAnalytics } from "./analyticsService";

export async function getDashboardData(uid) {
  // Load profile
  const profile = await getProfile(uid);

  // Applications
  const applications = await getApplications(uid);

  // Essays
  const essays = await getEssayHistory(uid);

  // Analytics (includes resumes/interviews)
  const analytics = await getAnalytics(uid);

  // Firestore collections
  const comparisonSnapshot = await getDocs(
    collection(db, "users", uid, "universityComparisons")
  );

  const savedSnapshot = await getDocs(
    collection(db, "users", uid, "savedUniversities")
  );

  // Arrays
  const universityComparisons = comparisonSnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  const savedUniversities = savedSnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  // Counts
  const totalApplications = applications.length;

  const submittedApplications = applications.filter(
    (app) => app.status === "Submitted"
  ).length;

  const acceptedApplications = applications.filter(
    (app) => app.status === "Accepted"
  ).length;

  const pendingApplications = applications.filter(
    (app) =>
      app.status === "Pending" ||
      app.status === "In Progress"
  ).length;

  const totalEssays = essays.length;

  const totalResumeReviews = analytics.resumes.length;

  const totalInterviews = analytics.interviews.length;

  const totalComparisons = universityComparisons.length;

  const totalSavedUniversities = savedUniversities.length;

  // AI Admission Score
  const admissionScore = Math.min(
    100,
    Math.round(
      (
        totalEssays * 8 +
        totalResumeReviews * 10 +
        submittedApplications * 7 +
        ((Number(profile?.sat) || 1000) / 20)
      ) / 2
    )
  );

  return {
    profile,

    applications,

    totalApplications,

    submittedApplications,

    acceptedApplications,

    pendingApplications,

    totalEssays,

    totalResumeReviews,

    totalInterviews,

    totalComparisons,

    totalSavedUniversities,

    admissionScore,
  };
}