function parseAIResponse(text) {
  try {
    if (!text || typeof text !== "string") {
      throw new Error("Empty AI response.");
    }

    // Remove Markdown code fences
    let cleaned = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    // Extract JSON object if Gemini adds extra text
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start !== -1 && end !== -1) {
      cleaned = cleaned.substring(start, end + 1);
    }

    return JSON.parse(cleaned);

  } catch (error) {

    console.error("AI JSON Parse Error");

    console.error(text);

    throw new Error("Invalid JSON returned by Gemini.");

  }
}

module.exports = parseAIResponse;