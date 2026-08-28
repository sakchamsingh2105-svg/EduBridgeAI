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
        error:
          "EduBridgeAI received an unexpected response from the scholarship AI. Please try your search again.",
        type: "INVALID_AI_RESPONSE",
      });
    }

    if (!Array.isArray(scholarships)) {
      return res.status(500).json({
        error:
          "EduBridgeAI could not process the scholarship recommendations correctly. Please try again.",
        type: "INVALID_AI_FORMAT",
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

    // ==========================================================
    // GEMINI QUOTA / RATE LIMIT ERROR
    // ==========================================================

    if (
      error?.status === 429 ||
      error?.code === 429 ||
      error?.response?.status === 429 ||
      error?.message?.includes("RESOURCE_EXHAUSTED") ||
      error?.message?.includes("quota")
    ) {
      return res.status(429).json({
        error:
          "Scholarship Finder is temporarily unavailable because today's AI search limit has been reached. Your EduBridgeAI account is working normally, and no changes are needed on your side. Please try again after the Gemini quota resets.",

        type: "AI_QUOTA_EXCEEDED",

        message:
          "EduBridgeAI has reached the current Gemini AI request limit. Please wait and try your scholarship search again later.",
      });
    }

    // ==========================================================
    // GEMINI / AI SERVICE ERROR
    // ==========================================================

    if (
      error?.message?.includes("GoogleGenAI") ||
      error?.message?.includes("generateContent") ||
      error?.message?.includes("Gemini")
    ) {
      return res.status(503).json({
        error:
          "EduBridgeAI's scholarship intelligence service is temporarily unavailable. Your profile and scholarship data are safe. Please try again in a little while.",

        type: "AI_SERVICE_UNAVAILABLE",

        message:
          "The AI service could not complete the scholarship search.",
      });
    }

    // ==========================================================
    // GENERAL ERROR
    // ==========================================================

    return res.status(500).json({
      error:
        "We couldn't complete your scholarship search right now. Your profile is safe. Please try again in a moment.",

      type: "SCHOLARSHIP_SEARCH_ERROR",

      message:
        error?.message || "Unknown scholarship finder error.",
    });
  }
});

module.exports = router;