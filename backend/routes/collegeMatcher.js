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
// CREATE COLLEGE MATCHER NOTIFICATION
// ============================================================

async function createCollegeMatcherNotification({
  uid,
  universityCount,
}) {
  if (!uid) {
    console.warn(
      "⚠️ No user ID supplied. College Matcher notification was not created."
    );

    return;
  }

  try {
    const notificationRef = firestore
      .collection("users")
      .doc(uid)
      .collection("notifications")
      .doc();

    const count = Number(universityCount) || 0;

    await notificationRef.set({
      title: "College Match Complete",

      description:
        `EduBridgeAI has completed your university matching analysis. ` +
        `We found ${count} personalized university recommendations based on your academic profile, major, financial needs, preferences, and research interests.`,

      category: "College Matcher",

      icon: "🎓",

      color: "bg-purple-500",

      priority: "success",

      link: "/college-matcher",

      read: false,

      createdAt:
        FieldValue.serverTimestamp(),
    });

    console.log(
      `🔔 College Matcher notification created for user ${uid}`
    );

  } catch (error) {
    console.error(
      "❌ Failed to create College Matcher notification:"
    );

    console.error(error);
  }
}

// ============================================================
// COLLEGE MATCHER
// ============================================================

router.post("/", async (req, res) => {
  try {
    const {
      name,
      country,
      major,
      percentage,
      sat,
      budget,
      financialAid,
      universitySize,
      researchInterest,
      uid,
    } = req.body;

    console.log(
      "🎓 College Matcher Request Received"
    );

    // --------------------------------------------------------
    // LOG USER
    // --------------------------------------------------------

    if (uid) {
      console.log(
        `👤 College Matcher submitted by user: ${uid}`
      );
    } else {
      console.warn(
        "⚠️ College Matcher request received without user ID."
      );
    }

    // --------------------------------------------------------
    // BASIC VALIDATION
    // --------------------------------------------------------

    if (!uid) {
      return res.status(401).json({
        success: false,
        error:
          "User ID is required to use College Matcher.",
      });
    }

    if (!major || !percentage) {
      return res.status(400).json({
        success: false,
        error:
          "Please fill all required fields.",
      });
    }

    // --------------------------------------------------------
    // PROMPT
    // --------------------------------------------------------

    const prompt = `
You are an expert Ivy League Admissions Counselor.

Analyze the student's academic profile and recommend the 10 BEST universities.

Student Profile:

Name: ${name}
Country: ${country}
Intended Major: ${major}
High School Percentage: ${percentage}
SAT Score: ${sat}
Annual Budget: ${budget} USD
Needs Financial Aid: ${financialAid}
Preferred University Size: ${universitySize}
Research Interests: ${researchInterest}

Return ONLY valid JSON.

DO NOT write markdown.

DO NOT wrap inside \`\`\`.

Return EXACTLY this structure:

[
{
"name":"",
"country":"",
"match":"95%",
"category":"Dream",
"acceptanceRate":"4%",
"scholarship":"Excellent",
"reason":"Why this university matches the student."
}
]

Recommend exactly 10 universities.
`;

    // --------------------------------------------------------
    // GEMINI
    // --------------------------------------------------------

    console.log(
      "🤖 Sending profile to Gemini..."
    );

    const response =
      await generateWithRetry(prompt);

    // --------------------------------------------------------
    // PARSE GEMINI RESPONSE
    // --------------------------------------------------------

    let universities;

    try {
      const text =
        typeof response === "string"
          ? response
          : response?.text || response;

      universities =
        typeof text === "string"
          ? JSON.parse(text)
          : text;

    } catch (err) {
      console.error(
        "❌ Gemini returned invalid JSON"
      );

      console.error(
        response?.text || response
      );

      return res.status(500).json({
        success: false,
        error:
          "Gemini returned invalid JSON.",
      });
    }

    // --------------------------------------------------------
    // VALIDATE RESULT
    // --------------------------------------------------------

    if (!Array.isArray(universities)) {
      console.error(
        "❌ College Matcher did not return an array."
      );

      return res.status(500).json({
        success: false,
        error:
          "AI returned an invalid university recommendation format.",
      });
    }

    console.log(
      "===================================="
    );

    console.log(
      "✅ College Matcher Completed"
    );

    console.log(
      `🎓 Universities Found: ${universities.length}`
    );

    console.log(
      "===================================="
    );

    // --------------------------------------------------------
    // CREATE NOTIFICATION
    // --------------------------------------------------------

    await createCollegeMatcherNotification({
      uid,
      universityCount:
        universities.length,
    });

    // --------------------------------------------------------
    // RETURN RESULTS
    // --------------------------------------------------------

    return res.json(
      universities
    );

  } catch (error) {
    console.error(
      "===================================="
    );

    console.error(
      "❌ COLLEGE MATCHER ERROR"
    );

    console.error(
      "===================================="
    );

    console.error(error);

    return res.status(500).json({
      success: false,
      error:
        error.message ||
        "College recommendation failed.",
    });
  }
});

// ============================================================
// EXPORT
// ============================================================

module.exports = router;