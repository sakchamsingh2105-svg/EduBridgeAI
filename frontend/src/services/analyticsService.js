import { db } from "../firebase";
import {
  collection,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";

export async function getAnalytics(uid) {
  const analytics = {
    essays: [],
    resumes: [],
    interviews: [],
    applications: [],
  };

  async function loadCollection(name) {
    try {
      const snapshot = await getDocs(
        query(
          collection(db, "users", uid, name),
          orderBy("createdAt", "asc")
        )
      );

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
    } catch {
      return [];
    }
  }

  analytics.essays = await loadCollection("essays");
  analytics.resumes = await loadCollection("resumes");
  analytics.interviews = await loadCollection("interviews");
  analytics.applications = await loadCollection("applications");

  return analytics;
}