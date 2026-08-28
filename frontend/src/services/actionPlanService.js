import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";


// ==================================================
// SAVE ACTION PLAN
// ==================================================

export async function saveActionPlan(uid, plan) {

  if (!uid) {
    throw new Error(
      "User ID missing."
    );
  }


  if (!plan) {
    throw new Error(
      "Action plan missing."
    );
  }


  const actionPlanRef = collection(
    db,
    "users",
    uid,
    "actionPlans"
  );


  await addDoc(
    actionPlanRef,
    {
      ...plan,

      createdAt:
        serverTimestamp(),
    }
  );

}





// ==================================================
// GET ACTION PLAN HISTORY
// ==================================================

export async function getActionPlans(uid) {

  if (!uid) {
    throw new Error(
      "User ID missing."
    );
  }


  const actionPlanRef = collection(
    db,
    "users",
    uid,
    "actionPlans"
  );


  const q = query(
    actionPlanRef,
    orderBy(
      "createdAt",
      "desc"
    )
  );


  const snapshot =
    await getDocs(q);



  const plans =
    snapshot.docs.map(
      (doc) => ({

        id: doc.id,

        ...doc.data(),

      })
    );


  return plans;

}