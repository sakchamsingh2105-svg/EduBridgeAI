import {
  collection,
  addDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

export async function saveMessage(uid, message) {
  await addDoc(
    collection(db, "users", uid, "chatHistory"),
    {
      ...message,
      createdAt: serverTimestamp(),
    }
  );
}

export async function getChatHistory(uid) {
  const q = query(
    collection(db, "users", uid, "chatHistory"),
    orderBy("createdAt", "asc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}