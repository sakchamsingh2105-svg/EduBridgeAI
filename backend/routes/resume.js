const express = require("express");
const router = express.Router();

const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");

const generateContent = require("../utils/gemini");

// ============================================================
// FIREBASE ADMIN
// ============================================================

const {
  getFirestore,
  FieldValue,
} = require("firebase-admin/firestore");

// Firebase Admin is initialized in server.js
const firestore = getFirestore();

// ============================================================
// MULTER
// ============================================================

const upload = multer({
  dest: "uploads/",
});

// ============================================================
// GEMINI RETRY HELPER
// ============================================================

async function generateResumeReview(prompt) {
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(
        `🤖 Gemini Request (Attempt ${attempt}/3)...`
      );

      const response = await generateContent(prompt, {
        responseMimeType: "application/json",
      });

      return response;
    } catch (err) {
      lastError = err;

      console.error(
        "Gemini Error:",
        err.status || err.message
      );

      if (err.status !== 503) {
        throw err;
      }

      console.log(
        `⏳ Gemini busy. Waiting ${attempt * 3} seconds...`
      );

      await new Promise((resolve) =>
        setTimeout(resolve, attempt * 3000)
      );
    }
  }

  throw lastError;
}

// ============================================================
// CREATE RESUME NOTIFICATION
// ============================================================

async function createResumeNotification({
  uid,
  atsScore,
  resumeScore,
}) {
  if (!uid) {
    console.warn(
      "⚠️ No user ID supplied. Resume notification was not created."
    );

    return;
  }

  try {
    const notificationRef = firestore
      .collection("users")
      .doc(uid)
      .collection("notifications")
      .doc();

    await notificationRef.set({
      title: "Resume Analysis Complete",

      description:
        `Your resume has been analyzed successfully. ` +
        `Your ATS score is ${atsScore}/100 and your overall resume score is ${resumeScore}/10. ` +
        `Review the detailed feedback to improve your application.`,

      category: "Resume",

      icon: "📄",

      color: "bg-emerald-500",

      priority:
        atsScore >= 85
          ? "success"
          : atsScore >= 70
          ? "info"
          : "warning",

      link: "/resume",

      read: false,

      createdAt:
        FieldValue.serverTimestamp(),
    });

    console.log(
      `🔔 Resume notification created for user ${uid}`
    );
  } catch (error) {
    console.error(
      "❌ Failed to create resume notification:"
    );

    console.error(error);
  }
}

// ============================================================
// RESUME ANALYSIS ROUTE
// ============================================================

router.post(
  "/",
  upload.single("resume"),
  async (req, res) => {
    let uploadedFilePath = null;

    try {
      console.log("📄 Resume Upload Received");

      // --------------------------------------------------------
      // USER ID
      // --------------------------------------------------------

      const uid = req.body.uid;

      if (!uid) {
        console.warn(
          "⚠️ Resume upload received without user ID."
        );

        return res.status(401).json({
          success: false,
          error:
            "User ID is required to analyze a resume.",
        });
      }

      console.log(
        `👤 Resume uploaded by user: ${uid}`
      );

      // --------------------------------------------------------
      // FILE CHECK
      // --------------------------------------------------------

      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "No resume uploaded.",
        });
      }

      uploadedFilePath = req.file.path;

      console.log(
        `📁 Temporary file: ${uploadedFilePath}`
      );

      // --------------------------------------------------------
      // READ PDF
      // --------------------------------------------------------

      const buffer =
        fs.readFileSync(uploadedFilePath);

      const pdf =
        await pdfParse(buffer);

      if (
        !pdf.text ||
        pdf.text.trim().length < 50
      ) {
        return res.status(400).json({
          success: false,
          error:
            "The uploaded PDF contains very little readable text. Please upload a proper text-based resume.",
        });
      }

      console.log(
        `📄 Extracted ${pdf.text.length} characters from resume`
      );

      // --------------------------------------------------------
      // GEMINI PROMPT
      // --------------------------------------------------------

      const prompt = `
You are a senior technical recruiter, ATS expert, and hiring manager.

Analyze the following resume exactly like a professional ATS system.

---

ATS SCORING RULES

- ATS Score must be an INTEGER between 0 and 100.
- Resume Score must be a NUMBER between 0 and 10.

Calculate ATS Score based on:

- keyword optimization
- ATS readability
- formatting
- measurable achievements
- technical skills
- project quality
- education
- work experience
- grammar
- leadership
- impact
- overall professionalism

Scoring Guide:

Excellent Resume:
85-95

Good Resume:
75-84

Average Resume:
60-74

Weak Resume:
Below 60

Never randomly assign scores.

---

Evaluate:

- ATS readability
- keyword optimization
- formatting
- resume structure
- education
- experience
- projects
- technical skills
- soft skills
- leadership
- grammar
- measurable achievements
- overall professional quality

---

Return ONLY valid JSON.

No markdown.
No code fences.
No explanation.

Return EXACTLY this structure:

{
  "atsScore": 88,
  "resumeScore": 8.7,
  "keywordMatch": "84%",
  "summary": "",

  "strengths": [""],

  "weaknesses": [""],

  "technicalSkills": [""],

  "softSkills": [""],

  "missingSkills": [""],

  "missingKeywords": [""],

  "projectReview": "",

  "educationReview": "",

  "experienceReview": "",

  "leadershipReview": "",

  "formattingReview": "",

  "grammarReview": "",

  "suggestions": [""],

  "verdict": ""
}

---

RESUME:

${pdf.text}
`;

      // --------------------------------------------------------
      // GEMINI
      // --------------------------------------------------------

      const response =
        await generateResumeReview(prompt);

      // --------------------------------------------------------
      // PARSE RESPONSE
      // --------------------------------------------------------

      let review;

      try {
        const text =
          typeof response === "string"
            ? response
            : response.text || response;

        review =
          typeof text === "string"
            ? JSON.parse(text)
            : text;
      } catch (jsonError) {
        console.error(
          "❌ JSON Parse Error:",
          jsonError
        );

        return res.status(500).json({
          success: false,
          error:
            "AI returned an invalid response. Please try again.",
        });
      }

      // --------------------------------------------------------
      // NORMALIZE SCORES
      // --------------------------------------------------------

      review.atsScore = Math.max(
        0,
        Math.min(
          100,
          Math.round(
            Number(review.atsScore) || 0
          )
        )
      );

      review.resumeScore = Math.max(
        0,
        Math.min(
          10,
          Number(review.resumeScore) || 0
        )
      );

      // --------------------------------------------------------
      // NORMALIZE FIELDS
      // --------------------------------------------------------

      review.keywordMatch =
        review.keywordMatch || "0%";

      review.summary =
        review.summary || "";

      review.strengths =
        review.strengths || [];

      review.weaknesses =
        review.weaknesses || [];

      review.technicalSkills =
        review.technicalSkills || [];

      review.softSkills =
        review.softSkills || [];

      review.missingSkills =
        review.missingSkills || [];

      review.missingKeywords =
        review.missingKeywords || [];

      review.projectReview =
        review.projectReview || "";

      review.educationReview =
        review.educationReview || "";

      review.experienceReview =
        review.experienceReview || "";

      review.leadershipReview =
        review.leadershipReview || "";

      review.formattingReview =
        review.formattingReview || "";

      review.grammarReview =
        review.grammarReview || "";

      review.suggestions =
        review.suggestions || [];

      review.verdict =
        review.verdict || "";

      // --------------------------------------------------------
      // LOG SCORES
      // --------------------------------------------------------

      console.log(
        "===================================="
      );

      console.log(
        "✅ Resume Analysis Completed"
      );

      console.log(
        `✅ ATS Score: ${review.atsScore}/100`
      );

      console.log(
        `✅ Resume Score: ${review.resumeScore}/10`
      );

      console.log(
        "===================================="
      );

      // --------------------------------------------------------
      // CREATE FIRESTORE NOTIFICATION
      // --------------------------------------------------------

      await createResumeNotification({
        uid,
        atsScore: review.atsScore,
        resumeScore: review.resumeScore,
      });

      // --------------------------------------------------------
      // RETURN REVIEW
      // --------------------------------------------------------

      return res.json({
        success: true,
        ...review,
      });

    } catch (error) {
      console.error(
        "===================================="
      );

      console.error(
        "❌ Resume Analysis Error"
      );

      console.error(
        "===================================="
      );

      console.error(error);

      if (error.status === 503) {
        return res.status(503).json({
          success: false,
          error:
            "The AI service is currently busy. Please try again in one minute.",
        });
      }

      return res.status(500).json({
        success: false,
        error:
          error.message ||
          "Resume analysis failed.",
      });

    } finally {
      // --------------------------------------------------------
      // DELETE TEMPORARY PDF
      // --------------------------------------------------------

      if (
        uploadedFilePath &&
        fs.existsSync(uploadedFilePath)
      ) {
        try {
          fs.unlinkSync(
            uploadedFilePath
          );

          console.log(
            "🗑️ Temporary resume file deleted."
          );
        } catch (deleteError) {
          console.error(
            "⚠️ Failed to delete temporary resume:",
            deleteError.message
          );
        }
      }
    }
  }
);

// ============================================================
// EXPORT
// ============================================================

module.exports = router;