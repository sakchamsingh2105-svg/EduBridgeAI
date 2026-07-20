const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

router.post("/", async (req, res) => {
  try {
    const {
      major,
      gpa,
      sat,
      englishTest,
      country,
      budget,
      preference,
    } = req.body;

    const prompt = `
You are an expert US university admissions counselor.

Based on the student's profile, recommend the BEST universities.

Student Profile:

Major: ${major}
GPA: ${gpa}
SAT: ${sat}
English Test: ${englishTest}
Preferred Country: ${country}
Annual Budget: ${budget}
Preference: ${preference}

Return ONLY valid JSON.

{
  "universities":[
    {
      "name":"",
      "country":"",
      "match":0,
      "tuition":"",
      "acceptanceRate":"",
      "difficulty":"",
      "scholarships":"",
      "reason":""
    }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    res.json(JSON.parse(response.text));

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "University recommendation failed.",
    });
  }
});

module.exports = router;