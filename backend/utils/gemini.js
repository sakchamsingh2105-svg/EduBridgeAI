const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

// ============================================================
// EDU BRIDGE AI — GEMINI AI SERVICE
// Production-grade shared Gemini utility
// ============================================================

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error(
    "❌ GEMINI_API_KEY is missing from backend environment variables."
  );
}

const ai = new GoogleGenAI({
  apiKey,
});

// Models are ordered by preference.
const MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

// ============================================================
// HELPERS
// ============================================================

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorMessage(error) {
  if (!error) {
    return "Unknown Gemini API error.";
  }

  if (typeof error === "string") {
    return error;
  }

  return (
    error.message ||
    error.error?.message ||
    error.statusText ||
    `Gemini API request failed${
      error.status ? ` with status ${error.status}` : ""
    }.`
  );
}

function getErrorStatus(error) {
  if (!error) {
    return null;
  }

  return (
    error.status ||
    error.code ||
    error.error?.status ||
    error.error?.code ||
    null
  );
}

function isRetryableError(error) {
  const status = getErrorStatus(error);

  const message = getErrorMessage(error).toLowerCase();

  return (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    message.includes("rate limit") ||
    message.includes("resource exhausted") ||
    message.includes("temporarily unavailable") ||
    message.includes("overloaded") ||
    message.includes("timeout")
  );
}

function extractText(response) {
  if (!response) {
    return "";
  }

  // Current Google GenAI response format
  if (typeof response.text === "string") {
    return response.text;
  }

  // Some SDK versions expose text differently
  if (typeof response.text === "function") {
    return response.text();
  }

  // Fallback for candidate-based responses
  const candidateText =
    response.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("") || "";

  return candidateText;
}

// ============================================================
// MAIN GENERATOR
// ============================================================

async function generateContent(prompt, options = {}) {
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please check backend/.env."
    );
  }

  if (!prompt || typeof prompt !== "string") {
    throw new Error("Gemini prompt must be a non-empty string.");
  }

  const {
    responseMimeType = "text/plain",
    temperature = 0.4,
    maxOutputTokens,
    retries = 3,
  } = options;

  let lastError = null;

  console.log("====================================");
  console.log("🤖 EDU BRIDGE AI — GEMINI REQUEST");
  console.log("Prompt length:", prompt.length);
  console.log("Response type:", responseMimeType);
  console.log("====================================");

  for (let attempt = 1; attempt <= retries; attempt++) {
    const model = MODELS[(attempt - 1) % MODELS.length];

    try {
      console.log(
        `🤖 Gemini Attempt ${attempt}/${retries}`
      );

      console.log(`Using model: ${model}`);

      const config = {
        responseMimeType,
        temperature,
      };

      if (maxOutputTokens) {
        config.maxOutputTokens = maxOutputTokens;
      }

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config,
      });

      const text = extractText(response);

      if (!text || !text.trim()) {
        throw new Error(
          "Gemini returned an empty response."
        );
      }

      console.log(
        `✅ Gemini response received (${text.length} characters)`
      );

      return {
        text: text.trim(),
        raw: response,
        model,
      };
    } catch (error) {
      lastError = error;

      const status = getErrorStatus(error);
      const message = getErrorMessage(error);

      console.error(
        `❌ Gemini Attempt ${attempt} failed`
      );

      console.error("Status:", status);
      console.error("Message:", message);

      if (!isRetryableError(error)) {
        throw new Error(
          `Gemini API error${
            status ? ` (${status})` : ""
          }: ${message}`
        );
      }

      if (attempt < retries) {
        const waitTime = attempt * 3000;

        console.log(
          `⏳ Retrying in ${waitTime / 1000}s...`
        );

        await sleep(waitTime);
      }
    }
  }

  throw new Error(
    `Gemini request failed after ${retries} attempts: ${getErrorMessage(
      lastError
    )}`
  );
}

// ============================================================
// BACKWARD COMPATIBILITY
// ============================================================
//
// Existing EduBridgeAI routes use:
//
// const generateContent = require("../utils/gemini");
//
// So export the function directly.
//
// ============================================================

module.exports = generateContent;