import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

// Save comparison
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

// Get all comparisons
export async function getUniversityComparisons(uid) {
  const q = query(
    collection(db, "users", uid, "universityComparisons"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get one comparison
export async function getUniversityComparison(uid, id) {
  const snapshot = await getDoc(
    doc(db, "users", uid, "universityComparisons", id)
  );

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}