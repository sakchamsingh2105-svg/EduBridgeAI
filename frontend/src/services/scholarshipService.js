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
// NORMALIZE URL
// ============================================================
//
// The official scholarship URL is the best stable identifier
// when the backend provides one.
//
// This prevents the same scholarship from being treated as a
// different record just because Gemini returned a different
// display name.
// ============================================================

function normalizeUrl(url) {
  if (!url) {
    return "";
  }

  try {
    const parsed = new URL(
      String(url).trim()
    );

    // Remove trailing slash.
    let pathname =
      parsed.pathname || "";

    pathname =
      pathname.replace(
        /\/+$/,
        ""
      );

    // Remove fragments.
    // Remove common tracking/query parameters.
    const ignoredParams = new Set([
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
    ]);

    const params = new URLSearchParams(
      parsed.search
    );

    for (
      const key of [...params.keys()]
    ) {
      if (
        ignoredParams.has(
          key.toLowerCase()
        )
      ) {
        params.delete(key);
      }
    }

    const queryString =
      params.toString();

    return (
      `${parsed.protocol.toLowerCase()}//` +
      `${parsed.hostname.toLowerCase()}` +
      `${pathname}` +
      `${queryString ? `?${queryString}` : ""}`
    );
  } catch {
    return String(
      url
    )
      .trim()
      .toLowerCase()
      .replace(
        /\/+$/,
        ""
      );
  }
}

// ============================================================
// NORMALIZE TEXT
// ============================================================

function normalizeText(value) {
  return String(
    value || ""
  )
    .trim()
    .toLowerCase()
    .replace(
      /\s+/g,
      " "
    );
}

// ============================================================
// SCHOLARSHIP ID
// ============================================================
//
// IMPORTANT:
//
// Priority:
// 1. Verified scholarshipId supplied by backend
// 2. Canonical official website
// 3. Explicit slug
// 4. Stable name + organization fallback
//
// The official URL is intentionally used before a generated
// display-name ID. This means:
// 
// "International Student Scholarship"
// "International Students Scholarship"
// "Scholarship for International Students"
//
// can still resolve to the SAME saved scholarship when they
// point to the same official scholarship page.
// ============================================================

export function getScholarshipId(
  scholarship
) {
  if (!scholarship) {
    return "";
  }

  // ----------------------------------------------------------
  // VERIFIED BACKEND ID
  // ----------------------------------------------------------

  const scholarshipId =
    scholarship.scholarshipId;

  if (
    typeof scholarshipId === "string" &&
    scholarshipId.trim()
  ) {
    return scholarshipId.trim();
  }

  // ----------------------------------------------------------
  // OFFICIAL WEBSITE
  // ----------------------------------------------------------

  const officialWebsite =
    normalizeUrl(
      scholarship.officialWebsite ||
        scholarship.link ||
        scholarship.website
    );

  if (officialWebsite) {
    return (
      `url_${officialWebsite
        .replace(
          /^https?:\/\//,
          ""
        )
        .replace(
          /[^a-z0-9]+/g,
          "_"
        )
        .replace(
          /^_+|_+$/g,
          ""
        )
        .slice(
          0,
          220
        )}`
    );
  }

  // ----------------------------------------------------------
  // EXPLICIT SLUG
  // ----------------------------------------------------------

  const slug =
    scholarship.slug;

  if (
    typeof slug === "string" &&
    slug.trim()
  ) {
    return `slug_${slug
      .trim()
      .toLowerCase()
      .replace(
        /[^a-z0-9]+/g,
        "_"
      )
      .replace(
        /^_+|_+$/g,
        ""
      )
      .slice(
        0,
        180
      )}`;
  }

  // ----------------------------------------------------------
  // NAME + ORGANIZATION FALLBACK
  // ----------------------------------------------------------

  const name =
    normalizeText(
      scholarship.name
    );

  const organization =
    normalizeText(
      scholarship.organization ||
        scholarship.provider
    );

  const seed =
    `${name}|${organization}`
      .trim();

  if (
    !seed.replace(
      /\|/g,
      ""
    )
  ) {
    return "";
  }

  return (
    `scholarship_${seed
      .replace(
        /[^a-z0-9|]+/g,
        "_"
      )
      .replace(
        /\|+/g,
        "_"
      )
      .replace(
        /^_+|_+$/g,
        ""
      )
      .slice(
        0,
        180
      )}`
  );
}

// ============================================================
// NORMALIZE MATCH
// ============================================================

function normalizeMatch(
  value
) {
  if (
    typeof value ===
    "number"
  ) {
    return Math.max(
      0,
      Math.min(
        100,
        Math.round(
          value
        )
      )
    );
  }

  const parsed =
    Number.parseFloat(
      String(
        value || ""
      ).replace(
        "%",
        ""
      )
    );

  if (
    !Number.isFinite(
      parsed
    )
  ) {
    return 0;
  }

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(
        parsed
      )
    )
  );
}

// ============================================================
// NORMALIZE SCHOLARSHIP FOR FIRESTORE
// ============================================================

function normalizeScholarship(
  scholarship
) {
  const scholarshipId =
    getScholarshipId(
      scholarship
    );

  if (!scholarshipId) {
    throw new Error(
      "Scholarship could not be identified."
    );
  }

  const officialWebsite =
    String(
      scholarship.officialWebsite ||
        scholarship.link ||
        scholarship.website ||
        ""
    ).trim();

  const name =
    String(
      scholarship.name ||
        "Scholarship opportunity"
    ).trim();

  const organization =
    String(
      scholarship.organization ||
        scholarship.provider ||
        "Scholarship provider"
    ).trim();

  const amount =
    String(
      scholarship.amount ||
        scholarship.awardAmount ||
        "Not specified"
    ).trim();

  const awardAmount =
    String(
      scholarship.awardAmount ||
        scholarship.amount ||
        "Not specified"
    ).trim();

  const deadline =
    String(
      scholarship.deadline ||
        "Not specified"
    ).trim();

  const eligibility =
    String(
      scholarship.eligibility ||
        "Eligibility information is not available."
    ).trim();

  const reason =
    String(
      scholarship.reason ||
        ""
    ).trim();

  const whyItMatches =
    String(
      scholarship.whyItMatches ||
        scholarship.reason ||
        ""
    ).trim();

  const tips =
    String(
      scholarship.tips ||
        "Review the provider's latest requirements before applying."
    ).trim();

  const documents =
    Array.isArray(
      scholarship.documents
    )
      ? scholarship.documents
          .slice(
            0,
            20
          )
          .map(
            String
          )
      : [];

  return {
    scholarshipId:
      String(
        scholarshipId
      ),

    // Canonical information
    name,

    organization,

    amount,

    awardAmount,

    deadline,

    match:
      normalizeMatch(
        scholarship.match
      ),

    priority:
      String(
        scholarship.priority ||
          "Recommended"
      ).trim(),

    difficulty:
      String(
        scholarship.difficulty ||
          "Competitive"
      ).trim(),

    eligibility,

    reason,

    whyItMatches,

    tips,

    documents,

    link:
      officialWebsite,

    officialWebsite,

    // Optional provider/site fields
    provider:
      organization,

    website:
      officialWebsite,

    createdAt:
      new Date(),
  };
}

// ============================================================
// SAVE SCHOLARSHIP
// ============================================================

export async function saveScholarship(
  scholarship
) {
  const user =
    auth.currentUser;

  if (!user) {
    throw new Error(
      "User not logged in."
    );
  }

  const normalized =
    normalizeScholarship(
      scholarship
    );

  // ----------------------------------------------------------
  // CHECK DUPLICATE BY STABLE SCHOLARSHIP ID
  // ----------------------------------------------------------

  const q =
    query(
      collection(
        db,
        "savedScholarships"
      ),
      where(
        "userId",
        "==",
        user.uid
      ),
      where(
        "scholarshipId",
        "==",
        normalized.scholarshipId
      )
    );

  const snapshot =
    await getDocs(
      q
    );

  if (
    !snapshot.empty
  ) {
    return {
      success:
        false,

      message:
        "Scholarship already saved.",
    };
  }

  // ----------------------------------------------------------
  // SAVE
  // ----------------------------------------------------------

  await addDoc(
    collection(
      db,
      "savedScholarships"
    ),
    {
      userId:
        user.uid,

      ...normalized,
    }
  );

  return {
    success:
      true,

    message:
      "Scholarship saved successfully!",
  };
}

// ============================================================
// GET SAVED SCHOLARSHIPS
// ============================================================

export async function getSavedScholarships() {
  const user =
    auth.currentUser;

  if (!user) {
    return [];
  }

  const q =
    query(
      collection(
        db,
        "savedScholarships"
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

  const scholarships =
    [];

  snapshot.forEach(
    (document) => {
      scholarships.push({
        id:
          document.id,

        ...document.data(),
      });
    }
  );

  return scholarships;
}

// ============================================================
// FIND SAVED SCHOLARSHIP
// ============================================================
//
// This helper lets the Scholarship Finder recognize an existing
// saved scholarship even when the display name changed between
// searches.
//
// It checks:
// 1. scholarshipId
// 2. official URL
// 3. fallback name + organization
// ============================================================

export function findMatchingSavedScholarship(
  scholarship,
  savedScholarships = []
) {
  const currentId =
    getScholarshipId(
      scholarship
    );

  const currentUrl =
    normalizeUrl(
      scholarship?.officialWebsite ||
        scholarship?.link ||
        scholarship?.website
    );

  const currentName =
    normalizeText(
      scholarship?.name
    );

  const currentOrganization =
    normalizeText(
      scholarship?.organization ||
        scholarship?.provider
    );

  return savedScholarships.find(
    (saved) => {
      const savedId =
        saved?.scholarshipId ||
        getScholarshipId(
          saved
        );

      // ------------------------------------------------------
      // STABLE ID
      // ------------------------------------------------------

      if (
        currentId &&
        savedId &&
        currentId ===
          savedId
      ) {
        return true;
      }

      // ------------------------------------------------------
      // OFFICIAL URL
      // ------------------------------------------------------

      const savedUrl =
        normalizeUrl(
          saved?.officialWebsite ||
            saved?.link ||
            saved?.website
        );

      if (
        currentUrl &&
        savedUrl &&
        currentUrl ===
          savedUrl
      ) {
        return true;
      }

      // ------------------------------------------------------
      // NAME + ORGANIZATION FALLBACK
      // ------------------------------------------------------

      const savedName =
        normalizeText(
          saved?.name
        );

      const savedOrganization =
        normalizeText(
          saved?.organization ||
            saved?.provider
        );

      if (
        currentName &&
        savedName &&
        currentOrganization &&
        savedOrganization &&
        currentName ===
          savedName &&
        currentOrganization ===
          savedOrganization
      ) {
        return true;
      }

      return false;
    }
  ) || null;
}

// ============================================================
// DELETE SCHOLARSHIP
// ============================================================

export async function deleteScholarship(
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
      "Scholarship document ID is required."
    );
  }

  await deleteDoc(
    doc(
      db,
      "savedScholarships",
      id
    )
  );

  return {
    success:
      true,
  };
}