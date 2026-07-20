const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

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
    } = req.body;

    // Basic Validation
    if (!major || !percentage) {
      return res.status(400).json({
        error: "Please fill all required fields.",
      });
    }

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

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",

      config: {
        responseMimeType: "application/json",
      },

      contents: prompt,
    });

    let universities;

    try {
      universities = JSON.parse(response.text);
    } catch (err) {
      console.error("❌ Gemini returned invalid JSON");
      console.error(response.text);

      return res.status(500).json({
        error: "Gemini returned invalid JSON.",
      });
    }

    res.json(universities);

  } catch (error) {
    console.error("College Matcher Error:");
    console.error(error);

    res.status(500).json({
      error: "College recommendation failed.",
    });
  }
});

module.exports = router;
