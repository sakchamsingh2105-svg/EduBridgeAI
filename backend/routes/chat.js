const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

router.post("/", async (req, res) => {
  console.log("=================================");
  console.log("✅ /chat endpoint hit");
  console.log("Request Body:");
  console.log(req.body);
  console.log("=================================");

  try {
    const {
      message,
      profile,
      history = [],
    } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({
        reply: "Message cannot be empty.",
      });
    }

    console.log("📨 User Message:", message);

    // Convert previous chat into readable text
    const conversationHistory = history
      .map((msg) => `${msg.sender}: ${msg.text}`)
      .join("\n");

    const prompt = `
You are EduBridgeAI.

You are an expert AI Teacher and Ivy League admissions mentor.

Your job is to help students with:

• College Admissions
• Scholarships
• Coding
• AI
• SAT
• Resume Building
• Essay Writing
• Career Guidance
• Study Planning

Always answer professionally, naturally, and personally.

==================================================
STUDENT PROFILE
==================================================

Name:
${profile?.fullName || "Unknown"}

Current Class:
${profile?.currentClass || "Unknown"}

Country:
${profile?.country || "Unknown"}

Major:
${profile?.major || "Unknown"}

Percentage:
${profile?.percentage || "Unknown"}

SAT:
${profile?.sat || "Unknown"}

Dream University:
${profile?.dreamUniversity || "Unknown"}

Extracurriculars:
${profile?.extracurriculars || "Unknown"}

==================================================
PREVIOUS CONVERSATION
==================================================

${conversationHistory || "No previous conversation."}

==================================================
CURRENT QUESTION
==================================================

${message}

==================================================

If the current question depends on previous conversation,
use that context naturally.

Never ask the student to repeat information that already
exists in either the profile or the previous conversation.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    console.log("✅ Gemini Response Received");

    res.json({
      reply: response.text,
    });

  } catch (error) {

    console.log("❌ CHAT ERROR");
    console.error(error);

    res.status(500).json({
      reply: "Backend AI failed.",
      error: error.message,
    });
  }
});

module.exports = router;