const express = require("express");
const router = express.Router();

const generateWithRetry = require("../utils/gemini");

// ============================================================
// FIREBASE ADMIN
// ============================================================

const {
  getFirestore,
  FieldValue,
} = require("firebase-admin/firestore");

const firestore = getFirestore();


// ============================================================
// CREATE COLLEGE RECOMMENDATION NOTIFICATION
// ============================================================

async function createCollegeRecommendationNotification({
  uid,
  recommendations,
}) {
  if (!uid) {
    console.warn(
      "⚠️ No user ID supplied. College recommendation notification was not created."
    );

    return;
  }

  try {
    const notificationRef = firestore
      .collection("users")
      .doc(uid)
      .collection("notifications")
      .doc();

    const report = recommendations || {};

    const reachCount = Array.isArray(report.reach)
      ? report.reach.length
      : 0;

    const targetCount = Array.isArray(report.target)
      ? report.target.length
      : 0;

    const safetyCount = Array.isArray(report.safety)
      ? report.safety.length
      : 0;

    const totalCount =
      reachCount +
      targetCount +
      safetyCount;

    const bestMatchName =
      report.bestMatch?.name ||
      "your personalized recommendations";

    await notificationRef.set({
      title: "College Recommendations Ready",

      description:
        `Your personalized college recommendations are ready. ` +
        `${totalCount} universities were identified across ` +
        `${reachCount} Reach, ${targetCount} Target, and ` +
        `${safetyCount} Safety options. ` +
        `Your best overall match is ${bestMatchName}.`,

      category: "College Recommendation",

      icon: "🎓",

      color: "bg-blue-500",

      priority: "info",

      link: "/college-recommendation",

      read: false,

      createdAt:
        FieldValue.serverTimestamp(),
    });

    console.log(
      `🔔 College recommendation notification created for user ${uid}`
    );
  } catch (error) {
    console.error(
      "❌ Failed to create college recommendation notification:"
    );

    console.error(error);
  }
}


// ============================================================
// HELPER: CLEAN JSON
// ============================================================

function cleanJSON(text) {
  if (!text) {
    throw new Error(
      "AI returned an empty response."
    );
  }

  let cleaned = String(text)
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const firstBrace =
    cleaned.indexOf("{");

  const lastBrace =
    cleaned.lastIndexOf("}");

  if (
    firstBrace !== -1 &&
    lastBrace !== -1 &&
    lastBrace > firstBrace
  ) {
    cleaned = cleaned.slice(
      firstBrace,
      lastBrace + 1
    );
  }

  return JSON.parse(cleaned);
}


// ============================================================
// HELPER: ARRAY
// ============================================================

function asArray(value) {
  return Array.isArray(value)
    ? value
    : [];
}


// ============================================================
// HELPER: SCORE
// ============================================================

function normalizeScore(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(
    0,
    Math.min(100, number)
  );
}


// ============================================================
// HELPER: UNIVERSITY NAME
// ============================================================
//
// Gemini is now explicitly instructed to return `name`.
//
// This helper also accepts a few possible alternative names
// just in case Gemini returns a different property.
// ============================================================

function getUniversityName(university) {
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
  ];

  for (const name of possibleNames) {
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
// HELPER: UNIVERSITY ID
// ============================================================

function getUniversityId(university) {
  if (!university) {
    return "";
  }

  const possibleIds = [
    university.universityId,
    university.id,
  ];

  for (const id of possibleIds) {
    if (
      typeof id === "string" &&
      id.trim()
    ) {
      return id.trim();
    }
  }

  return "";
}


// ============================================================
// SANITIZE SINGLE UNIVERSITY
// ============================================================

function sanitizeUniversity(university) {
  if (!university || typeof university !== "object") {
    return null;
  }

  const name =
    getUniversityName(university);

  const universityId =
    getUniversityId(university);

  return {
    universityId,

    name,

    fitScore:
      normalizeScore(
        university.fitScore
      ),

    estimatedChance:
      normalizeScore(
        university.estimatedChance
      ),

    admissionDifficulty:
      university.admissionDifficulty ||
      "Not provided",

    whyItFits:
      asArray(
        university.whyItFits
      ).slice(0, 5),

    // These are optional fields.
    // They are preserved if the AI happens
    // to return them, but they are NOT required.
    country:
      university.country ||
      university.location ||
      "",

    location:
      university.location ||
      university.country ||
      "",

    acceptanceRate:
      university.acceptanceRate ||
      "",

    scholarship:
      university.scholarship ||
      "",

    reason:
      university.reason ||
      "",

    officialWebsite:
      university.officialWebsite ||
      "",

    admissionsWebsite:
      university.admissionsWebsite ||
      "",

    estimatedAnnualCost:
      university.estimatedAnnualCost ||
      "",

    deadlineDate:
      university.deadlineDate ||
      "",

    deadlineLabel:
      university.deadlineLabel ||
      "",

    deadlineTime:
      university.deadlineTime ||
      "",

    deadlineCycle:
      university.deadlineCycle ||
      "",

    deadlineNote:
      university.deadlineNote ||
      "",

    financialAidNote:
      university.financialAidNote ||
      "",
  };
}


// ============================================================
// SANITIZE RECOMMENDATIONS
// ============================================================

function sanitizeRecommendations(report) {
  const sanitized = {
    overallAssessment:
      report?.overallAssessment || "",

    strengths:
      asArray(
        report?.strengths
      ).slice(0, 5),

    weaknesses:
      asArray(
        report?.weaknesses
      ).slice(0, 5),

    competitiveness:
      report?.competitiveness || "",

    reach:
      asArray(
        report?.reach
      )
        .map(
          sanitizeUniversity
        )
        .filter(Boolean)
        .slice(0, 3),

    target:
      asArray(
        report?.target
      )
        .map(
          sanitizeUniversity
        )
        .filter(Boolean)
        .slice(0, 3),

    safety:
      asArray(
        report?.safety
      )
        .map(
          sanitizeUniversity
        )
        .filter(Boolean)
        .slice(0, 3),

    scholarships:
      asArray(
        report?.scholarships
      ).slice(0, 5),

    actionPlan:
      asArray(
        report?.actionPlan
      ).slice(0, 8),

    bestMatch:
      null,
  };

  // ----------------------------------------------------------
  // BEST MATCH
  // ----------------------------------------------------------

  if (report?.bestMatch) {
    sanitized.bestMatch = {
      universityId:
        getUniversityId(
          report.bestMatch
        ),

      name:
        getUniversityName(
          report.bestMatch
        ),

      whyItIsBestFit:
        asArray(
          report.bestMatch
            .whyItIsBestFit
        ).slice(0, 5),

      estimatedChance:
        normalizeScore(
          report.bestMatch
            .estimatedChance
        ),

      fitScore:
        normalizeScore(
          report.bestMatch
            .fitScore
        ),
    };
  }

  return sanitized;
}


// ============================================================
// VALIDATION
// ============================================================

function validateRecommendationReport(
  report
) {
  const problems = [];

  if (
    !Array.isArray(report.reach) ||
    report.reach.length < 3
  ) {
    problems.push(
      "AI did not return 3 reach universities."
    );
  }

  if (
    !Array.isArray(report.target) ||
    report.target.length < 3
  ) {
    problems.push(
      "AI did not return 3 target universities."
    );
  }

  if (
    !Array.isArray(report.safety) ||
    report.safety.length < 3
  ) {
    problems.push(
      "AI did not return 3 safety universities."
    );
  }

  if (
    !Array.isArray(report.actionPlan) ||
    report.actionPlan.length < 8
  ) {
    problems.push(
      "AI did not return 8 action-plan items."
    );
  }

  // ----------------------------------------------------------
  // UNIVERSITY NAME VALIDATION
  // ----------------------------------------------------------

  const allUniversities = [
    ...asArray(report.reach),
    ...asArray(report.target),
    ...asArray(report.safety),
  ];

  allUniversities.forEach(
    (university, index) => {
      const name =
        getUniversityName(
          university
        );

      if (!name) {
        problems.push(
          `University ${index + 1} is missing a university name.`
        );
      }

      const universityId =
        getUniversityId(
          university
        );

      if (!universityId) {
        problems.push(
          `University ${index + 1} is missing a university ID.`
        );
      }
    }
  );

  return problems;
}


// ============================================================
// AI PROMPT
// ============================================================

function buildPrompt(profile) {
  return `
You are EduBridgeAI's premium university admissions intelligence engine.

Create a personalized US undergraduate application strategy.

==================================================
IMPORTANT
==================================================

You MUST return the actual university NAME.

Every university recommendation MUST contain:

- universityId
- name
- fitScore
- estimatedChance
- admissionDifficulty
- whyItFits

The "name" field MUST contain the official commonly used university name.

Examples:

"Harvard University"

"Massachusetts Institute of Technology"

"Stanford University"

"University of Illinois Urbana-Champaign"

Do NOT leave the name empty.

Do NOT return only a university ID.

Do NOT use:

"University"

"College"

"Unknown University"

as a placeholder.

==================================================
FACTUAL ACCURACY
==================================================

Do not invent:

- deadlines
- deadline times
- URLs
- tuition
- financial-aid policies
- acceptance rates
- scholarship amounts

If you are not certain about a factual field, leave it empty.

The recommendation engine should focus primarily on:

- university selection
- university name
- fit
- admission competitiveness
- personalization

==================================================
STUDENT PROFILE
==================================================

Name:
${profile?.fullName || "Unknown"}

Current Class:
${profile?.currentClass || profile?.grade || "Unknown"}

Country:
${profile?.country || "Unknown"}

Target Country:
${profile?.studyCountry || "United States"}

Major:
${profile?.major || "Unknown"}

Academic Percentage:
${profile?.percentage || "Unknown"}

GPA:
${profile?.gpa || "Not Provided"}

SAT:
${profile?.sat || "Not Provided"}

Graduation Year:
${profile?.graduationYear || "Not Provided"}

Dream University:
${profile?.dreamUniversity || "Not Provided"}

Dream University 2:
${profile?.dreamUniversity2 || "Not Provided"}

Dream University 3:
${profile?.dreamUniversity3 || "Not Provided"}

Family Income:
${profile?.income || "Not Provided"}

Financial Aid:
${profile?.financialAid || "Not Provided"}

Extracurricular Activities:
${profile?.extracurriculars || "Not Provided"}

Student Bio:
${profile?.bio || "Not Provided"}

==================================================
TASK
==================================================

Return:

- exactly 3 reach universities
- exactly 3 target universities
- exactly 3 safety universities
- up to 5 scholarships
- exactly 8 action-plan recommendations
- 1 best overall match

Do not repeat universities.

Choose universities based on:

- academic profile
- intended major
- SAT
- extracurricular activities
- goals
- financial circumstances
- international status
- dream universities

Do not invent achievements.

Do not guarantee admission.

==================================================
FIT SCORE
==================================================

fitScore:

A profile-fit score from 0 to 100.

It is NOT an admission probability.

==================================================
ESTIMATED CHANCE
==================================================

estimatedChance:

A conservative advisory estimate from 0 to 100.

It is NOT a guarantee of admission.

For highly selective universities, be conservative.

==================================================
UNIVERSITY NAME
==================================================

The "name" field is REQUIRED.

Return the actual university name.

For example:

{
  "universityId": "harvard",
  "name": "Harvard University"
}

==================================================
RETURN ONLY JSON
==================================================

Use EXACTLY this structure:

{
  "overallAssessment": "",

  "strengths": [],

  "weaknesses": [],

  "competitiveness": "",

  "reach": [
    {
      "universityId": "",
      "name": "",
      "fitScore": 0,
      "estimatedChance": 0,
      "admissionDifficulty": "",
      "whyItFits": []
    }
  ],

  "target": [
    {
      "universityId": "",
      "name": "",
      "fitScore": 0,
      "estimatedChance": 0,
      "admissionDifficulty": "",
      "whyItFits": []
    }
  ],

  "safety": [
    {
      "universityId": "",
      "name": "",
      "fitScore": 0,
      "estimatedChance": 0,
      "admissionDifficulty": "",
      "whyItFits": []
    }
  ],

  "scholarships": [
    {
      "id": "",
      "whyItMatches": ""
    }
  ],

  "actionPlan": [
    {
      "priority": 1,
      "title": "",
      "description": "",
      "category": ""
    }
  ],

  "bestMatch": {
    "universityId": "",
    "name": "",
    "whyItIsBestFit": [],
    "estimatedChance": 0,
    "fitScore": 0
  }
}

Do not output Markdown.

Do not output code fences.

Do not output explanations outside the JSON.

Be honest.

Be conservative.

Never fabricate.

Never invent achievements.

Never guarantee admission.

MOST IMPORTANT:

Every recommended university MUST have a real university name in the "name" field.
`;
}


// ============================================================
// ROUTE
// ============================================================

router.post(
  "/",
  async (req, res) => {
    console.log(
      "===================================="
    );

    console.log(
      "🎓 COLLEGE RECOMMENDATION REQUEST"
    );

    console.log(
      "===================================="
    );

    try {
      const {
        profile,
        uid,
      } = req.body;


      // ------------------------------------------------------
      // PROFILE CHECK
      // ------------------------------------------------------

      if (!profile) {
        return res.status(400).json({
          success: false,
          error:
            "Student profile is required.",
        });
      }


      // ------------------------------------------------------
      // USER ID LOG
      // ------------------------------------------------------

      if (uid) {
        console.log(
          `👤 College recommendation requested by user: ${uid}`
        );
      } else {
        console.warn(
          "⚠️ No UID supplied with college recommendation request."
        );
      }


      // ------------------------------------------------------
      // PROMPT
      // ------------------------------------------------------

      const prompt =
        buildPrompt(profile);


      // ------------------------------------------------------
      // GEMINI
      // ------------------------------------------------------

      console.log(
        "🤖 Generating college recommendations..."
      );

      const response =
        await generateWithRetry(
          prompt
        );


      // ------------------------------------------------------
      // EXTRACT GEMINI TEXT
      // ------------------------------------------------------

      let aiText = "";

      if (
        typeof response ===
        "string"
      ) {
        aiText = response;

      } else if (
        typeof response?.text ===
        "string"
      ) {
        aiText =
          response.text;

      } else if (
        typeof response?.text ===
        "function"
      ) {
        aiText =
          await response.text();

      } else if (
        response?.candidates?.length
      ) {
        const parts =
          response
            .candidates[0]
            ?.content
            ?.parts || [];

        aiText =
          parts
            .map(
              (part) =>
                part?.text || ""
            )
            .join("");
      }


      // ------------------------------------------------------
      // EMPTY RESPONSE
      // ------------------------------------------------------

      if (
        !aiText ||
        !String(aiText).trim()
      ) {
        return res.status(502).json({
          success: false,
          error:
            "The AI returned an empty recommendation response.",
        });
      }


      // ------------------------------------------------------
      // PARSE
      // ------------------------------------------------------

      let report;

      try {
        report =
          cleanJSON(
            aiText
          );

      } catch (
        parseError
      ) {
        console.error(
          "❌ Gemini JSON parsing failed:"
        );

        console.error(
          parseError.message
        );

        console.error(
          "Gemini raw response:"
        );

        console.error(
          aiText
        );

        return res.status(502).json({
          success: false,
          error:
            "The AI returned an invalid recommendation format.",
        });
      }


      // ------------------------------------------------------
      // VALIDATE
      // ------------------------------------------------------

      const validationProblems =
        validateRecommendationReport(
          report
        );

      if (
        validationProblems.length
      ) {
        console.warn(
          "⚠️ Recommendation validation warnings:",
          validationProblems
        );
      }


      // ------------------------------------------------------
      // SANITIZE
      // ------------------------------------------------------

      const sanitized =
        sanitizeRecommendations(
          report
        );


      // ------------------------------------------------------
      // SCORE NORMALIZATION
      // ------------------------------------------------------

      sanitized.reach =
        sanitized.reach.map(
          (university) => ({
            ...university,

            fitScore:
              normalizeScore(
                university.fitScore
              ),

            estimatedChance:
              normalizeScore(
                university.estimatedChance
              ),
          })
        );


      sanitized.target =
        sanitized.target.map(
          (university) => ({
            ...university,

            fitScore:
              normalizeScore(
                university.fitScore
              ),

            estimatedChance:
              normalizeScore(
                university.estimatedChance
              ),
          })
        );


      sanitized.safety =
        sanitized.safety.map(
          (university) => ({
            ...university,

            fitScore:
              normalizeScore(
                university.fitScore
              ),

            estimatedChance:
              normalizeScore(
                university.estimatedChance
              ),
          })
        );


      // ------------------------------------------------------
      // BEST MATCH NORMALIZATION
      // ------------------------------------------------------

      if (
        sanitized.bestMatch
      ) {
        sanitized.bestMatch = {
          ...sanitized.bestMatch,

          fitScore:
            normalizeScore(
              sanitized
                .bestMatch
                .fitScore
            ),

          estimatedChance:
            normalizeScore(
              sanitized
                .bestMatch
                .estimatedChance
            ),
        };
      }


      // ------------------------------------------------------
      // FINAL SAFETY CHECK
      // ------------------------------------------------------

      if (
        sanitized.reach.length ===
          0 &&
        sanitized.target.length ===
          0 &&
        sanitized.safety.length ===
          0
      ) {
        return res.status(502).json({
          success: false,
          error:
            "The AI did not select any universities.",
        });
      }


      // ------------------------------------------------------
      // UNIVERSITY NAME CHECK
      // ------------------------------------------------------

      const allUniversities = [
        ...sanitized.reach,
        ...sanitized.target,
        ...sanitized.safety,
      ];

      const universitiesWithoutNames =
        allUniversities.filter(
          (university) =>
            !university.name
        );

      if (
        universitiesWithoutNames.length
      ) {
        console.warn(
          `⚠️ ${universitiesWithoutNames.length} universities were returned without names.`
        );

        console.warn(
          "Universities without names:",
          universitiesWithoutNames.map(
            (university) =>
              university.universityId
          )
        );
      }


      // ======================================================
      // CREATE NOTIFICATION
      // ======================================================

      // IMPORTANT:
      // Notification creation is intentionally NOT awaited.
      //
      // This means a Firestore notification problem can never
      // prevent the user from receiving their recommendation.

      createCollegeRecommendationNotification({
        uid,

        recommendations:
          sanitized,

      }).catch(
        (
          notificationError
        ) => {
          console.error(
            "❌ College recommendation notification error:",
            notificationError
          );
        }
      );


      // ------------------------------------------------------
      // DEBUG LOG
      // ------------------------------------------------------

      console.log(
        "===================================="
      );

      console.log(
        "📚 UNIVERSITY RESULTS"
      );

      console.log(
        "===================================="
      );

      sanitized.reach.forEach(
        (university, index) => {
          console.log(
            `Reach ${index + 1}:`,
            university.name ||
              "NAME MISSING",
            `(${university.universityId || "ID MISSING"})`
          );
        }
      );

      sanitized.target.forEach(
        (university, index) => {
          console.log(
            `Target ${index + 1}:`,
            university.name ||
              "NAME MISSING",
            `(${university.universityId || "ID MISSING"})`
          );
        }
      );

      sanitized.safety.forEach(
        (university, index) => {
          console.log(
            `Safety ${index + 1}:`,
            university.name ||
              "NAME MISSING",
            `(${university.universityId || "ID MISSING"})`
          );
        }
      );


      // ------------------------------------------------------
      // FINAL LOG
      // ------------------------------------------------------

      console.log(
        "===================================="
      );

      console.log(
        "✅ COLLEGE RECOMMENDATION COMPLETED"
      );

      console.log(
        `🚀 Reach: ${sanitized.reach.length}`
      );

      console.log(
        `🎯 Target: ${sanitized.target.length}`
      );

      console.log(
        `🛡️ Safety: ${sanitized.safety.length}`
      );

      console.log(
        `🏆 Best Match: ${
          sanitized.bestMatch?.name ||
          "Not available"
        }`
      );

      console.log(
        "===================================="
      );


      // ------------------------------------------------------
      // RETURN RESULT
      // ------------------------------------------------------

      return res.status(200).json({
        success: true,

        generatedAt:
          new Date().toISOString(),

        recommendations:
          sanitized,
      });

    } catch (error) {
      console.error(
        "===================================="
      );

      console.error(
        "❌ COLLEGE RECOMMENDATION ERROR"
      );

      console.error(
        error
      );

      console.error(
        "===================================="
      );

      return res.status(500).json({
        success: false,

        error:
          error.message ||
          "Unable to generate college recommendations.",
      });
    }
  }
);


// ============================================================
// EXPORT
// ============================================================

module.exports =
  router;