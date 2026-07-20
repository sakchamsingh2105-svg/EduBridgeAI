import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

import { db } from "../firebase";

// =======================
// Save Recommendation
// =======================

export async function saveRecommendation(uid, report, profile) {
  await addDoc(
    collection(db, "users", uid, "recommendations"),
    {
      report,
      profile,
      createdAt: serverTimestamp(),
    }
  );
}

// =======================
// Get Recommendation History
// =======================

export async function getRecommendationHistory(uid) {
  const q = query(
    collection(db, "users", uid, "recommendations"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// =======================
// Get Single Recommendation
// =======================

export async function getRecommendation(uid, id) {
  const snapshot = await getDoc(
    doc(db, "users", uid, "recommendations", id)
  );

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}

// =======================
// Delete Recommendation
// =======================

export async function deleteRecommendation(uid, id) {
  await deleteDoc(
    doc(db, "users", uid, "recommendations", id)
  );
}