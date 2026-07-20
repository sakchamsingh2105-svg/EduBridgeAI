const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");
const verifiedScholarships = require("../data/scholarships");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

router.post("/", async (req, res) => {
  try {
    const {
      country,
      major,
      percentage,
      sat,
      income,
      financialAid,
    } = req.body;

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
    "name":"",
    "organization":"",
    "amount":"",
    "deadline":"",
    "eligibility":"",
    "match":"92%",
    "priority":"High",
    "difficulty":"Competitive",
    "documents":[
      "",
      "",
      ""
    ],
    "reason":"",
    "tips":"",
    "link":""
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
- Only include an official scholarship URL if you are completely sure.
- If unsure, leave "link" as an empty string.
- Return ONLY JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    let scholarships;

    try {
      scholarships = JSON.parse(response.text);
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);

      return res.status(500).json({
        error: "AI returned invalid JSON.",
      });
    }

    if (!Array.isArray(scholarships)) {
      return res.status(500).json({
        error: "Unexpected AI response format.",
      });
    }

    // Replace AI links with verified links
    const updatedScholarships = scholarships.map((scholarship) => {
      const scholarshipName = (scholarship.name || "").toLowerCase();

      let matched = false;

      for (const [verifiedName, verifiedData] of Object.entries(
        verifiedScholarships
      )) {
        const verifiedLower = verifiedName.toLowerCase();

        if (
          scholarshipName === verifiedLower ||
          scholarshipName.includes(verifiedLower) ||
          verifiedLower.includes(scholarshipName)
        ) {
          scholarship.link = verifiedData.url;
          matched = true;
          break;
        }
      }

      // Fallback: use Gemini's URL only if it looks valid
      if (
        !matched &&
        scholarship.link &&
        scholarship.link.startsWith("https://")
      ) {
        // Keep AI-provided official link
      }

      // Final fallback so Apply Now never breaks
      if (!scholarship.link) {
        scholarship.link = "https://www.scholarships.com/";
      }

      return scholarship;
    });

    res.json(updatedScholarships);

  } catch (error) {
    console.error("Scholarship Finder Error:", error);

    res.status(500).json({
      error: "Failed to generate scholarships.",
      message: error.message,
    });
  }
});

module.exports = router;