const express = require("express");
const router = express.Router();

const generateContent = require("../utils/gemini");

// ============================================================
// FIREBASE ADMIN
// ============================================================

const {
  getFirestore,
  FieldValue,
} = require("firebase-admin/firestore");

const firestore = getFirestore();

// ============================================================
// CREATE ESSAY NOTIFICATION
// ============================================================

async function createEssayNotification({
  uid,
  overallScore,
}) {
  if (!uid) {
    console.warn(
      "⚠️ No user ID supplied. Essay notification was not created."
    );

    return;
  }

  try {
    const notificationRef = firestore
      .collection("users")
      .doc(uid)
      .collection("notifications")
      .doc();

    const score = Number(overallScore) || 0;

    // ----------------------------------------------------------
    // SCORE-BASED PRIORITY
    // Score is out of 10
    // ----------------------------------------------------------

    const priority =
      score >= 8
        ? "success"
        : score >= 6
        ? "info"
        : "warning";

    // ----------------------------------------------------------
    // CREATE NOTIFICATION
    // ----------------------------------------------------------

    await notificationRef.set({
      title: "Essay Review Complete",

      description:
        `Your essay has been reviewed successfully. ` +
        `Your overall essay score is ${score.toFixed(1)}/10. ` +
        `Review the detailed feedback to strengthen your college application essay.`,

      category: "Essay",

      icon: "📝",

      color: "bg-blue-500",

      priority,

      link: "/essay-reviewer",

      read: false,

      createdAt:
        FieldValue.serverTimestamp(),
    });

    console.log(
      `🔔 Essay notification created for user ${uid}`
    );
  } catch (error) {
    // ----------------------------------------------------------
    // IMPORTANT:
    // Notification failure should NOT destroy a successful
    // essay review.
    // ----------------------------------------------------------

    console.error(
      "❌ Failed to create essay notification:"
    );

    console.error(error);
  }
}

// ============================================================
// ESSAY REVIEW
// ============================================================

router.post("/", async (req, res) => {
  try {
    const {
      essay,
      uid,
    } = req.body;

    console.log(
      "📝 Essay Review Request Received"
    );

    // ========================================================
    // VALIDATE USER
    // ========================================================

    if (!uid) {
      console.warn(
        "⚠️ Essay review received without user ID."
      );

      return res.status(401).json({
        success: false,
        error:
          "User ID is required to review an essay.",
      });
    }

    console.log(
      `👤 Essay submitted by user: ${uid}`
    );

    // ========================================================
    // VALIDATE ESSAY
    // ========================================================

    if (
      !essay ||
      typeof essay !== "string" ||
      essay.trim().length < 50
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Please provide a longer essay for review.",
      });
    }

    // ========================================================
    // CLEAN ESSAY
    // ========================================================

    const cleanEssay = essay.trim();

    // ========================================================
    // GEMINI PROMPT
    // ========================================================

    const prompt = `
You are an expert college admissions essay reviewer.

Analyze the following college application essay carefully.

Return ONLY valid JSON.

DO NOT write markdown.
DO NOT wrap the response inside \`\`\`json.
DO NOT include any text outside the JSON.

Return EXACTLY this JSON structure:

{
  "overallScore": 0,
  "storytellingScore": 0,
  "authenticityScore": 0,
  "writingScore": 0,
  "admissionsImpactScore": 0,
  "summary": "",
  "strengths": [],
  "weaknesses": [],
  "grammarReview": "",
  "storytellingReview": "",
  "authenticityReview": "",
  "admissionsImpact": "",
  "suggestions": [],
  "finalVerdict": ""
}

Scoring rules:

- All scores must be numbers from 0 to 10.
- Be specific and constructive.
- Evaluate the essay as a college application personal essay.
- Do not claim to predict admission.
- Do not impersonate a real admissions committee.
- Preserve the student's authentic voice when suggesting improvements.
- Focus on specificity, reflection, narrative quality, authenticity, clarity, and admissions value.
- Do not reward the essay merely for sounding sophisticated.
- Do not rewrite the student's personality or voice.
- Suggestions should be practical and actionable.

Essay:

${cleanEssay}
`;

    // ========================================================
    // SEND TO GEMINI
    // ========================================================

    console.log(
      "🤖 Sending essay to Gemini..."
    );

    const response =
      await generateContent(prompt, {
        responseMimeType:
          "application/json",
      });

    // ========================================================
    // PARSE GEMINI RESPONSE
    // ========================================================

    let review;

    try {
      const text =
        typeof response === "string"
          ? response
          : response?.text || response;

      review =
        typeof text === "string"
          ? JSON.parse(text)
          : text;
    } catch (parseError) {
      console.error(
        "❌ Failed to parse Gemini JSON."
      );

      console.error(
        "Gemini response:",
        response
      );

      console.error(
        "Parse error:",
        parseError
      );

      return res.status(500).json({
        success: false,
        error:
          "AI returned an invalid response.",
      });
    }

    // ========================================================
    // SAFETY CHECK
    // ========================================================

    if (
      !review ||
      typeof review !== "object"
    ) {
      return res.status(500).json({
        success: false,
        error:
          "AI returned an invalid essay review.",
      });
    }

    // ========================================================
    // NORMALIZE SCORE HELPER
    // ========================================================

    function normalizeScore(value) {
      const number = Number(value);

      if (Number.isNaN(number)) {
        return 0;
      }

      return Math.max(
        0,
        Math.min(10, number)
      );
    }

    // ========================================================
    // NORMALIZE SCORES
    // ========================================================

    review.overallScore =
      normalizeScore(
        review.overallScore
      );

    review.storytellingScore =
      normalizeScore(
        review.storytellingScore
      );

    review.authenticityScore =
      normalizeScore(
        review.authenticityScore
      );

    review.writingScore =
      normalizeScore(
        review.writingScore
      );

    review.admissionsImpactScore =
      normalizeScore(
        review.admissionsImpactScore
      );

    // ========================================================
    // NORMALIZE TEXT
    // ========================================================

    review.summary =
      typeof review.summary === "string"
        ? review.summary
        : "";

    review.grammarReview =
      typeof review.grammarReview === "string"
        ? review.grammarReview
        : "";

    review.storytellingReview =
      typeof review.storytellingReview === "string"
        ? review.storytellingReview
        : "";

    review.authenticityReview =
      typeof review.authenticityReview === "string"
        ? review.authenticityReview
        : "";

    review.admissionsImpact =
      typeof review.admissionsImpact === "string"
        ? review.admissionsImpact
        : "";

    review.finalVerdict =
      typeof review.finalVerdict === "string"
        ? review.finalVerdict
        : "";

    // ========================================================
    // NORMALIZE ARRAYS
    // ========================================================

    review.strengths =
      Array.isArray(review.strengths)
        ? review.strengths
        : [];

    review.weaknesses =
      Array.isArray(review.weaknesses)
        ? review.weaknesses
        : [];

    review.suggestions =
      Array.isArray(review.suggestions)
        ? review.suggestions
        : [];

    // ========================================================
    // LOG RESULTS
    // ========================================================

    console.log(
      "===================================="
    );

    console.log(
      "✅ Essay Review Completed"
    );

    console.log(
      `👤 User: ${uid}`
    );

    console.log(
      `✅ Overall Score: ${review.overallScore}/10`
    );

    console.log(
      `✅ Storytelling: ${review.storytellingScore}/10`
    );

    console.log(
      `✅ Authenticity: ${review.authenticityScore}/10`
    );

    console.log(
      `✅ Writing: ${review.writingScore}/10`
    );

    console.log(
      `✅ Admissions Impact: ${review.admissionsImpactScore}/10`
    );

    console.log(
      "===================================="
    );

    // ========================================================
    // CREATE NOTIFICATION
    // ========================================================

    await createEssayNotification({
      uid,
      overallScore:
        review.overallScore,
    });

    // ========================================================
    // RETURN REVIEW
    // ========================================================

    return res.status(200).json({
      success: true,
      ...review,
    });

  } catch (error) {
    console.error(
      "===================================="
    );

    console.error(
      "❌ ESSAY REVIEW ERROR"
    );

    console.error(
      "===================================="
    );

    console.error(error);

    return res.status(500).json({
      success: false,
      error:
        error.message ||
        "Essay review failed.",
    });
  }
});

// ============================================================
// EXPORT
// ============================================================

module.exports = router;