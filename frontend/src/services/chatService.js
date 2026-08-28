import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

// ============================================================
// SAVE CHAT MESSAGE
// ============================================================

export async function saveMessage(
  userId,
  message
) {
  if (!userId || !message) {
    return;
  }

  try {
    await addDoc(
      collection(
        db,
        "users",
        userId,
        "chatMessages"
      ),
      {
        sender: message.sender,
        text: message.text,
        createdAt: serverTimestamp(),
      }
    );
  } catch (error) {
    console.error(
      "Failed to save chat message:",
      error
    );

    throw error;
  }
}

// ============================================================
// GET CHAT HISTORY
// ============================================================

export async function getChatHistory(
  userId
) {
  if (!userId) {
    return [];
  }

  try {
    const messagesRef = collection(
      db,
      "users",
      userId,
      "chatMessages"
    );

    const messagesQuery = query(
      messagesRef,
      orderBy("createdAt", "asc")
    );

    const snapshot =
      await getDocs(messagesQuery);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      sender: doc.data().sender,
      text: doc.data().text,
    }));

  } catch (error) {
    console.error(
      "Failed to load chat history:",
      error
    );

    return [];
  }
}