import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

// ============================
// Add New Application
// ============================

export async function addApplication(uid, application) {
  await addDoc(
    collection(db, "users", uid, "applications"),
    {
      ...application,

      // Always store progress as a number
      progress: Number(application.progress),

      createdAt: serverTimestamp(),
    }
  );
}

// ============================
// Get All Applications
// ============================

export async function getApplications(uid) {
  const q = query(
    collection(db, "users", uid, "applications"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }));
}

// ============================
// Update Application
// ============================

export async function updateApplication(
  uid,
  applicationId,
  data
) {
  await updateDoc(
    doc(db, "users", uid, "applications", applicationId),
    {
      ...data,

      // Keep progress numeric after edits
      progress: Number(data.progress),
    }
  );
}

// ============================
// Delete Application
// ============================

export async function deleteApplication(
  uid,
  applicationId
) {
  await deleteDoc(
    doc(db, "users", uid, "applications", applicationId)
  );
}