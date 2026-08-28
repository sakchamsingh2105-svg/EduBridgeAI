const express = require("express");
const router = express.Router();

const generateWithRetry = require("../utils/gemini");

// --------------------------------------------------
// HELPER: EXTRACT TEXT FROM GEMINI RESPONSE
// --------------------------------------------------

async function extractGeminiText(response) {
  // Case 1: Gemini utility already returned a string
  if (typeof response === "string") {
    return response;
  }

  if (!response) {
    return null;
  }

  // Case 2: response.text is already a string
  if (typeof response.text === "string") {
    return response.text;
  }

  // Case 3: response.text is a function
  if (typeof response.text === "function") {
    try {
      const text = await response.text();

      if (typeof text === "string") {
        return text;
      }
    } catch (error) {
      console.error(
        "❌ Error reading Gemini response.text():",
        error
      );
    }
  }

  // Case 4: Gemini response contains candidates
  const candidateText =
    response?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("");

  if (candidateText) {
    return candidateText;
  }

  return null;
}

// --------------------------------------------------
// HELPER: CLEAN GEMINI JSON
// --------------------------------------------------

function cleanJsonText(text) {
  if (!text || typeof text !== "string") {
    return null;
  }

  let cleaned = text.trim();

  // Remove markdown code fences if Gemini adds them
  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // Find the first JSON object
  const firstBrace = cleaned.indexOf("{");

  // Find the last JSON object
  const lastBrace = cleaned.lastIndexOf("}");

  if (
    firstBrace !== -1 &&
    lastBrace !== -1 &&
    lastBrace > firstBrace
  ) {
    cleaned = cleaned.slice(
      firstBrace,
      lastBrace + 1
    );
  }

  return cleaned.trim();
}

// --------------------------------------------------
// POST /action-plan
// --------------------------------------------------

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

    // ------------------------------------------------
    // VALIDATION
    // ------------------------------------------------

    if (
      !currentClass ||
      !major ||
      !dreamUniversity ||
      !percentage
    ) {
      console.error(
        "❌ Missing required Action Plan fields"
      );

      return res.status(400).json({
        error:
          "Please fill all required fields.",
      });
    }

    // ------------------------------------------------
    // AI PROMPT
    // ------------------------------------------------

    const prompt = `
You are an expert college admissions counselor specializing in highly selective US universities, including Harvard, MIT, Stanford, Princeton, Yale, and other top universities.

Create a personalized college admission action plan for this student.

==================================================
STUDENT PROFILE
==================================================

Current Class:
${currentClass}

Intended Major:
${major}

Dream University:
${dreamUniversity}

Percentage / GPA:
${percentage}

SAT Score:
${sat || "Not provided"}

Extracurricular Activities:
${extracurriculars || "Not provided"}

==================================================
YOUR TASK
==================================================

Analyze the student's current profile.

Identify realistic strengths.

Identify the most important weaknesses or gaps.

Create a practical admission roadmap that the student can follow.

The roadmap must contain exactly 5 roadmap steps.

The five roadmap steps should be useful and actionable.

Consider areas such as:

• Academics
• Standardized testing
• Extracurricular activities
• Leadership
• Projects
• Competitions
• Research
• Essays
• Recommendations
• College applications
• Scholarships and financial aid
• Application strategy

Do not blindly praise the student.

Be honest about weaknesses while remaining constructive.

The recommendations should be appropriate for the student's current class and intended major.

==================================================
OUTPUT FORMAT
==================================================

Return ONLY valid JSON.

Do NOT use Markdown.

Do NOT use code blocks.

Do NOT write anything before or after the JSON.

Return EXACTLY this structure:

{
  "strengths": [
    "",
    "",
    ""
  ],
  "improvements": [
    "",
    "",
    ""
  ],
  "roadmap": [
    {
      "title": "",
      "description": ""
    },
    {
      "title": "",
      "description": ""
    },
    {
      "title": "",
      "description": ""
    },
    {
      "title": "",
      "description": ""
    },
    {
      "title": "",
      "description": ""
    }
  ],
  "finalAdvice": ""
}

IMPORTANT:

• strengths must contain exactly 3 items.
• improvements must contain exactly 3 items.
• roadmap must contain exactly 5 items.
• Each roadmap item must have a title and description.
• finalAdvice must be a useful personalized conclusion.
• Return valid JSON only.
`;

    // ------------------------------------------------
    // GENERATE RESPONSE
    // ------------------------------------------------

    console.log(
      "🤖 Sending Action Plan request to Gemini..."
    );

    const response =
      await generateWithRetry(prompt);

    console.log(
      "✅ Gemini Response Received"
    );

    console.log(
      "GEMINI RESPONSE TYPE:",
      typeof response
    );

    console.log(
      "GEMINI RESPONSE:",
      response
    );

    // ------------------------------------------------
    // EXTRACT TEXT
    // ------------------------------------------------

    const rawText =
      await extractGeminiText(response);

    console.log(
      "EXTRACTED GEMINI TEXT:"
    );

    console.log(rawText);

    if (!rawText) {
      console.error(
        "❌ Gemini returned no readable text."
      );

      return res.status(500).json({
        error:
          "Gemini returned an empty response.",
      });
    }

    // ------------------------------------------------
    // CLEAN JSON
    // ------------------------------------------------

    const cleanedText =
      cleanJsonText(rawText);

    console.log(
      "CLEANED JSON:"
    );

    console.log(cleanedText);

    if (!cleanedText) {
      console.error(
        "❌ Could not extract JSON from Gemini response."
      );

      return res.status(500).json({
        error:
          "AI returned an invalid response.",
      });
    }

    // ------------------------------------------------
    // PARSE JSON
    // ------------------------------------------------

    let result;

    try {
      result = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error(
        "❌ JSON PARSE ERROR:"
      );

      console.error(parseError);

      console.error(
        "Gemini text that failed to parse:"
      );

      console.error(cleanedText);

      return res.status(500).json({
        error:
          "AI returned invalid JSON.",
      });
    }

    // ------------------------------------------------
    // VALIDATE RESULT
    // ------------------------------------------------

    if (
      !result ||
      !Array.isArray(result.strengths) ||
      !Array.isArray(result.improvements) ||
      !Array.isArray(result.roadmap) ||
      !result.finalAdvice
    ) {
      console.error(
        "❌ Gemini returned unexpected JSON structure:"
      );

      console.dir(result, {
        depth: 10,
      });

      return res.status(500).json({
        error:
          "AI returned an incomplete action plan.",
      });
    }

    // ------------------------------------------------
    // ENSURE EXACTLY 5 ROADMAP CARDS
    // ------------------------------------------------

    result.roadmap =
      result.roadmap.slice(0, 5);

    // ------------------------------------------------
    // SEND RESULT TO FRONTEND
    // ------------------------------------------------

    console.log(
      "✅ Action Plan Generated Successfully"
    );

    console.log(
      JSON.stringify(result, null, 2)
    );

    return res.json(result);

  } catch (error) {
    console.error(
      "❌ ACTION PLAN ERROR"
    );

    console.error(
      "Error message:",
      error?.message
    );

    console.error(
      "Full error:",
      error
    );

    return res.status(500).json({
      error:
        "Action plan generation failed.",
    });
  }
});

module.exports = router;