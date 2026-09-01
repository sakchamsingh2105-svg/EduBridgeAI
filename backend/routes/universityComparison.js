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
// CREATE UNIVERSITY COMPARISON NOTIFICATION
// ============================================================

async function createUniversityComparisonNotification({
  uid,
  university1,
  university2,
  winner,
}) {
  if (!uid) {
    console.warn(
      "⚠️ No user ID supplied. University comparison notification was not created."
    );
    return;
  }

  try {
    const notificationRef = firestore
      .collection("users")
      .doc(uid)
      .collection("notifications")
      .doc();

    const firstUniversity =
      university1 || "University 1";

    const secondUniversity =
      university2 || "University 2";

    const winnerName =
      winner || "the comparison result";

    await notificationRef.set({
      title: "University Comparison Complete",

      description:
        `Your comparison of ${firstUniversity} and ${secondUniversity} ` +
        `has been completed. ` +
        `The comparison identified ${winnerName} as the stronger overall option ` +
        `based on the analyzed factors.`,

      category: "University Comparison",

      icon: "🏛️",

      color: "bg-indigo-500",

      priority: "info",

      link: "/university-compare",

      read: false,

      createdAt:
        FieldValue.serverTimestamp(),
    });

    console.log(
      `🔔 University comparison notification created for user ${uid}`
    );
  } catch (error) {
    console.error(
      "❌ Failed to create university comparison notification:"
    );

    console.error(error);
  }
}

// ============================================================
// SAFE NUMBER
// ============================================================

function safeScore(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return 0;
  }

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(parsed)
    )
  );
}

// ============================================================
// SAFE ARRAY
// ============================================================

function safeArray(value) {
  return Array.isArray(value)
    ? value.filter(
        (item) =>
          typeof item === "string" &&
          item.trim()
      )
    : [];
}

// ============================================================
// CLEAN GEMINI JSON
// ============================================================

function cleanGeminiResponse(response) {
  let text =
    typeof response === "string"
      ? response
      : response?.text || response;

  if (
    typeof text !== "string"
  ) {
    return text;
  }

  text = text.trim();

  // ----------------------------------------------------------
  // Remove markdown code fences if Gemini accidentally adds them
  // ----------------------------------------------------------

  text = text.replace(
    /^```json\s*/i,
    ""
  );

  text = text.replace(
    /^```\s*/i,
    ""
  );

  text = text.replace(
    /\s*```$/i,
    ""
  );

  text = text.trim();

  // ----------------------------------------------------------
  // If Gemini added text before/after JSON, try extracting
  // the main JSON object.
  // ----------------------------------------------------------

  const firstBrace =
    text.indexOf("{");

  const lastBrace =
    text.lastIndexOf("}");

  if (
    firstBrace !== -1 &&
    lastBrace !== -1 &&
    lastBrace > firstBrace
  ) {
    text = text.slice(
      firstBrace,
      lastBrace + 1
    );
  }

  return text.trim();
}

// ============================================================
// NORMALIZE UNIVERSITY OBJECT
// ============================================================

function normalizeUniversity(
  university,
  fallbackName
) {
  const result =
    university &&
    typeof university === "object"
      ? university
      : {};

  return {
    name:
      result.name ||
      fallbackName,

    overallScore:
      safeScore(
        result.overallScore
      ),

    academicStrength:
      result.academicStrength ||
      "Not available",

    research:
      result.research ||
      "Not available",

    careerOpportunities:
      result.careerOpportunities ||
      "Not available",

    financialAid:
      result.financialAid ||
      "Not available",

    studentLife:
      result.studentLife ||
      "Not available",

    location:
      result.location ||
      "Not available",

    pros:
      safeArray(result.pros),

    cons:
      safeArray(result.cons),

    bestFor:
      result.bestFor ||
      "Not available",

    fitScore:
      safeScore(
        result.fitScore
      ),
  };
}

// ============================================================
// BUILD FRONTEND-COMPATIBLE RESPONSE
// ============================================================

function buildFrontendResponse(
  university1,
  university2,
  rawComparison
) {
  const first =
    normalizeUniversity(
      rawComparison?.university1,
      university1
    );

  const second =
    normalizeUniversity(
      rawComparison?.university2,
      university2
    );

  // ----------------------------------------------------------
  // ALWAYS determine the winner from the actual fit scores.
  //
  // We intentionally do NOT trust Gemini's "winner" field
  // because Gemini can sometimes return a contradictory value
  // such as "It's a tie" when one score is higher.
  // ----------------------------------------------------------

  let winner;

  if (
    first.fitScore >
    second.fitScore
  ) {
    winner = first.name;
  } else if (
    second.fitScore >
    first.fitScore
  ) {
    winner = second.name;
  } else {
    winner = "It's a tie";
  }

  // ----------------------------------------------------------
  // Comparison fields
  //
  // This is the structure expected by UniversityCompare.jsx
  // ----------------------------------------------------------

  const comparison = {
    overallScore: {
      [first.name]:
        first.overallScore,

      [second.name]:
        second.overallScore,
    },

    academicStrength: {
      [first.name]:
        first.academicStrength,

      [second.name]:
        second.academicStrength,
    },

    research: {
      [first.name]:
        first.research,

      [second.name]:
        second.research,
    },

    careerOpportunities: {
      [first.name]:
        first.careerOpportunities,

      [second.name]:
        second.careerOpportunities,
    },

    financialAid: {
      [first.name]:
        first.financialAid,

      [second.name]:
        second.financialAid,
    },

    studentLife: {
      [first.name]:
        first.studentLife,

      [second.name]:
        second.studentLife,
    },

    location: {
      [first.name]:
        first.location,

      [second.name]:
        second.location,
    },
  };

  // ----------------------------------------------------------
  // Fit scores
  // ----------------------------------------------------------

  const fitScore = {
    [first.name]:
      first.fitScore,

    [second.name]:
      second.fitScore,
  };

  // ----------------------------------------------------------
  // Pros
  // ----------------------------------------------------------

  const pros = {
    [first.name]:
      first.pros,

    [second.name]:
      second.pros,
  };

  // ----------------------------------------------------------
  // Cons
  // ----------------------------------------------------------

  const cons = {
    [first.name]:
      first.cons,

    [second.name]:
      second.cons,
  };

  // ----------------------------------------------------------
  // Best for
  // ----------------------------------------------------------

  const bestFor = {
    [first.name]:
      first.bestFor,

    [second.name]:
      second.bestFor,
  };

  // ----------------------------------------------------------
  // Recommendation
  // ----------------------------------------------------------

  const recommendation =
    rawComparison?.recommendation ||
    `Based on the analyzed factors, ${winner} appears to be the stronger overall option for this comparison. However, the best choice depends on the student's priorities, academic interests, financial situation, and career goals.`;

  // ----------------------------------------------------------
  // Summary
  // ----------------------------------------------------------

  const summary =
    rawComparison?.summary ||
    `This comparison evaluates ${first.name} and ${second.name} across academics, research, careers, financial aid, student life, location, and overall fit.`;

  // ----------------------------------------------------------
  // Return exact structure needed by frontend
  // ----------------------------------------------------------

  return {
    success: true,

    university1: first,

    university2: second,

    comparison,

    pros,

    cons,

    bestFor,

    fitScore,

    winner,

    recommendation,

    summary,
  };
}

// ============================================================
// UNIVERSITY COMPARISON
// ============================================================

router.post(
  "/",
  async (req, res) => {
    try {
      const {
        university1,
        university2,
        uid,
      } = req.body;

      console.log(
        "===================================="
      );

      console.log(
        "🏛️ University Comparison Request Received"
      );

      console.log(
        `🏛️ University 1: ${university1}`
      );

      console.log(
        `🏛️ University 2: ${university2}`
      );

      // ======================================================
      // VALIDATION
      // ======================================================

      if (
        !university1 ||
        !university2
      ) {
        return res.status(400).json({
          success: false,

          error:
            "Please provide two universities to compare.",
        });
      }

      if (
        university1
          .trim()
          .toLowerCase() ===
        university2
          .trim()
          .toLowerCase()
      ) {
        return res.status(400).json({
          success: false,

          error:
            "Please select two different universities.",
        });
      }

      if (uid) {
        console.log(
          `👤 Comparison requested by user: ${uid}`
        );
      }

      // ======================================================
      // GEMINI PROMPT
      // ======================================================

      const prompt = `
You are an expert US university admissions counselor.

Compare these two universities:

University 1:
${university1}

University 2:
${university2}

The comparison should be useful for a student deciding where to apply or attend.

Analyze:

1. Computer Science / intended major strength
2. Academic reputation
3. Research opportunities
4. Career opportunities
5. Internship opportunities
6. Alumni network
7. Location
8. Campus environment
9. Student life
10. Financial aid
11. Scholarships
12. Cost and value
13. Selectivity
14. International student opportunities
15. Overall suitability

IMPORTANT:

Return ONLY valid JSON.

DO NOT use markdown.

DO NOT use \`\`\`json.

DO NOT write any explanation before or after the JSON.

Use EXACTLY this structure:

{
  "university1": {
    "name": "${university1}",
    "overallScore": 0,
    "academicStrength": "",
    "research": "",
    "careerOpportunities": "",
    "financialAid": "",
    "studentLife": "",
    "location": "",
    "pros": [],
    "cons": [],
    "bestFor": "",
    "fitScore": 0
  },

  "university2": {
    "name": "${university2}",
    "overallScore": 0,
    "academicStrength": "",
    "research": "",
    "careerOpportunities": "",
    "financialAid": "",
    "studentLife": "",
    "location": "",
    "pros": [],
    "cons": [],
    "bestFor": "",
    "fitScore": 0
  },

  "winner": "",

  "recommendation": "",

  "summary": ""
}

RULES:

- overallScore must be a number from 0 to 100.
- fitScore must be a number from 0 to 100.
- pros must contain strings.
- cons must contain strings.
- winner must be the name of one of the two universities, or "It's a tie".
- recommendation must explain the decision.
- summary must briefly summarize the comparison.
- Be balanced and objective.
- Do not say one university is universally better.
- Consider that different students have different priorities.
- Do not invent exact statistics if you are uncertain.
- Keep each text field concise but useful.
- Return valid JSON only.
`;

      // ======================================================
      // SEND TO GEMINI
      // ======================================================

      console.log(
        "🤖 Sending university comparison to Gemini..."
      );

      const response =
        await generateWithRetry(
          prompt
        );

      // ======================================================
      // LOG RAW GEMINI RESPONSE
      // ======================================================

      console.log(
        "🤖 Gemini university comparison response received."
      );

      // Uncomment temporarily if you want to inspect the
      // exact Gemini response:
      //
      // console.log(response?.text || response);

      // ======================================================
      // CLEAN RESPONSE
      // ======================================================

      const cleanedResponse =
        cleanGeminiResponse(
          response
        );

      // ======================================================
      // PARSE RESPONSE
      // ======================================================

      let rawComparison;

      try {
        rawComparison =
          typeof cleanedResponse ===
          "string"
            ? JSON.parse(
                cleanedResponse
              )
            : cleanedResponse;
      } catch (parseError) {
        console.error(
          "❌ Gemini returned invalid university comparison JSON."
        );

        console.error(
          "RAW GEMINI RESPONSE:"
        );

        console.error(
          response?.text ||
            response
        );

        return res.status(500).json({
          success: false,

          error:
            "Gemini returned invalid comparison data.",
        });
      }

      // ======================================================
      // VALIDATE BASIC RESPONSE
      // ======================================================

      if (
        !rawComparison ||
        typeof rawComparison !==
          "object"
      ) {
        console.error(
          "❌ Gemini comparison response was not an object."
        );

        return res.status(500).json({
          success: false,

          error:
            "AI returned an invalid comparison structure.",
        });
      }

      // ======================================================
      // NORMALIZE BOTH UNIVERSITIES FIRST
      // ======================================================

      const normalizedFirst =
        normalizeUniversity(
          rawComparison.university1,
          university1
        );

      const normalizedSecond =
        normalizeUniversity(
          rawComparison.university2,
          university2
        );

      // ======================================================
      // REJECT UNUSABLE SCORES
      // ======================================================
      //
      // If both scores are zero, the AI almost certainly failed
      // to return a usable comparison. Do not show a bogus
      // 0/100 vs 0/100 result to the user.
      // ======================================================

      if (
        normalizedFirst.fitScore === 0 &&
        normalizedSecond.fitScore === 0
      ) {
        console.error(
          `❌ Gemini returned unusable fit scores for ${university1} and ${university2}.`
        );

        console.error(
          `❌ ${normalizedFirst.name}: ${normalizedFirst.fitScore}/100`
        );

        console.error(
          `❌ ${normalizedSecond.name}: ${normalizedSecond.fitScore}/100`
        );

        return res.status(502).json({
          success: false,

          error:
            "The AI returned unusable fit scores. Please try the comparison again.",
        });
      }

      // ======================================================
      // BUILD FRONTEND RESPONSE
      // ======================================================
      //
      // Pass the already-normalized objects into the builder.
      // The builder independently calculates the winner from
      // the actual fit scores.
      // ======================================================

      const result =
        buildFrontendResponse(
          university1,
          university2,
          {
            ...rawComparison,

            university1:
              normalizedFirst,

            university2:
              normalizedSecond,
          }
        );

      // ======================================================
      // LOG FINAL RESULT
      // ======================================================

      console.log(
        "===================================="
      );

      console.log(
        "✅ University Comparison Completed"
      );

      console.log(
        `🏛️ ${result.university1.name}: ${result.fitScore[result.university1.name]}/100`
      );

      console.log(
        `🏛️ ${result.university2.name}: ${result.fitScore[result.university2.name]}/100`
      );

      console.log(
        `🏆 Winner: ${result.winner}`
      );

      console.log(
        "===================================="
      );

      // ======================================================
      // CREATE NOTIFICATION
      // ======================================================

      createUniversityComparisonNotification(
        {
          uid,

          university1:
            result.university1
              .name ||
            university1,

          university2:
            result.university2
              .name ||
            university2,

          winner:
            result.winner,
        }
      ).catch(
        (notificationError) => {
          console.error(
            "❌ University comparison notification error:"
          );

          console.error(
            notificationError
          );
        }
      );

      // ======================================================
      // RETURN RESULT
      // ======================================================

      return res
        .status(200)
        .json(result);

    } catch (error) {
      console.error(
        "===================================="
      );

      console.error(
        "❌ UNIVERSITY COMPARISON ERROR"
      );

      console.error(
        "===================================="
      );

      console.error(error);

      return res.status(500).json({
        success: false,

        error:
          error.message ||
          "University comparison failed.",
      });
    }
  }
);

// ============================================================
// EXPORT
// ============================================================

module.exports = router;