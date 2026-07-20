import {
  collection,
  getDocs,
} from "firebase/firestore";

import { db } from "../firebase";

export async function getAnalytics(uid) {

  const profilePromise = getDocs(
    collection(db, "users", uid, "profile")
  );

  const resumePromise = getDocs(
    collection(db, "users", uid, "resumes")
  );

  const essayPromise = getDocs(
  collection(db, "users", uid, "essays")
);

  const applicationPromise = getDocs(
    collection(db, "users", uid, "applications")
  );

  const [
    profileSnapshot,
    resumeSnapshot,
    essaySnapshot,
    applicationSnapshot,
  ] = await Promise.all([
    profilePromise,
    resumePromise,
    essayPromise,
    applicationPromise,
  ]);

  return {

    profile: profileSnapshot.docs.map(doc => doc.data()),

    resumes: resumeSnapshot.docs.map(doc => doc.data()),

    essays: essaySnapshot.docs.map(doc => doc.data()),

    applications: applicationSnapshot.docs.map(doc => doc.data()),

  };

}