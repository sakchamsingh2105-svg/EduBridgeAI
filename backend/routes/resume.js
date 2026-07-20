const express = require("express");
const router = express.Router();

const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const upload = multer({
  dest: "uploads/",
});

router.post("/", upload.single("resume"), async (req, res) => {
  let uploadedFilePath = null;

  try {
    console.log("📄 Resume Upload Received");

    if (!req.file) {
      return res.status(400).json({
        error: "No resume uploaded.",
      });
    }

    uploadedFilePath = req.file.path;

    const buffer = fs.readFileSync(uploadedFilePath);
    const pdf = await pdfParse(buffer);

    if (!pdf.text || pdf.text.trim().length < 50) {
      return res.status(400).json({
        error:
          "The uploaded PDF contains very little readable text. Please upload a proper text-based resume.",
      });
    }

    const prompt = `
You are a senior technical recruiter, ATS expert, and hiring manager.

Analyze the following resume exactly like a professional ATS system.

----------------------------------------------------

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

----------------------------------------------------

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

----------------------------------------------------

Return ONLY valid JSON.

No markdown.

No code fences.

No explanation.

Return EXACTLY this structure:

{
  "atsScore": 88,
  "resumeScore": 8.7,
  "keywordMatch":"84%",
  "summary":"",

  "strengths":[
    ""
  ],

  "weaknesses":[
    ""
  ],

  "technicalSkills":[
    ""
  ],

  "softSkills":[
    ""
  ],

  "missingSkills":[
    ""
  ],

  "missingKeywords":[
    ""
  ],

  "projectReview":"",

  "educationReview":"",

  "experienceReview":"",

  "leadershipReview":"",

  "formattingReview":"",

  "grammarReview":"",

  "suggestions":[
    ""
  ],

  "verdict":""
}

----------------------------------------------------

RESUME:

${pdf.text}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    const review = JSON.parse(response.text);

    review.atsScore = Math.max(
      0,
      Math.min(100, Math.round(Number(review.atsScore) || 0))
    );

    review.resumeScore = Math.max(
      0,
      Math.min(10, Number(review.resumeScore) || 0)
    );

    review.keywordMatch =
      review.keywordMatch || "0%";

    review.missingKeywords =
      review.missingKeywords || [];

    review.technicalSkills =
      review.technicalSkills || [];

    review.softSkills =
      review.softSkills || [];

    review.missingSkills =
      review.missingSkills || [];

    review.strengths =
      review.strengths || [];

    review.weaknesses =
      review.weaknesses || [];

    review.suggestions =
      review.suggestions || [];

    console.log("✅ ATS Score:", review.atsScore);
    console.log("✅ Resume Score:", review.resumeScore);

    return res.json(review);

  } catch (error) {
    console.error("Resume Analysis Error:");
    console.error(error);

    return res.status(500).json({
      error: "Resume analysis failed.",
    });

  } finally {
    if (
      uploadedFilePath &&
      fs.existsSync(uploadedFilePath)
    ) {
      fs.unlinkSync(uploadedFilePath);
    }
  }
});

module.exports = router;