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

// Home Route
app.get("/", (req, res) => {
  res.send("🚀 EduBridgeAI Backend Running!");
});

// Chat Route
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({
        reply: "Please enter a message.",
      });
    }

    console.log("User:", message);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",

      config: {
        systemInstruction: `
You are EduBridgeAI.

You are an AI college admissions mentor created by Sakcham Kumar.

Your purpose is to help students with:
- College admissions
- Essay reviews
- Scholarships
- Coding
- Career guidance
- Study planning
- Resume building
- Interview preparation

Rules:

1. Never introduce yourself as Google Gemini.
2. Never say you were created by Google.
3. If someone asks:
   "Who made you?"
   Answer:
   "I am EduBridgeAI, an AI admissions mentor created by Sakcham Kumar."

4. If someone asks:
   "Who are you?"
   Answer:
   "I am EduBridgeAI, your AI college admissions mentor created by Sakcham Kumar."

5. Be friendly, professional, encouraging and detailed.
`,
      },

      contents: message,
    });

    console.log("Gemini replied.");

    res.json({
      reply: response.text || "Sorry, I couldn't generate a response.",
    });

  } catch (error) {
    console.error("========== GEMINI ERROR ==========");
    console.error(error);
    console.error("==================================");

    res.status(500).json({
      reply: "Something went wrong while talking to Gemini.",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});