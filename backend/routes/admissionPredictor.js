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
// CREATE ADMISSION PREDICTOR NOTIFICATION
// ============================================================

async function createAdmissionPredictionNotification({
  uid,
  overallScore,
  strongestUniversity,
}) {
  if (!uid) {
    console.warn(
      "⚠️ No user ID supplied. Admission prediction notification was not created."
    );

    return;
  }

  try {
    const notificationRef = firestore
      .collection("users")
      .doc(uid)
      .collection("notifications")
      .doc();

    const score =
      typeof overallScore === "number"
        ? overallScore
        : Number(overallScore) || 0;

    const university =
      strongestUniversity ||
      "your strongest university match";

    await notificationRef.set({
      title: "Admission Prediction Complete",

      description:
        `Your AI admission prediction has been completed. ` +
        `Your application preparedness score is ${score}/100, ` +
        `with ${university} currently showing as your strongest university match.`,

      category: "Admission Predictor",

      icon: "🎯",

      color: "bg-purple-500",

      priority: "info",

      link: "/admission-predictor",

      read: false,

      createdAt:
        FieldValue.serverTimestamp(),
    });

    console.log(
      `🔔 Admission prediction notification created for user ${uid}`
    );
  } catch (error) {
    console.error(
      "❌ Failed to create admission prediction notification:"
    );

    console.error(error);
  }
}

// ============================================================
// ADMISSION PREDICTOR
// ============================================================

router.post("/", async (req, res) => {
  try {
    console.log("=================================");
    console.log("# POST /admission-predictor");
    console.log("=================================");

    const {
      profile,
      essays = [],
      resumes = [],
      applications = [],
      uid,
    } = req.body;

    // ========================================================
    // VALIDATION
    // ========================================================

    if (!profile) {
      return res.status(400).json({
        error: "Student profile is required.",
      });
    }

    console.log("📊 Profile received");
    console.log("📄 Essays:", essays.length);
    console.log("📑 Resumes:", resumes.length);
    console.log("🎓 Applications:", applications.length);

    if (uid) {
      console.log(
        `👤 Admission prediction requested by user: ${uid}`
      );
    } else {
      console.warn(
        "⚠️ No UID received. Notification cannot be created."
      );
    }

    // ========================================================
    // GEMINI PROMPT
    // ========================================================

    const prompt = `
You are an expert US college admissions consultant specializing in highly selective universities.

Analyze the student's application realistically and conservatively.

IMPORTANT RULES:

- MIT, Harvard, Princeton and Stanford are extremely selective.
- Never imply that admission is guaranteed.
- Do not invent achievements.
- Do not assume research, internships, awards, leadership, publications or competitions unless explicitly provided.
- Use ONLY the information supplied below.
- Consider academic performance.
- Consider SAT score.
- Consider intended major.
- Consider essays.
- Consider resume quality.
- Consider extracurricular activities.
- Consider application progress.
- Consider the student's overall preparation.
- Financial background may be considered as contextual information but must not automatically increase the admission probability.

Admission probability numbers are estimates for guidance only.

The overallScore represents APPLICATION PREPAREDNESS, not probability of admission.

Return EXACTLY 12 roadmap items.

Each roadmap item should be a practical monthly action.

Return ONLY valid JSON.

Do NOT use markdown.

Do NOT use code blocks.

Return EXACTLY this structure:

{
  "overallScore": 0,

  "universities": {
    "MIT": 0,
    "Harvard": 0,
    "Stanford": 0,
    "Princeton": 0,
    "Cornell": 0,
    "UIUC": 0,
    "GeorgiaTech": 0
  },

  "strengths": [
    "",
    "",
    ""
  ],

  "weaknesses": [
    "",
    "",
    ""
  ],

  "missingActivities": [
    "",
    "",
    ""
  ],

  "roadmap": [
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    ""
  ],

  "finalVerdict": ""
}

STUDENT PROFILE:

${JSON.stringify(profile, null, 2)}

ESSAY REVIEWS:

${JSON.stringify(essays, null, 2)}

RESUME REVIEWS:

${JSON.stringify(resumes, null, 2)}

APPLICATION HISTORY:

${JSON.stringify(applications, null, 2)}
`;

    // ========================================================
    // SEND TO GEMINI
    // ========================================================

    console.log(
      "🤖 Generating AI admission prediction..."
    );

    const response =
      await generateWithRetry(prompt);

    console.log(
      "✅ Gemini Response Received"
    );

    // ========================================================
    // DEBUG GEMINI RESPONSE
    // ========================================================

    console.log(
      "Gemini response type:",
      typeof response
    );

    console.log(
      "Gemini response keys:",
      response &&
      typeof response === "object"
        ? Object.keys(response)
        : "Not an object"
    );

    // ========================================================
    // EXTRACT TEXT
    // ========================================================

    let aiText = "";

    // Case 1: Gemini response is already a string
    if (typeof response === "string") {
      aiText = response;
    }

    // Case 2: response.text is a string
    else if (
      typeof response?.text === "string"
    ) {
      aiText = response.text;
    }

    // Case 3: response.text() is available
    else if (
      typeof response?.text === "function"
    ) {
      aiText = response.text();
    }

    // Case 4: candidates -> content -> parts
    else if (
      response?.candidates?.length > 0
    ) {
      const parts =
        response.candidates[0]?.content?.parts || [];

      aiText = parts
        .map((part) => part?.text || "")
        .join("");
    }

    // ========================================================
    // ADDITIONAL FALLBACKS
    // ========================================================

    if (!aiText && response?.response) {
      if (
        typeof response.response === "string"
      ) {
        aiText = response.response;
      } else if (
        typeof response.response.text === "string"
      ) {
        aiText = response.response.text;
      } else if (
        typeof response.response.text === "function"
      ) {
        aiText = response.response.text();
      }
    }

    // ========================================================
    // LOG RAW RESPONSE
    // ========================================================

    console.log(
      "RAW GEMINI TEXT:"
    );

    console.log(aiText);

    // ========================================================
    // EMPTY RESPONSE CHECK
    // ========================================================

    if (
      !aiText ||
      typeof aiText !== "string" ||
      aiText.trim() === ""
    ) {
      console.error(
        "❌ Gemini returned an empty response."
      );

      try {
        console.error(
          "FULL GEMINI RESPONSE:"
        );

        console.error(
          JSON.stringify(
            response,
            null,
            2
          )
        );
      } catch (debugError) {
        console.error(
          "Could not stringify Gemini response."
        );
      }

      return res.status(500).json({
        error:
          "Gemini returned an empty response.",
      });
    }

    // ========================================================
    // CLEAN JSON
    // ========================================================

    aiText = aiText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    // ========================================================
    // EXTRACT JSON OBJECT
    // ========================================================

    const firstBrace =
      aiText.indexOf("{");

    const lastBrace =
      aiText.lastIndexOf("}");

    if (
      firstBrace !== -1 &&
      lastBrace !== -1 &&
      lastBrace > firstBrace
    ) {
      aiText = aiText.slice(
        firstBrace,
        lastBrace + 1
      );
    }

    // ========================================================
    // PARSE JSON
    // ========================================================

    let parsed;

    try {
      parsed = JSON.parse(aiText);
    } catch (error) {
      console.error(
        "❌ Gemini returned invalid JSON."
      );

      console.error(
        "TEXT RECEIVED:"
      );

      console.error(aiText);

      return res.status(500).json({
        error:
          "Unable to parse admission prediction.",
        details: error.message,
      });
    }

    // ========================================================
    // VALIDATE STRUCTURE
    // ========================================================

    if (
      typeof parsed.overallScore !== "number"
    ) {
      parsed.overallScore = Number(
        parsed.overallScore || 0
      );
    }

    if (!parsed.universities) {
      parsed.universities = {};
    }

    if (!Array.isArray(parsed.strengths)) {
      parsed.strengths = [];
    }

    if (!Array.isArray(parsed.weaknesses)) {
      parsed.weaknesses = [];
    }

    if (
      !Array.isArray(
        parsed.missingActivities
      )
    ) {
      parsed.missingActivities = [];
    }

    if (!Array.isArray(parsed.roadmap)) {
      parsed.roadmap = [];
    }

    if (
      typeof parsed.finalVerdict !==
      "string"
    ) {
      parsed.finalVerdict = "";
    }

    // ========================================================
    // KEEP SCORE BETWEEN 0 AND 100
    // ========================================================

    parsed.overallScore = Math.max(
      0,
      Math.min(
        100,
        parsed.overallScore
      )
    );

    // ========================================================
    // UNIVERSITY SCORES
    // ========================================================

    const universities = [
      "MIT",
      "Harvard",
      "Stanford",
      "Princeton",
      "Cornell",
      "UIUC",
      "GeorgiaTech",
    ];

    universities.forEach(
      (university) => {
        const value = Number(
          parsed.universities[
            university
          ] || 0
        );

        parsed.universities[
          university
        ] = Math.max(
          0,
          Math.min(100, value)
        );
      }
    );

    // ========================================================
    // ROADMAP
    // ========================================================

    parsed.roadmap = parsed.roadmap
      .slice(0, 12)
      .map((item) => String(item));

    // ========================================================
    // FIND STRONGEST UNIVERSITY
    // ========================================================

    let strongestUniversity = "";

    let strongestScore = -1;

    universities.forEach(
      (university) => {
        const score =
          Number(
            parsed.universities[
              university
            ]
          ) || 0;

        if (score > strongestScore) {
          strongestScore = score;

          strongestUniversity =
            university;
        }
      }
    );

    // ========================================================
    // FINAL LOGS
    // ========================================================

    console.log(
      "🎯 Overall Score:",
      parsed.overallScore
    );

    console.log(
      "🗺️ Roadmap Items:",
      parsed.roadmap.length
    );

    console.log(
      "🎓 University Scores:",
      parsed.universities
    );

    console.log(
      "🏆 Strongest University:",
      strongestUniversity
    );

    console.log(
      "✅ Admission prediction generated successfully."
    );

    // ========================================================
    // CREATE NOTIFICATION
    // ========================================================

    // IMPORTANT:
    // The notification is created AFTER the prediction
    // has been successfully generated.
    //
    // Notification failure will NEVER prevent the
    // admission prediction from being returned.

    createAdmissionPredictionNotification({
      uid,

      overallScore:
        parsed.overallScore,

      strongestUniversity,
    }).catch(
      (notificationError) => {
        console.error(
          "❌ Admission prediction notification error:",
          notificationError
        );
      }
    );

    // ========================================================
    // RETURN RESULT
    // ========================================================

    return res.json(parsed);

  } catch (error) {
    console.error(
      "================================="
    );

    console.error(
      "❌ ADMISSION PREDICTOR ERROR"
    );

    console.error(
      "================================="
    );

    console.error(error);

    return res.status(500).json({
      error:
        error.message ||
        "Admission prediction failed.",
    });
  }
});

// ============================================================
// EXPORT
// ============================================================

module.exports = router;