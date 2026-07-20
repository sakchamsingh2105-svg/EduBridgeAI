const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

router.post("/", async (req, res) => {
  try {
    const { university1, university2, profile } = req.body;

    if (!university1 || !university2) {
      return res.status(400).json({
        error: "Please select two universities.",
      });
    }

    const prompt = `
You are an experienced US college admissions counselor.

Compare these two universities for an undergraduate applicant.

University 1:
${university1}

University 2:
${university2}

Student Profile:
${JSON.stringify(profile || {}, null, 2)}

Return ONLY valid JSON.

{
  "comparison": {
    "acceptanceRate": {
      "${university1}": "",
      "${university2}": ""
    },
    "satRange": {
      "${university1}": "",
      "${university2}": ""
    },
    "tuition": {
      "${university1}": "",
      "${university2}": ""
    },
    "computerScience": {
      "${university1}": "",
      "${university2}": ""
    },
    "research": {
      "${university1}": "",
      "${university2}": ""
    },
    "entrepreneurship": {
      "${university1}": "",
      "${university2}": ""
    },
    "campusCulture": {
      "${university1}": "",
      "${university2}": ""
    }
  },

  "pros": {
    "${university1}": [
      "",
      "",
      ""
    ],
    "${university2}": [
      "",
      "",
      ""
    ]
  },

  "cons": {
    "${university1}": [
      "",
      "",
      ""
    ],
    "${university2}": [
      "",
      "",
      ""
    ]
  },

  "bestFor": {
    "${university1}": "",
    "${university2}": ""
  },

  "fitScore": {
    "${university1}": 0,
    "${university2}": 0
  },

  "winner": "",

  "recommendation": ""
}

Rules:

- Use realistic publicly known admissions information.
- Fit scores must be between 0 and 100.
- Recommendation should be personalized to the student's profile.
- Do not invent impossible facts.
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
      error: "University comparison failed.",
    });
  }
});

module.exports = router;