const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(cors());
app.use(express.json());

console.log("Creating Gemini client...");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

console.log("Gemini client created.");

app.get("/", (req, res) => {
  res.send("🚀 EduBridgeAI Backend Running!");
});

/* ==========================================
   CHAT ROUTE
========================================== */

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    console.log("User:", message);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
You are EduBridgeAI, an AI mentor created by Sakcham Kumar.

Your responsibilities:

- College Admissions
- University Selection
- Scholarship Guidance
- Essay Reviews
- Career Guidance
- Study Planning
- Coding Help
- Interview Preparation

Always answer professionally, politely and encourage students.

User:
${message}
`,
    });

    res.json({
      reply: response.text,
    });

  } catch (error) {
    console.error("CHAT ERROR");
    console.error(error);

    res.status(500).json({
      reply: "Something went wrong.",
    });
  }
});

/* ==========================================
   ESSAY REVIEW ROUTE
========================================== */
console.log("✅ Review essay route registered");
app.post("/review-essay", async (req, res) => {
  try {
    const { essay } = req.body;

    console.log("Essay Review Request Received");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
You are an admissions officer from Harvard, Stanford, MIT, Princeton, Cornell and Georgia Tech.

Review the following Common App Essay.

Give the response exactly in this format.

Overall Score: /10

Strengths:
- ...

Weaknesses:
- ...

Grammar:
- ...

Storytelling:
- ...

Admissions Impact:
- ...

Suggestions:
- ...

Essay:

${essay}
`,
    });

    res.json({
      review: response.text,
    });

  } catch (error) {

    console.error("ESSAY REVIEW ERROR");
    console.error(error);

    res.status(500).json({
      review: "Something went wrong while reviewing the essay.",
    });

  }
});

/* ==========================================
   SERVER
========================================== */

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});