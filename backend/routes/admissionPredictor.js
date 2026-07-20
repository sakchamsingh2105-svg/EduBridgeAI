const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

router.post("/", async (req, res) => {
  try {
    const {
      profile,
      essays = [],
      resumes = [],
      applications = [],
    } = req.body;

    const prompt = `
You are an Ivy League admissions consultant.

Analyze the student's application realistically.

Be conservative.

MIT, Harvard, Princeton and Stanford should remain extremely competitive.

Use ONLY the information provided.

Do NOT invent achievements.

Do NOT assume research, internships, awards, leadership or publications unless explicitly mentioned.

Evaluate based on:

- Academic performance
- SAT score
- Intended major
- Essays
- Resume quality
- Extracurriculars
- Application history
- Financial background

Return probabilities between 0 and 100.

Roadmap should contain EXACTLY 12 monthly action items.

Return ONLY valid JSON.

Do NOT include markdown.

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

Student Profile
${JSON.stringify(profile, null, 2)}

Essay Reviews
${JSON.stringify(essays, null, 2)}

Resume Reviews
${JSON.stringify(resumes, null, 2)}

Applications
${JSON.stringify(applications, null, 2)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    let aiText = response.text;

    aiText = aiText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    try {
      const parsed = JSON.parse(aiText);

      res.json(parsed);

    } catch (error) {

      console.error("❌ Gemini returned invalid JSON:");
      console.error(aiText);

      res.status(500).json({
        error: "Unable to generate admission prediction.",
        details: error.message,
      });

    }

  } catch (error) {

    console.error("Admission Predictor Error:");
    console.error(error);

    res.status(500).json({
      error: error.message,
    });

  }
});

module.exports = router;