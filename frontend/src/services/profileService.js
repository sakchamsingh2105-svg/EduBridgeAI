import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

export async function saveProfile(uid, profile) {
  await setDoc(
    doc(db, "users", uid, "profile", "student"),
    {
      ...profile,
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    }
  );
}

export async function getProfile(uid) {
  const snapshot = await getDoc(
    doc(db, "users", uid, "profile", "student")
  );

  if (snapshot.exists()) {
    return snapshot.data();
  }

  return null;
}