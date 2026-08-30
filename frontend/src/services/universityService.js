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
// NORMALIZE TEXT
// ============================================================

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ============================================================
// NORMALIZE UNIVERSITY NAME
// ============================================================
//
// Makes small naming differences resolve to the same identity.
//
// Examples:
//
// "Harvard University"
// "harvard university"
// "Harvard-University"
//
// all become:
//
// "harvard university"
// ============================================================

function normalizeUniversityName(name) {
  return normalizeText(name);
}

// ============================================================
// NORMALIZE URL
// ============================================================

function normalizeUrl(url) {
  if (!url) {
    return "";
  }

  try {
    const parsed = new URL(
      String(url).trim()
    );

    const ignoredParams = new Set([
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
    ]);

    for (
      const key of [
        ...parsed.searchParams.keys(),
      ]
    ) {
      if (
        ignoredParams.has(
          key.toLowerCase()
        )
      ) {
        parsed.searchParams.delete(
          key
        );
      }
    }

    let pathname =
      parsed.pathname || "";

    pathname =
      pathname.replace(
        /\/+$/,
        ""
      );

    return (
      `${parsed.protocol.toLowerCase()}//` +
      `${parsed.hostname.toLowerCase()}` +
      `${pathname}` +
      `${
        parsed.searchParams.toString()
          ? `?${parsed.searchParams.toString()}`
          : ""
      }`
    );
  } catch {
    return String(url)
      .trim()
      .toLowerCase()
      .replace(
        /\/+$/,
        ""
      );
  }
}

// ============================================================
// GET UNIVERSITY NAME
// ============================================================

function getUniversityName(
  university
) {
  if (!university) {
    return "";
  }

  const possibleNames = [
    university.name,
    university.universityName,
    university.schoolName,
    university.collegeName,
    university.institutionName,
    university.officialName,
    university.title,
    university.label,
  ];

  for (
    const name of possibleNames
  ) {
    if (
      typeof name === "string" &&
      name.trim()
    ) {
      return name.trim();
    }
  }

  return "";
}

// ============================================================
// GET UNIVERSITY ID
// ============================================================

function getUniversityId(
  university
) {
  if (!university) {
    return "";
  }

  const possibleIds = [
    university.universityId,
    university.id,
    university.slug,
  ];

  for (
    const id of possibleIds
  ) {
    if (
      id !== undefined &&
      id !== null &&
      String(id).trim()
    ) {
      return String(id).trim();
    }
  }

  return "";
}

// ============================================================
// CREATE STABLE UNIVERSITY ID
// ============================================================
//
// Existing backend IDs are preserved.
//
// If an ID does not exist, the university name is converted into
// a stable ID.
//
// Example:
//
// "Harvard University"
// → "harvard-university"
// ============================================================

function createStableUniversityId(
  university
) {
  const existingId =
    getUniversityId(
      university
    );

  if (existingId) {
    return existingId;
  }

  const name =
    getUniversityName(
      university
    );

  const normalizedName =
    normalizeUniversityName(
      name
    );

  if (!normalizedName) {
    return "";
  }

  return normalizedName
    .replace(
      /\s+/g,
      "-"
    )
    .slice(
      0,
      180
    );
}

// ============================================================
// NORMALIZE UNIVERSITY FOR FIRESTORE
// ============================================================

function normalizeUniversity(
  university
) {
  const universityId =
    createStableUniversityId(
      university
    );

  const name =
    getUniversityName(
      university
    );

  if (!universityId) {
    throw new Error(
      "University could not be identified."
    );
  }

  if (!name) {
    throw new Error(
      "University name is missing."
    );
  }

  const officialWebsite =
    String(
      university.officialWebsite ||
        university.website ||
        university.link ||
        ""
    ).trim();

  return {
    universityId:
      String(
        universityId
      ),

    name:
      String(name).trim(),

    country:
      university.country ||
      "United States",

    location:
      university.location ||
      university.country ||
      "United States",

    match:
      university.match ??
      university.fitScore ??
      0,

    category:
      university.category ||
      university.admissionDifficulty ||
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
      university.fitScore ??
      university.match ??
      0,

    estimatedChance:
      university.estimatedChance ??
      0,

    officialWebsite,

    admissionsWebsite:
      university.admissionsWebsite ||
      "",

    deadlineDate:
      university.deadlineDate ||
      "",

    createdAt:
      new Date(),
  };
}

// ============================================================
// CHECK WHETHER TWO UNIVERSITIES ARE THE SAME
// ============================================================
//
// The comparison intentionally checks more than ID.
//
// This solves the exact problem:
//
// Recommendation:
//   ID = "harvard"
//
// Matcher:
//   ID = "harvard-university"
//
// Both still resolve to:
//   Harvard University
//
// ============================================================

function universitiesAreSame(
  first,
  second
) {
  if (!first || !second) {
    return false;
  }

  // ----------------------------------------------------------
  // 1. UNIVERSITY ID
  // ----------------------------------------------------------

  const firstId =
    normalizeText(
      first.universityId
    );

  const secondId =
    normalizeText(
      second.universityId
    );

  if (
    firstId &&
    secondId &&
    firstId === secondId
  ) {
    return true;
  }

  // ----------------------------------------------------------
  // 2. OFFICIAL WEBSITE
  // ----------------------------------------------------------

  const firstWebsite =
    normalizeUrl(
      first.officialWebsite ||
        first.website ||
        first.link
    );

  const secondWebsite =
    normalizeUrl(
      second.officialWebsite ||
        second.website ||
        second.link
    );

  if (
    firstWebsite &&
    secondWebsite &&
    firstWebsite ===
      secondWebsite
  ) {
    return true;
  }

  // ----------------------------------------------------------
  // 3. UNIVERSITY NAME
  // ----------------------------------------------------------

  const firstName =
    normalizeUniversityName(
      getUniversityName(
        first
      )
    );

  const secondName =
    normalizeUniversityName(
      getUniversityName(
        second
      )
    );

  if (
    firstName &&
    secondName &&
    firstName === secondName
  ) {
    return true;
  }

  return false;
}

// ============================================================
// SAVE UNIVERSITY
// ============================================================

export async function saveUniversity(
  university
) {
  const user =
    auth.currentUser;

  if (!user) {
    throw new Error(
      "User not logged in."
    );
  }

  // ----------------------------------------------------------
  // NORMALIZE NEW UNIVERSITY
  // ----------------------------------------------------------

  const normalized =
    normalizeUniversity(
      university
    );

  console.log(
    "💾 Normalized university:",
    normalized
  );

  // ----------------------------------------------------------
  // GET ALL USER SAVED UNIVERSITIES
  // ----------------------------------------------------------
  //
  // We intentionally fetch the user's existing saved universities
  // instead of checking only by universityId.
  //
  // This catches universities saved previously with an older or
  // different ID.
  // ----------------------------------------------------------

  const q =
    query(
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
    await getDocs(
      q
    );

  // ----------------------------------------------------------
  // CHECK CANONICAL DUPLICATE
  // ----------------------------------------------------------

  let duplicateDocument =
    null;

  snapshot.forEach(
    (
      document
    ) => {
      const existing = {
        id:
          document.id,
        ...document.data(),
      };

      if (
        universitiesAreSame(
          existing,
          normalized
        )
      ) {
        duplicateDocument =
          existing;
      }
    }
  );

  if (
    duplicateDocument
  ) {
    console.log(
      "ℹ️ University already saved:",
      {
        existingId:
          duplicateDocument
            .universityId,

        existingName:
          duplicateDocument.name,

        newId:
          normalized.universityId,

        newName:
          normalized.name,
      }
    );

    return {
      success:
        false,

      message:
        `${duplicateDocument.name || normalized.name} is already saved.`,
    };
  }

  // ----------------------------------------------------------
  // SAVE NEW UNIVERSITY
  // ----------------------------------------------------------

  await addDoc(
    collection(
      db,
      "savedUniversities"
    ),
    {
      userId:
        user.uid,

      ...normalized,
    }
  );

  console.log(
    "✅ University saved:",
    {
      universityId:
        normalized.universityId,

      name:
        normalized.name,
    }
  );

  return {
    success:
      true,

    message:
      "University saved successfully!",
  };
}

// ============================================================
// GET SAVED UNIVERSITIES
// ============================================================

export async function getSavedUniversities() {
  const user =
    auth.currentUser;

  if (!user) {
    return [];
  }

  const q =
    query(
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
    await getDocs(
      q
    );

  const universities =
    [];

  snapshot.forEach(
    (
      document
    ) => {
      universities.push({
        id:
          document.id,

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
  const user =
    auth.currentUser;

  if (!user) {
    throw new Error(
      "User not logged in."
    );
  }

  if (!id) {
    throw new Error(
      "University document ID is required."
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
    success:
      true,
  };
}