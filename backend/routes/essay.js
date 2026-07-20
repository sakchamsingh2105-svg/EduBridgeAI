const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

router.post("/", async (req, res) => {
  try {
    const { essay } = req.body;

    // Validate essay
    if (!essay || essay.trim().length < 50) {
      return res.status(400).json({
        error: "Please provide a longer essay for review.",
      });
    }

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
- Do not claim to predict admission or impersonate a real admissions committee.
- Preserve the student's authentic voice when suggesting improvements.

Essay:

${essay}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",

      config: {
        responseMimeType: "application/json",
      },

      contents: prompt,
    });

    let review;

    try {
      review = JSON.parse(response.text);
    } catch (parseError) {
      console.error("❌ Failed to parse Gemini JSON");
      console.error(response.text);

      return res.status(500).json({
        error: "AI returned an invalid response.",
      });
    }

    res.json(review);
  } catch (error) {
    console.error("ESSAY REVIEW ERROR:");
    console.error(error);

    res.status(500).json({
      error: "Essay review failed.",
    });
  }
});

module.exports = router;