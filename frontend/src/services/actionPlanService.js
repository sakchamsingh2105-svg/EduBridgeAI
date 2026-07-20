import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

export async function saveActionPlan(userId, plan) {
  try {
    await addDoc(
      collection(db, "users", userId, "actionPlans"),
      {
        plan,
        createdAt: serverTimestamp(),
      }
    );

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}