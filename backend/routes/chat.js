const express = require("express");
const router = express.Router();

const generateContent = require("../utils/gemini");

const {
  getFirestore,
} = require("firebase-admin/firestore");

// ============================================================
// FIRESTORE
// ============================================================

const firestore = getFirestore();

// ============================================================
// GET AI SETTINGS
// ============================================================

async function getUserAISettings(uid) {
  // ----------------------------------------------------------
  // No UID
  // ----------------------------------------------------------

  if (!uid) {
    console.log(
      "⚠️ No user UID provided. Using default AI settings."
    );

    return {
      model: "Gemini 2.5 Flash",
      responseLength: "Balanced",
      creativity: "Medium",
      autoSave: true,
    };
  }

  try {
    const userRef = firestore
      .collection("users")
      .doc(uid);

    const snapshot =
      await userRef.get();

    if (!snapshot.exists) {
      console.log(
        `ℹ️ No user document found for ${uid}. Using default AI settings.`
      );

      return {
        model: "Gemini 2.5 Flash",
        responseLength: "Balanced",
        creativity: "Medium",
        autoSave: true,
      };
    }

    const data =
      snapshot.data();

    const savedSettings =
      data?.settings?.ai || {};

    const settings = {
      model:
        savedSettings.model ||
        "Gemini 2.5 Flash",

      responseLength:
        savedSettings.responseLength ||
        "Balanced",

      creativity:
        savedSettings.creativity ||
        "Medium",

      autoSave:
        typeof savedSettings.autoSave === "boolean"
          ? savedSettings.autoSave
          : true,
    };

    console.log(
      "🤖 User AI Settings:",
      settings
    );

    return settings;

  } catch (error) {

    console.error(
      "❌ Failed to load AI settings:",
      error
    );

    // Never break Chat because settings
    // could not be loaded.

    return {
      model: "Gemini 2.5 Flash",
      responseLength: "Balanced",
      creativity: "Medium",
      autoSave: true,
    };
  }
}

// ============================================================
// RESPONSE LENGTH INSTRUCTION
// ============================================================

function getResponseLengthInstruction(
  responseLength
) {

  switch (responseLength) {

    case "Short":
      return `
Keep your response concise and focused.

Prefer:
• Short paragraphs
• Clear bullet points
• Only the most important recommendations

Avoid unnecessary explanations or repetition.
`;

    case "Detailed":
      return `
Provide a detailed and comprehensive response.

Explain important concepts clearly.

Use:
• Headings
• Numbered steps
• Examples when useful
• Detailed reasoning
• Practical recommendations

Do not be unnecessarily repetitive.
`;

    case "Balanced":
    default:
      return `
Provide a balanced response.

Give enough explanation to be genuinely useful while
avoiding unnecessary length.

Use headings, bullets and numbered steps when helpful.
`;
  }
}

// ============================================================
// CREATIVITY INSTRUCTION
// ============================================================

function getCreativityInstruction(
  creativity
) {

  switch (creativity) {

    case "Low":
      return `
Use a low creativity level.

Prioritize:
• Accuracy
• Directness
• Practical advice
• Conservative recommendations

Avoid unnecessary speculation or unusual ideas.
`;

    case "High":
      return `
Use a high creativity level.

When appropriate, provide:
• Creative strategies
• Original project ideas
• Interesting extracurricular opportunities
• Innovative approaches to admissions
• Multiple possible solutions

However, remain factually responsible and realistic.
`;

    case "Medium":
    default:
      return `
Use a medium creativity level.

Balance:
• Accuracy
• Practicality
• Original ideas
• Clear reasoning

Provide creative suggestions when they genuinely help.
`;
  }
}

// ============================================================
// CHAT ROUTE
// ============================================================

router.post("/", async (req, res) => {

  console.log("=================================");
  console.log("✅ /chat endpoint hit");
  console.log("=================================");

  try {

    const {
      message,
      profile,
      history = [],
      uid,
    } = req.body;

    // ========================================================
    // VALIDATE MESSAGE
    // ========================================================

    if (
      !message ||
      message.trim() === ""
    ) {

      return res.status(400).json({
        success: false,
        reply: "Message cannot be empty.",
      });

    }

    console.log(
      "📨 User Message:",
      message
    );

    // ========================================================
    // USER UID
    // ========================================================

    const userId =
      uid ||
      profile?.uid ||
      null;

    console.log(
      "👤 User UID:",
      userId || "Not provided"
    );

    // ========================================================
    // LOAD AI SETTINGS
    // ========================================================

    const aiSettings =
      await getUserAISettings(
        userId
      );

    console.log(
      "🤖 AI Model:",
      aiSettings.model
    );

    console.log(
      "📏 Response Length:",
      aiSettings.responseLength
    );

    console.log(
      "🎨 Creativity:",
      aiSettings.creativity
    );

    console.log(
      "💾 Auto-save:",
      aiSettings.autoSave
    );

    // ========================================================
    // CONVERSATION HISTORY
    // ========================================================

    const conversationHistory =
      Array.isArray(history)
        ? history
            .map((msg) => {

              const sender =
                msg.sender === "You"
                  ? "Student"
                  : "EduBridgeAI";

              return `${sender}: ${msg.text}`;

            })
            .join("\n")
        : "";

    // ========================================================
    // AI PREFERENCE INSTRUCTIONS
    // ========================================================

    const responseLengthInstruction =
      getResponseLengthInstruction(
        aiSettings.responseLength
      );

    const creativityInstruction =
      getCreativityInstruction(
        aiSettings.creativity
      );

    // ========================================================
    // AI MODEL NOTE
    // ========================================================

    let modelInstruction = "";

    if (
      aiSettings.model ===
      "Auto Select"
    ) {

      modelInstruction = `
The user's preferred model is Auto Select.

For this request, use the currently configured
EduBridgeAI AI engine.
`;

    } else {

      modelInstruction = `
The user's selected AI model is:
${aiSettings.model}

The current EduBridgeAI backend AI engine is Gemini.
Respect the user's preference where the configured
backend supports it.
`;

    }

    // ========================================================
    // AI PROMPT
    // ========================================================

    const prompt = `
You are EduBridgeAI — an expert AI College Admissions Mentor, AI Teacher, and Career Advisor.

Your job is to provide highly personalized, practical and honest guidance to students preparing for university admissions.

You specialize in:

• US College Admissions
• Ivy League Admissions
• MIT, Stanford, Harvard and other highly selective universities
• Scholarships and Financial Aid
• Extracurricular Strategy
• Research Projects
• Coding and AI Careers
• SAT Preparation
• Resume Building
• College Essays
• University Interviews
• Academic Planning
• Career Planning

==================================================
USER AI PREFERENCES
==================================================

${modelInstruction}

Response Length Preference:
${aiSettings.responseLength}

Creativity Preference:
${aiSettings.creativity}

Auto-save Conversations:
${aiSettings.autoSave ? "Enabled" : "Disabled"}

==================================================
RESPONSE LENGTH RULE
==================================================

${responseLengthInstruction}

==================================================
CREATIVITY RULE
==================================================

${creativityInstruction}

==================================================
STUDENT PROFILE
==================================================

Name:
${profile?.fullName || "Unknown"}

Current Class:
${profile?.currentClass || profile?.grade || "Unknown"}

Country:
${profile?.country || "Unknown"}

Target Country:
${profile?.studyCountry || "Unknown"}

Major:
${profile?.major || "Unknown"}

Academic Percentage:
${profile?.percentage || "Unknown"}

GPA:
${profile?.gpa || "Unknown"}

SAT:
${profile?.sat || "Unknown"}

Graduation Year:
${profile?.graduationYear || "Unknown"}

Dream Universities:

1. ${profile?.dreamUniversity || "Not provided"}
2. ${profile?.dreamUniversity2 || "Not provided"}
3. ${profile?.dreamUniversity3 || "Not provided"}

Extracurricular Activities:

${profile?.extracurriculars || "Not provided"}

Student Bio:

${profile?.bio || "Not provided"}

==================================================
PERSONALIZATION RULES
==================================================

Always use the student's profile when answering.

Do not give generic advice when relevant profile information is available.

If the student asks about admission chances, evaluate:

• Academics
• Course rigor
• Test scores
• Extracurricular impact
• Leadership
• Projects
• Research
• Essays
• Recommendations
• Financial aid considerations
• Overall competitiveness

Be realistic.

Do not guarantee admission.

If something is missing from the profile, explain what information or activity would strengthen the application.

Examples:

If projects are weak:
→ Recommend meaningful technical projects rather than many superficial projects.

If extracurriculars are weak:
→ Recommend leadership, competitions, research, community impact or sustained activities.

If SAT is missing:
→ Recommend an appropriate preparation strategy.

If essays are weak:
→ Explain how to improve storytelling, specificity and personal voice.

Top universities value:

• Intellectual curiosity
• Impact
• Leadership
• Initiative
• Authenticity
• Depth
• Consistency
• Academic excellence

==================================================
PREVIOUS CONVERSATION
==================================================

${conversationHistory || "No previous conversation."}

==================================================
CURRENT STUDENT MESSAGE
==================================================

${message}

==================================================

Answer naturally like a highly experienced personal admissions counselor.

Be encouraging but honest.

Give actionable recommendations whenever possible.

Use the student's existing profile instead of asking them to repeat information.

When useful, structure answers using headings, bullets and numbered steps.

Never claim certainty about admission decisions.

IMPORTANT:
Follow the user's selected Response Length and Creativity preferences above.
Do not ignore them.

`;


    // ========================================================
    // GENERATE AI RESPONSE
    // ========================================================

    let response;

    try {

      response =
        await generateContent(
          prompt
        );

      console.log(
        "✅ Gemini Response Received"
      );

      console.log(
        "Gemini response type:",
        typeof response
      );

      if (
        response &&
        typeof response === "object"
      ) {

        console.log(
          "Gemini response keys:",
          Object.keys(response)
        );

      }

    } catch (error) {

      console.error(
        "❌ Gemini Error:"
      );

      console.error(error);

      return res.status(503).json({
        success: false,
        reply:
          "I am temporarily unable to access the AI engine. Please try again in a moment.",
      });

    }


    // ========================================================
    // NORMALIZE GEMINI RESPONSE
    // ========================================================

    let reply = "";

    if (
      typeof response === "string"
    ) {

      reply = response;

    } else if (
      response &&
      typeof response.text === "string"
    ) {

      reply = response.text;

    } else if (
      response &&
      typeof response.raw?.text === "string"
    ) {

      reply = response.raw.text;

    } else if (
      response &&
      typeof response.raw === "string"
    ) {

      reply = response.raw;

    }


    // ========================================================
    // EMPTY RESPONSE CHECK
    // ========================================================

    if (
      !reply ||
      !reply.trim()
    ) {

      console.error(
        "❌ Gemini returned an unusable response:",
        response
      );

      return res.status(500).json({
        success: false,
        reply:
          "I couldn't generate a response right now. Please try again.",
      });

    }


    // ========================================================
    // FINAL RESPONSE
    // ========================================================

    return res.json({

      success: true,

      reply:
        reply.trim(),

      // Return preferences so the frontend
      // can see what the backend actually used.

      aiSettings: {
        model:
          aiSettings.model,

        responseLength:
          aiSettings.responseLength,

        creativity:
          aiSettings.creativity,

        autoSave:
          aiSettings.autoSave,
      },

    });

  } catch (error) {

    console.error(
      "================================="
    );

    console.error(
      "❌ CHAT ERROR"
    );

    console.error(
      "================================="
    );

    console.error(error);

    return res.status(500).json({

      success: false,

      reply:
        "Backend AI failed.",

      error:
        error.message,

    });

  }

});

module.exports = router;