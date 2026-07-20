import { db, auth } from "../firebase";

import {
  collection,
  addDoc,
} from "firebase/firestore";

export default function TestFirestore() {
const saveData = async () => {
  try {
    console.log("Current User:", auth.currentUser);

    await addDoc(collection(db, "test"), {
      name: auth.currentUser?.displayName || "No User",
      email: auth.currentUser?.email || "No Email",
      createdAt: new Date(),
    });

    console.log("Document Added!");
    alert("Firestore Working!");

  } catch (err) {
    console.error("FULL ERROR:", err);
    alert(err.message);
  }
};

  return (

    <div className="p-10">

      <button
        onClick={saveData}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg"
      >
        Save Test Data
      </button>

    </div>

  );

}