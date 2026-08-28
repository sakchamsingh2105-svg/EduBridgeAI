import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

// ======================================================
// APPLICATION COLLECTION
// users/{uid}/applications
// ======================================================

function applicationsCollection(uid) {
  return collection(db, "users", uid, "applications");
}

// ======================================================
// ADD APPLICATION
// ======================================================

export async function addApplication(uid, applicationData) {
  if (!uid) {
    throw new Error("User ID is required.");
  }

  const application = {
    university: applicationData.university || "",
    country: applicationData.country || "",
    deadline: applicationData.deadline || "",

    status: applicationData.status || "Not Started",

    essay: applicationData.essay || "Not Started",

    resume: applicationData.resume || "Not Started",

    recommendation:
      applicationData.recommendation || "Not Started",

    sat: applicationData.sat || "Not Submitted",

    progress: Number(applicationData.progress) || 0,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(
    applicationsCollection(uid),
    application
  );

  return {
    id: docRef.id,
    ...application,
  };
}

// ======================================================
// GET ALL APPLICATIONS
// ======================================================

export async function getApplications(uid) {
  if (!uid) {
    throw new Error("User ID is required.");
  }

  const snapshot = await getDocs(
    applicationsCollection(uid)
  );

  const applications = snapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data();

    return {
      id: docSnapshot.id,
      ...data,
    };
  });

  // Sort newest first
  applications.sort((a, b) => {
    const aTime = a.createdAt?.seconds || 0;
    const bTime = b.createdAt?.seconds || 0;

    return bTime - aTime;
  });

  return applications;
}

// ======================================================
// DELETE APPLICATION
// ======================================================

export async function deleteApplication(uid, applicationId) {
  if (!uid) {
    throw new Error("User ID is required.");
  }

  if (!applicationId) {
    throw new Error("Application ID is required.");
  }

  await deleteDoc(
    doc(
      db,
      "users",
      uid,
      "applications",
      applicationId
    )
  );
}