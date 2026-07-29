import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

// ==============================
// Save comparison
// ==============================
export async function saveUniversityComparison(uid, comparison) {
  const docRef = await addDoc(
    collection(db, "users", uid, "universityComparisons"),
    {
      ...comparison,
      createdAt: serverTimestamp(),
    }
  );

  return docRef.id;
}

// ==============================
// Get all comparisons
// ==============================
export async function getUniversityComparisons(uid) {
  const q = query(
    collection(db, "users", uid, "universityComparisons"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }));
}

// ==============================
// Get one comparison
// ==============================
export async function getUniversityComparison(uid, id) {
  const snapshot = await getDoc(
    doc(db, "users", uid, "universityComparisons", id)
  );

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}

// ==============================
// Delete comparison
// ==============================
export async function deleteUniversityComparison(uid, id) {
  await deleteDoc(
    doc(db, "users", uid, "universityComparisons", id)
  );
}