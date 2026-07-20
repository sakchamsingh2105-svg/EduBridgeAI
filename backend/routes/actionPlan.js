const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// POST http://localhost:5000/action-plan
router.post("/", async (req, res) => {
  try {
    console.log("=================================");
    console.log("✅ /action-plan endpoint hit");
    console.log("Request Body:");
    console.log(req.body);
    console.log("=================================");

    const {
      currentClass,
      major,
      dreamUniversity,
      percentage,
      sat,
      extracurriculars,
    } = req.body;

    if (
      !currentClass ||
      !major ||
      !dreamUniversity ||
      !percentage
    ) {
      return res.status(400).json({
        error: "Please fill all required fields.",
      });
    }

    const prompt = `
You are an expert Ivy League admissions counselor.

Create a personalized admission roadmap.

Student Profile

Current Class: ${currentClass}

Major: ${major}

Dream University: ${dreamUniversity}

Percentage/GPA: ${percentage}

SAT Score: ${sat}

Extracurricular Activities:
${extracurriculars}

Return ONLY valid JSON.

Do NOT use markdown.

Do NOT use code blocks.

Return EXACTLY this JSON:

{
  "strengths":[
    "",
    "",
    ""
  ],
  "improvements":[
    "",
    "",
    ""
  ],
  "roadmap":[
    {
      "title":"",
      "description":""
    },
    {
      "title":"",
      "description":""
    },
    {
      "title":"",
      "description":""
    },
    {
      "title":"",
      "description":""
    },
    {
      "title":"",
      "description":""
    }
  ],
  "finalAdvice":""
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    console.log("✅ Gemini Response Received");

    console.log(response.text);

    const result = JSON.parse(response.text);

    res.json(result);

  } catch (error) {

    console.error("❌ ACTION PLAN ERROR");

    console.error(error);

    res.status(500).json({
      error: "Action plan generation failed.",
    });

  }
});

module.exports = router;