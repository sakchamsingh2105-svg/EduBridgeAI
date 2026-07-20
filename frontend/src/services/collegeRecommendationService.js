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

// Save recommendation
export async function saveCollegeRecommendation(uid, data) {
  const ref = await addDoc(
    collection(db, "users", uid, "collegeRecommendations"),
    {
      ...data,
      createdAt: serverTimestamp(),
    }
  );

  return ref.id;
}

// Get all recommendations
export async function getCollegeRecommendations(uid) {
  const q = query(
    collection(db, "users", uid, "collegeRecommendations"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// Get one recommendation
export async function getCollegeRecommendation(uid, id) {
  const snapshot = await getDoc(
    doc(
      db,
      "users",
      uid,
      "collegeRecommendations",
      id
    )
  );

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}