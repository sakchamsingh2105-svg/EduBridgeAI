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
    const notificationRef = firestore
      .collection("users")
      .doc(uid)
      .collection("notifications")
      .doc();

    const count = Array.isArray(scholarships)
      ? scholarships.length
      : 0;

    const topScholarship =
      Array.isArray(scholarships) &&
      scholarships.length > 0
        ? scholarships[0]?.name || "a scholarship"
        : "your scholarship matches";

    await notificationRef.set({
      title: "Scholarship Matches Ready",

      description:
        count > 0
          ? `EduBridgeAI found ${count} scholarship matches for your profile. Your top match is ${topScholarship}.`
          : "EduBridgeAI completed your scholarship search. Review your latest scholarship recommendations.",

      // IMPORTANT:
      // This MUST match the category used by
      // notificationService.js and Notifications.jsx.
      category: "Scholarships",

      icon: "💰",

      color: "bg-pink-500",

      priority: "info",

      link: "/scholarships",

      read: false,

      createdAt: FieldValue.serverTimestamp(),
    });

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

    console.error(error);

    throw error;
  }
}

// ============================================================
// SCHOLARSHIP FINDER
// ============================================================

router.post("/", async (req, res) => {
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

    console.log("=================================");
    console.log("🎓 Scholarship Finder Request");
    console.log("=================================");

    console.log("Country:", country);
    console.log("Major:", major);
    console.log("Percentage:", percentage);
    console.log("SAT:", sat);
    console.log("Income:", income);
    console.log("Financial Aid:", financialAid);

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
    // PROMPT
    // ========================================================

    const prompt = `
You are one of the world's best international scholarship advisors.

Student Profile

Country: ${country}
Intended Major: ${major}
High School Percentage: ${percentage}
SAT Score: ${sat}
Annual Family Income: ${income}
Needs Financial Aid: ${financialAid}

Recommend the 10 BEST scholarships for this student.

Return ONLY valid JSON.

Return EXACTLY this structure:

[
  {
    "name": "",
    "organization": "",
    "amount": "",
    "deadline": "",
    "eligibility": "",
    "match": "92%",
    "priority": "High",
    "difficulty": "Competitive",
    "documents": [
      "",
      "",
      ""
    ],
    "reason": "",
    "tips": "",
    "link": ""
  }
]

Rules:

- Recommend exactly 10 scholarships.
- Recommend REAL scholarships only.
- Match must be between 70% and 100%.
- Priority must be High, Medium or Low.
- Difficulty must be Easy, Moderate or Competitive.
- documents must always be an array.
- tips should contain personalized advice.
- Only include a scholarship URL if you are confident it is correct.
- If unsure, leave "link" as an empty string.
- Return ONLY JSON.
`;

    // ========================================================
    // GENERATE WITH GEMINI
    // ========================================================

    console.log(
      "🤖 Generating scholarship recommendations..."
    );

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",

      config: {
        responseMimeType: "application/json",
      },

      contents: prompt,
    });

    // ========================================================
    // PARSE AI RESPONSE
    // ========================================================

    let scholarships;

    try {
      const text =
        typeof response === "string"
          ? response
          : response?.text || response;

      scholarships =
        typeof text === "string"
          ? JSON.parse(text)
          : text;
    } catch (parseError) {
      console.error(
        "❌ Scholarship JSON Parse Error:"
      );

      console.error(
        response?.text || response
      );

      return res.status(500).json({
        error: "AI returned invalid JSON.",
      });
    }

    // ========================================================
    // VALIDATE ARRAY
    // ========================================================

    if (!Array.isArray(scholarships)) {
      console.error(
        "❌ Unexpected scholarship response format."
      );

      return res.status(500).json({
        error:
          "Unexpected AI response format.",
      });
    }

    // ========================================================
    // REPLACE AI LINKS WITH VERIFIED LINKS
    // ========================================================

    const updatedScholarships =
      scholarships.map((scholarship) => {
        const scholarshipName = (
          scholarship?.name || ""
        ).toLowerCase();

        for (
          const [
            verifiedName,
            verifiedData,
          ] of Object.entries(
            verifiedScholarships
          )
        ) {
          const verifiedLower =
            verifiedName.toLowerCase();

          if (
            scholarshipName.includes(
              verifiedLower
            ) ||
            verifiedLower.includes(
              scholarshipName
            )
          ) {
            scholarship.link =
              verifiedData.url;

            break;
          }
        }

        return scholarship;
      });

    // ========================================================
    // LOG RESULTS
    // ========================================================

    console.log(
      `🎓 Scholarship recommendations generated: ${updatedScholarships.length}`
    );

    if (
      updatedScholarships.length > 0
    ) {
      console.log(
        `🏆 Top scholarship: ${
          updatedScholarships[0]?.name ||
          "Unknown"
        }`
      );
    }

    // ========================================================
    // CREATE NOTIFICATION
    // ========================================================

    /*
      IMPORTANT:

      We now WAIT for the notification to be created.

      Previously the code did:

        createScholarshipNotification(...).catch(...)

      which allowed the API to return 200 even if the
      notification failed.

      Now we explicitly await the Firestore write.
    */

    if (uid) {
      try {
        await createScholarshipNotification({
          uid,
          scholarships:
            updatedScholarships,
        });

        console.log(
          "✅ Scholarship notification successfully saved to Firestore."
        );
      } catch (notificationError) {
        /*
          Notification failure should NOT prevent the
          scholarship results from being returned.
        */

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

    return res.status(200).json(
      updatedScholarships
    );
  } catch (error) {
    console.error(
      "================================="
    );

    console.error(
      "❌ SCHOLARSHIP FINDER ERROR"
    );

    console.error(
      "================================="
    );

    console.error(error);

    return res.status(500).json({
      error:
        "Failed to generate scholarships.",

      message:
        error.message,
    });
  }
});

// ============================================================
// EXPORT
// ============================================================

module.exports = router;