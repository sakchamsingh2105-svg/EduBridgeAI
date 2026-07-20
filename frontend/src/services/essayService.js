import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  orderBy,
  query,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";

import { db } from "../firebase";

// ===============================
// Save Essay Review
// ===============================
export async function saveEssayReview(uid, review) {
  console.log("========== SAVING ESSAY ==========");
  console.log("Project ID:", db.app.options.projectId);
  console.log("User UID:", uid);
  console.log("Essay Review Data:", review);

  const docRef = await addDoc(
    collection(db, "users", uid, "essays"),
    {
      ...review,
      createdAt: serverTimestamp(),
    }
  );

  console.log("✅ Essay saved successfully!");
  console.log("Document ID:", docRef.id);
  console.log("=================================");

  return docRef.id;
}

// ===============================
// Get Essay History
// ===============================
export async function getEssayHistory(uid) {
  const q = query(
    collection(db, "users", uid, "essays"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((docItem) => ({
    id: docItem.id,
    ...docItem.data(),
  }));
}

// ===============================
// Get Single Essay
// ===============================
export async function getEssayById(uid, essayId) {
  const essayRef = doc(
    db,
    "users",
    uid,
    "essays",
    essayId
  );

  const snapshot = await getDoc(essayRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}

// ===============================
// Delete Essay
// ===============================
export async function deleteEssay(uid, essayId) {
  await deleteDoc(
    doc(
      db,
      "users",
      uid,
      "essays",
      essayId
    )
  );

  console.log("🗑️ Essay deleted:", essayId);
}