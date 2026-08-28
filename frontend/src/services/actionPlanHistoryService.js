import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

import { db } from "../firebase";


// SAVE ACTION PLAN HISTORY

export async function saveActionPlanHistory(
  userId,
  plan,
  profile
) {

  if (!userId) {
    throw new Error("User ID missing");
  }


  const actionPlansRef = collection(
    db,
    "users",
    userId,
    "actionPlans"
  );


  await addDoc(actionPlansRef, {

    plan,

    profileSnapshot: {

      fullName:
        profile?.fullName || "",

      currentClass:
        profile?.currentClass || "",

      major:
        profile?.major || "",

      dreamUniversity:
        profile?.dreamUniversity || "",

      percentage:
        profile?.percentage || "",

      sat:
        profile?.sat || "",

    },


    createdAt:
      serverTimestamp(),

  });

}




// GET ACTION PLAN HISTORY

export async function getActionPlanHistory(
  userId
) {

  if (!userId) {
    return [];
  }


  const actionPlansRef = collection(
    db,
    "users",
    userId,
    "actionPlans"
  );


  const q = query(
    actionPlansRef,
    orderBy(
      "createdAt",
      "desc"
    )
  );


  const snapshot =
    await getDocs(q);


  return snapshot.docs.map(
    (item) => ({

      id:
        item.id,

      ...item.data(),

    })
  );

}





// DELETE ACTION PLAN

export async function deleteActionPlanHistory(

  userId,

  planId

) {


  await deleteDoc(

    doc(
      db,
      "users",
      userId,
      "actionPlans",
      planId
    )

  );


}