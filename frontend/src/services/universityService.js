import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db, auth } from "../firebase";

// Save a university
export async function saveUniversity(university) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("User not logged in.");
  }

  // Check if already saved
  const q = query(
    collection(db, "savedUniversities"),
    where("userId", "==", user.uid),
    where("name", "==", university.name)
  );

  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    return {
      success: false,
      message: "University already saved.",
    };
  }

  await addDoc(collection(db, "savedUniversities"), {
    userId: user.uid,
    name: university.name,
    country: university.country,
    match: university.match,
    category: university.category,
    acceptanceRate: university.acceptanceRate,
    scholarship: university.scholarship,
    reason: university.reason,
    createdAt: new Date(),
  });

  return {
    success: true,
    message: "University saved successfully!",
  };
}

// Get all saved universities
export async function getSavedUniversities() {
  const user = auth.currentUser;

  if (!user) return [];

  const q = query(
    collection(db, "savedUniversities"),
    where("userId", "==", user.uid)
  );

  const snapshot = await getDocs(q);

  const universities = [];

  snapshot.forEach((document) => {
    universities.push({
      id: document.id,
      ...document.data(),
    });
  });

  return universities;
}

// Delete a saved university
export async function deleteUniversity(id) {
  await deleteDoc(doc(db, "savedUniversities", id));
}
