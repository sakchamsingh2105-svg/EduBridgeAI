const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

router.post("/", async (req, res) => {
  try {
    const {
      university,
      question,
      answer,
    } = req.body;

    const prompt = `
You are a senior Ivy League admissions interviewer.

University:
${university}

Interview Question:
${question}

Student Answer:
${answer}

Evaluate the answer.

Return ONLY valid JSON.

{
  "overallScore": 9.2,
  "confidence": 9,
  "clarity": 8,
  "authenticity": 10,
  "leadership": 8,
  "communication": 9,
  "strengths":[
    "",
    "",
    ""
  ],
  "weaknesses":[
    "",
    "",
    ""
  ],
  "improvedAnswer":"",
  "feedback":"",
  "nextQuestion":""
}

Rules:

- Scores out of 10.
- Be realistic.
- Give constructive feedback.
- Improved answer should sound natural.
- Next question should be suitable for ${university}.
- Return ONLY JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    const result = JSON.parse(response.text);

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Interview evaluation failed.",
    });

  }
});

module.exports = router;