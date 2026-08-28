import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db, auth } from "../firebase";

// ============================================================
// SAVE UNIVERSITY
// ============================================================

export async function saveUniversity(
  university
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error(
      "User not logged in."
    );
  }

  const universityId =
    university.universityId ||
    university.id ||
    university.slug;

  const universityName =
    university.name ||
    university.universityName ||
    university.schoolName ||
    university.collegeName ||
    university.institutionName ||
    university.officialName ||
    university.title ||
    university.label ||
    universityId ||
    "Recommended University";

  if (!universityId) {
    throw new Error(
      "University could not be identified."
    );
  }

  // ----------------------------------------------------------
  // CHECK DUPLICATE BY UNIVERSITY ID
  // ----------------------------------------------------------

  const q = query(
    collection(
      db,
      "savedUniversities"
    ),
    where(
      "userId",
      "==",
      user.uid
    ),
    where(
      "universityId",
      "==",
      String(universityId)
    )
  );

  const snapshot =
    await getDocs(q);

  if (!snapshot.empty) {
    return {
      success: false,
      message:
        "University already saved.",
    };
  }

  // ----------------------------------------------------------
  // SAVE
  // ----------------------------------------------------------

  await addDoc(
    collection(
      db,
      "savedUniversities"
    ),
    {
      userId: user.uid,

      universityId:
        String(universityId),

      name:
        String(universityName),

      country:
        university.country ||
        "United States",

      location:
        university.location ||
        "United States",

      match:
        university.match ||
        university.fitScore ||
        0,

      category:
        university.category ||
        "recommended",

      acceptanceRate:
        university.acceptanceRate ||
        university.acceptance ||
        "Not available",

      scholarship:
        university.scholarship ||
        "Not specified",

      reason:
        university.reason ||
        university.whyItFits ||
        "Recommended based on your profile.",

      fitScore:
        university.fitScore ||
        0,

      estimatedChance:
        university.estimatedChance ||
        0,

      officialWebsite:
        university.officialWebsite ||
        university.website ||
        "",

      admissionsWebsite:
        university.admissionsWebsite ||
        "",

      deadlineDate:
        university.deadlineDate ||
        "",

      createdAt:
        new Date(),
    }
  );

  return {
    success: true,
    message:
      "University saved successfully!",
  };
}

// ============================================================
// GET SAVED UNIVERSITIES
// ============================================================

export async function getSavedUniversities() {
  const user = auth.currentUser;

  if (!user) {
    return [];
  }

  const q = query(
    collection(
      db,
      "savedUniversities"
    ),
    where(
      "userId",
      "==",
      user.uid
    )
  );

  const snapshot =
    await getDocs(q);

  const universities = [];

  snapshot.forEach(
    (document) => {
      universities.push({
        id: document.id,
        ...document.data(),
      });
    }
  );

  return universities;
}

// ============================================================
// DELETE UNIVERSITY
// ============================================================

export async function deleteUniversity(
  id
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error(
      "User not logged in."
    );
  }

  if (!id) {
    throw new Error(
      "University ID is required."
    );
  }

  await deleteDoc(
    doc(
      db,
      "savedUniversities",
      id
    )
  );

  return {
    success: true,
  };
}