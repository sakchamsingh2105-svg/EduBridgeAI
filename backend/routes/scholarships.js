const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const verifiedScholarships = require("../data/scholarships");

const {
  getFirestore,
  FieldValue,
} = require("firebase-admin/firestore");

const firestore = getFirestore();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// ============================================================
// VERIFIED SCHOLARSHIP RECORDS
// ============================================================
//
// IMPORTANT:
// Gemini must never be allowed to create the canonical
// scholarship identity. The verified scholarship database is the
// single source of truth for:
//
// - scholarship ID
// - scholarship name
// - organization
// - award amount
// - eligibility
// - deadline
// - official URL
//
// We keep the helper flexible so it works whether each record in
// ../data/scholarships exports only a URL or also contains richer
// verified fields.
// ============================================================

function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeUrl(value) {
  if (!value) {
    return "";
  }

  try {
    const parsed = new URL(
      String(value).trim()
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

    for (const key of [...parsed.searchParams.keys()]) {
      if (
        ignoredParams.has(
          key.toLowerCase()
        )
      ) {
        parsed.searchParams.delete(key);
      }
    }

    let pathname =
      parsed.pathname || "";

    pathname =
      pathname.replace(
        /\/+$/,
        ""
      );

    const queryString =
      parsed.searchParams.toString();

    return (
      `${parsed.protocol.toLowerCase()}//` +
      `${parsed.hostname.toLowerCase()}` +
      `${pathname}` +
      `${queryString ? `?${queryString}` : ""}`
    );
  } catch {
    return String(value)
      .trim()
      .toLowerCase()
      .replace(
        /\/+$/,
        ""
      );
  }
}

function toStringOrEmpty(value) {
  if (
    value === undefined ||
    value === null
  ) {
    return "";
  }

  return String(value).trim();
}

function getVerifiedRecords() {
  return Object.entries(
    verifiedScholarships || {}
  )
    .map(
      (
        [
          verifiedName,
          verifiedData,
        ]
      ) => {
        const data =
          verifiedData &&
          typeof verifiedData ===
            "object"
            ? verifiedData
            : {};

        const name =
          toStringOrEmpty(
            data.name ||
              data.scholarshipName ||
              verifiedName
          ) ||
          "Scholarship opportunity";

        const id =
          toStringOrEmpty(
            data.scholarshipId ||
              data.id ||
              slugify(name)
          );

        const website =
          toStringOrEmpty(
            data.url ||
              data.link ||
              data.website ||
              data.officialWebsite
          );

        return {
          id,

          name,

          normalizedName:
            normalizeText(
              name
            ),

          organization:
            toStringOrEmpty(
              data.organization ||
                data.provider ||
                data.sponsor
            ),

          awardAmount:
            toStringOrEmpty(
              data.awardAmount ||
                data.amount
            ),

          eligibility:
            toStringOrEmpty(
              data.eligibility
            ),

          deadline:
            toStringOrEmpty(
              data.deadline
            ),

          website,

          normalizedWebsite:
            normalizeUrl(
              website
            ),

          difficulty:
            toStringOrEmpty(
              data.difficulty
            ),

          category:
            toStringOrEmpty(
              data.category
            ),

          notes:
            toStringOrEmpty(
              data.notes ||
                data.note
            ),
        };
      }
    )
    .filter(
      (
        record
      ) =>
        record.id &&
        record.name
    );
}

const VERIFIED_RECORDS =
  getVerifiedRecords();

// ============================================================
// SCHOLARSHIP MATCHING
// ============================================================

function tokenSet(value) {
  return new Set(
    normalizeText(value)
      .split(" ")
      .filter(
        (
          token
        ) =>
          token.length >=
          3
      )
  );
}

function tokenOverlapScore(
  first,
  second
) {
  const a =
    tokenSet(first);

  const b =
    tokenSet(second);

  if (
    !a.size ||
    !b.size
  ) {
    return 0;
  }

  let intersection =
    0;

  for (
    const token of a
  ) {
    if (
      b.has(token)
    ) {
      intersection +=
        1;
    }
  }

  return (
    intersection /
    Math.max(
      a.size,
      b.size
    )
  );
}

function findVerifiedScholarship(
  scholarship
) {
  if (!scholarship) {
    return null;
  }

  const candidateId =
    toStringOrEmpty(
      scholarship.scholarshipId ||
        scholarship.id
    );

  const candidateName =
    toStringOrEmpty(
      scholarship.name
    );

  const candidateUrl =
    normalizeUrl(
      scholarship.officialWebsite ||
        scholarship.link ||
        scholarship.website
    );

  // ----------------------------------------------------------
  // 1. VERIFIED ID
  // ----------------------------------------------------------

  if (candidateId) {
    const byId =
      VERIFIED_RECORDS.find(
        (
          record
        ) =>
          record.id
            .toLowerCase() ===
          candidateId
            .toLowerCase()
      );

    if (byId) {
      return byId;
    }
  }

  // ----------------------------------------------------------
  // 2. VERIFIED URL
  // ----------------------------------------------------------

  if (candidateUrl) {
    const byUrl =
      VERIFIED_RECORDS.find(
        (
          record
        ) =>
          record.normalizedWebsite &&
          record.normalizedWebsite ===
            candidateUrl
      );

    if (byUrl) {
      return byUrl;
    }
  }

  // ----------------------------------------------------------
  // 3. EXACT CANONICAL NAME
  // ----------------------------------------------------------

  const normalizedCandidateName =
    normalizeText(
      candidateName
    );

  if (
    normalizedCandidateName
  ) {
    const exact =
      VERIFIED_RECORDS.find(
        (
          record
        ) =>
          record.normalizedName ===
          normalizedCandidateName
      );

    if (exact) {
      return exact;
    }
  }

  // ----------------------------------------------------------
  // 4. SAFE FUZZY NAME MATCH
  // ----------------------------------------------------------
  //
  // We only accept a fuzzy match when there is substantial
  // overlap. Unknown AI-generated scholarship names are otherwise
  // discarded so they can never appear as fake scholarship facts.
  // ----------------------------------------------------------

  if (
    !normalizedCandidateName
  ) {
    return null;
  }

  let bestRecord =
    null;

  let bestScore =
    0;

  for (
    const record of
      VERIFIED_RECORDS
  ) {
    const verifiedName =
      record.normalizedName;

    if (
      normalizedCandidateName.includes(
        verifiedName
      ) ||
      verifiedName.includes(
        normalizedCandidateName
      )
    ) {
      const shorterLength =
        Math.min(
          normalizedCandidateName.length,
          verifiedName.length
        );

      if (
        shorterLength >=
        12
      ) {
        const score =
          tokenOverlapScore(
            normalizedCandidateName,
            verifiedName
          );

        if (
          score >
          bestScore
        ) {
          bestScore =
            score;

          bestRecord =
            record;
        }
      }

      continue;
    }

    const score =
      tokenOverlapScore(
        normalizedCandidateName,
        verifiedName
      );

    if (
      score >
      bestScore
    ) {
      bestScore =
        score;

      bestRecord =
        record;
    }
  }

  if (
    bestRecord &&
    bestScore >=
      0.6
  ) {
    return bestRecord;
  }

  return null;
}

function parseMatch(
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
        /%/g,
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

function buildCanonicalScholarship(
  scholarship,
  verified
) {
  if (!verified) {
    return null;
  }

  const documents =
    Array.isArray(
      scholarship?.documents
    )
      ? scholarship.documents
          .slice(0, 20)
          .map(String)
          .filter(Boolean)
      : [];

  const canonical = {

    // --------------------------------------------------------
    // STABLE IDENTITY
    // --------------------------------------------------------

    scholarshipId:
      verified.id,

    id:
      verified.id,

    // --------------------------------------------------------
    // CANONICAL VERIFIED NAME
    // --------------------------------------------------------

    name:
      verified.name,

    // --------------------------------------------------------
    // VERIFIED DETAILS
    // --------------------------------------------------------

    organization:
      verified.organization ||
      toStringOrEmpty(
        scholarship?.organization ||
          scholarship?.provider
      ) ||
      "Scholarship provider",

    amount:
      verified.awardAmount ||
      toStringOrEmpty(
        scholarship?.amount ||
          scholarship?.awardAmount
      ) ||
      "Not specified",

    awardAmount:
      verified.awardAmount ||
      toStringOrEmpty(
        scholarship?.awardAmount ||
          scholarship?.amount
      ) ||
      "Not specified",

    deadline:
      verified.deadline ||
      toStringOrEmpty(
        scholarship?.deadline
      ) ||
      "Not specified",

    eligibility:
      verified.eligibility ||
      toStringOrEmpty(
        scholarship?.eligibility
      ) ||
      "Eligibility information is not available.",

    link:
      verified.website ||
      toStringOrEmpty(
        scholarship?.link ||
          scholarship?.officialWebsite
      ),

    officialWebsite:
      verified.website ||
      toStringOrEmpty(
        scholarship?.officialWebsite ||
          scholarship?.link
      ),

    website:
      verified.website ||
      toStringOrEmpty(
        scholarship?.website ||
          scholarship?.link ||
          scholarship?.officialWebsite
      ),

    // --------------------------------------------------------
    // PERSONALIZED AI FIELDS
    // --------------------------------------------------------

    match:
      parseMatch(
        scholarship?.match
      ),

    priority:
      [
        "High",
        "Medium",
        "Low",
      ].includes(
        scholarship?.priority
      )
        ? scholarship.priority
        : "Recommended",

    difficulty:
      scholarship?.difficulty ||
      verified.difficulty ||
      "Competitive",

    reason:
      toStringOrEmpty(
        scholarship?.reason
      ),

    whyItMatches:
      toStringOrEmpty(
        scholarship?.whyItMatches ||
          scholarship?.reason
      ),

    tips:
      toStringOrEmpty(
        scholarship?.tips
      ) ||
      "Review the provider's latest requirements before applying.",

    documents,

    // --------------------------------------------------------
    // VERIFIED METADATA
    // --------------------------------------------------------

    category:
      verified.category ||
      "",

    notes:
      verified.notes ||
      "",

    // Helpful internal/debug field. It is safe to expose because
    // it identifies the verified source record, not an AI-generated
    // identity.
    verifiedSource:
      true,
  };

  return canonical;
}

function canonicalizeScholarshipResults(
  scholarships
) {
  const results =
    [];

  const seenIds =
    new Set();

  for (
    const scholarship of
      scholarships
  ) {
    const verified =
      findVerifiedScholarship(
        scholarship
      );

    if (!verified) {
      console.warn(
        "⚠️ Discarding scholarship that could not be matched to the verified scholarship database:",
        scholarship?.name ||
          scholarship?.scholarshipId ||
          "Unknown scholarship"
      );

      continue;
    }

    if (
      seenIds.has(
        verified.id
      )
    ) {
      console.log(
        `ℹ️ Removing duplicate scholarship: ${verified.name} (${verified.id})`
      );

      continue;
    }

    seenIds.add(
      verified.id
    );

    const canonical =
      buildCanonicalScholarship(
        scholarship,
        verified
      );

    if (canonical) {
      results.push(
        canonical
      );
    }

    if (
      results.length >=
      10
    ) {
      break;
    }
  }

  return results;
}

// ============================================================
// CREATE SCHOLARSHIP FINDER NOTIFICATION
// ============================================================

async function createScholarshipNotification({
  uid,
  scholarships = [],
}) {
  if (!uid) {
    console.warn(
      "⚠️ No user ID supplied. Scholarship notification was not created."
    );

    return;
  }

  try {
    const notificationRef =
      firestore
        .collection(
          "users"
        )
        .doc(uid)
        .collection(
          "notifications"
        )
        .doc();

    const count =
      Array.isArray(
        scholarships
      )
        ? scholarships.length
        : 0;

    const topScholarship =
      Array.isArray(
        scholarships
      ) &&
      scholarships.length >
        0
        ? scholarships[0]?.name ||
          "a scholarship"
        : "your scholarship matches";

    await notificationRef.set(
      {
        title:
          "Scholarship Matches Ready",

        description:
          count > 0
            ? `EduBridgeAI found ${count} verified scholarship matches for your profile. Your top match is ${topScholarship}.`
            : "EduBridgeAI completed your scholarship search. Review your latest scholarship recommendations.",

        category:
          "Scholarships",

        icon:
          "💰",

        color:
          "bg-pink-500",

        priority:
          "info",

        link:
          "/scholarships",

        read:
          false,

        createdAt:
          FieldValue.serverTimestamp(),
      }
    );

    console.log(
      `🔔 Scholarship Finder notification created for user ${uid}`
    );

    console.log(
      `🔔 Notification path: users/${uid}/notifications/${notificationRef.id}`
    );

    return notificationRef.id;
  } catch (error) {
    console.error(
      "❌ Failed to create Scholarship Finder notification:"
    );

    console.error(
      error
    );

    throw error;
  }
}

// ============================================================
// SCHOLARSHIP FINDER
// ============================================================

router.post(
  "/",
  async (
    req,
    res
  ) => {
    try {
      const {
        country,
        major,
        percentage,
        sat,
        income,
        financialAid,
        uid,
      } = req.body;

      // ========================================================
      // REQUEST LOGGING
      // ========================================================

      console.log(
        "================================="
      );

      console.log(
        "🎓 Scholarship Finder Request"
      );

      console.log(
        "================================="
      );

      console.log(
        "Country:",
        country
      );

      console.log(
        "Major:",
        major
      );

      console.log(
        "Percentage:",
        percentage
      );

      console.log(
        "SAT:",
        sat
      );

      console.log(
        "Income:",
        income
      );

      console.log(
        "Financial Aid:",
        financialAid
      );

      if (uid) {
        console.log(
          `👤 Scholarship search requested by user: ${uid}`
        );
      } else {
        console.warn(
          "⚠️ Scholarship Finder request did NOT contain a UID."
        );
      }

      // ========================================================
      // VERIFIED SCHOLARSHIP CATALOG
      // ========================================================

      const scholarshipCatalog =
        VERIFIED_RECORDS
          .map(
            (
              record
            ) =>
              `- ${record.id}: ${record.name}`
          )
          .join(
            "\n"
          );

      console.log(
        `📚 Verified scholarship records available: ${VERIFIED_RECORDS.length}`
      );

      // ========================================================
      // PROMPT
      // ========================================================

      const prompt = `
You are one of the world's best international scholarship advisors for US undergraduate students.

Student Profile

Country: ${country}
Intended Major: ${major}
High School Percentage: ${percentage}
SAT Score: ${sat}
Annual Family Income: ${income}
Needs Financial Aid: ${financialAid}

==================================================
VERIFIED SCHOLARSHIP DATABASE
==================================================

You may ONLY recommend scholarships from this exact verified database:

${scholarshipCatalog || "No verified scholarship records are available."}

==================================================
IMPORTANT IDENTITY RULE
==================================================

The scholarship database is the source of truth.

For every recommendation:

1. Use the exact scholarship ID from the verified database.
2. Use the exact scholarship name from the verified database.
3. NEVER create, rename, paraphrase, combine or invent a scholarship.
4. NEVER return a scholarship that is not in the verified database.
5. If fewer than 10 verified scholarships are appropriate, return only the appropriate verified scholarships.
6. Do not invent extra scholarships simply to reach 10.
7. Do not repeat the same scholarship.

==================================================
MATCH SCORE
==================================================

Return a match score from 70 to 100 when the scholarship is a reasonable match.

The match score is NOT a probability of receiving the scholarship.
It is a profile compatibility score only.

==================================================
PERSONALIZATION
==================================================

Use the student's:

- country
- intended major
- academic profile
- SAT
- family income
- financial-aid need
- other supplied profile information

for the personalized explanation.

Do not invent achievements.
Do not guarantee eligibility.
Do not guarantee an award.

==================================================
RETURN ONLY JSON
==================================================

Return an array using EXACTLY this structure:

[
  {
    "scholarshipId": "verified-id",
    "name": "Exact verified scholarship name",
    "match": 92,
    "priority": "High",
    "difficulty": "Competitive",
    "documents": [],
    "reason": "",
    "whyItMatches": "",
    "tips": ""
  }
]

The backend will attach the verified organization, award amount, eligibility, deadline and official URL.
Do not fabricate those fields.

Return ONLY JSON.
`;

      // ========================================================
      // GENERATE WITH GEMINI
      // ========================================================

      console.log(
        "🤖 Generating scholarship recommendations..."
      );

      const response =
        await ai.models.generateContent(
          {
            model:
              "gemini-2.5-flash",

            config:
              {
                responseMimeType:
                  "application/json",

                temperature:
                  0.2,
              },

            contents:
              prompt,
          }
        );

      // ========================================================
      // PARSE AI RESPONSE
      // ========================================================

      let scholarships;

      try {
        let text =
          "";

        if (
          typeof response ===
          "string"
        ) {
          text =
            response;

        } else if (
          typeof response?.text ===
          "string"
        ) {
          text =
            response.text;

        } else if (
          typeof response?.text ===
          "function"
        ) {
          text =
            await response.text();

        } else if (
          response?.candidates
            ?.length
        ) {
          text =
            response
              .candidates[0]
              ?.content
              ?.parts
              ?.map(
                (
                  part
                ) =>
                  part?.text ||
                  ""
              )
              .join(
                ""
              ) ||
            "";
        }

        if (
          !text ||
          !text.trim()
        ) {
          throw new Error(
            "Gemini returned an empty response."
          );
        }

        const cleaned =
          text
            .replace(
              /^```json\s*/i,
              ""
            )
            .replace(
              /^```\s*/i,
              ""
            )
            .replace(
              /\s*```$/i,
              ""
            )
            .trim();

        scholarships =
          JSON.parse(
            cleaned
          );

      } catch (
        parseError
      ) {
        console.error(
          "❌ Scholarship JSON Parse Error:"
        );

        console.error(
          parseError
        );

        console.error(
          "Gemini response:"
        );

        console.error(
          response?.text ||
            response
        );

        return res.status(
          502
        ).json(
          {
            error:
              "AI returned invalid JSON.",
          }
        );
      }

      // ========================================================
      // VALIDATE ARRAY
      // ========================================================

      if (
        !Array.isArray(
          scholarships
        )
      ) {
        console.error(
          "❌ Unexpected scholarship response format."
        );

        return res.status(
          502
        ).json(
          {
            error:
              "Unexpected AI response format.",
          }
        );
      }

      // ========================================================
      // CANONICALIZE AGAINST VERIFIED DATABASE
      // ========================================================
      //
      // This is the critical fix for the duplicate-name problem.
      //
      // Gemini may say:
      //   "International Student Scholarship Programs"
      // one time and:
      //   "International Scholarships"
      // another time.
      //
      // Neither name is allowed to reach the frontend as the final
      // identity unless it can be mapped to one canonical verified
      // record. Once mapped, the backend replaces the name with the
      // exact verified name and assigns the stable verified ID.
      // ========================================================

      const updatedScholarships =
        canonicalizeScholarshipResults(
          scholarships
            .slice(
              0,
              20
            )
        );

      // ========================================================
      // LOG RESULTS
      // ========================================================

      console.log(
        `🎓 Verified scholarship recommendations returned: ${updatedScholarships.length}`
      );

      updatedScholarships.forEach(
        (
          scholarship,
          index
        ) => {
          console.log(
            `${index + 1}. ${scholarship.name} (${scholarship.scholarshipId}) — ${scholarship.match}% match`
          );
        }
      );

      if (
        scholarships.length >
        updatedScholarships.length
      ) {
        console.warn(
          `⚠️ ${
            scholarships.length -
            updatedScholarships.length
          } AI scholarship result(s) were discarded because they could not be matched to a verified scholarship record or were duplicates.`
        );
      }

      // ========================================================
      // CREATE NOTIFICATION
      // ========================================================

      if (uid) {
        try {
          await createScholarshipNotification(
            {
              uid,

              scholarships:
                updatedScholarships,
            }
          );

          console.log(
            "✅ Scholarship notification successfully saved to Firestore."
          );

        } catch (
          notificationError
        ) {
          console.error(
            "❌ Scholarship notification could not be created:"
          );

          console.error(
            notificationError
          );
        }
      } else {
        console.warn(
          "⚠️ No UID received. Scholarship notification skipped."
        );
      }

      // ========================================================
      // RETURN RESULTS
      // ========================================================

      return res.status(
        200
      ).json(
        updatedScholarships
      );

    } catch (
      error
    ) {

      console.error(
        "================================="
      );

      console.error(
        "❌ SCHOLARSHIP FINDER ERROR"
      );

      console.error(
        "================================="
      );

      console.error(
        error
      );

      return res.status(
        500
      ).json(
        {
          error:
            "Failed to generate scholarships.",

          message:
            error.message,
        }
      );
    }
  }
);

// ============================================================
// EXPORT
// ============================================================

module.exports =
  router;