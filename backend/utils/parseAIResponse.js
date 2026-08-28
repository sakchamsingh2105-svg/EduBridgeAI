// ============================================================
// EDU BRIDGE AI
// AI RESPONSE PARSER
//
// Safely converts Gemini JSON responses into JavaScript objects.
//
// Handles:
// - Normal JSON
// - Markdown code fences
// - ```json ... ``` responses
// - Extra whitespace
// - Accidental text surrounding JSON
// - Already-parsed objects
// ============================================================

function cleanAIResponse(text) {
  if (text === null || text === undefined) {
    throw new Error(
      "AI returned an empty response."
    );
  }

  // ----------------------------------------------------------
  // Already an object
  // ----------------------------------------------------------

  if (
    typeof text === "object" &&
    !Array.isArray(text)
  ) {
    return text;
  }

  // ----------------------------------------------------------
  // Convert to string
  // ----------------------------------------------------------

  let cleaned = String(text).trim();

  if (!cleaned) {
    throw new Error(
      "AI returned an empty response."
    );
  }

  // ----------------------------------------------------------
  // Remove Markdown code fences
  //
  // Handles:
  //
  // ```json
  // {...}
  // ```
  //
  // and:
  //
  // ```
  // {...}
  // ```
  // ----------------------------------------------------------

  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // ----------------------------------------------------------
  // Find JSON object if Gemini accidentally added text
  // ----------------------------------------------------------

  const firstBrace =
    cleaned.indexOf("{");

  const lastBrace =
    cleaned.lastIndexOf("}");

  if (
    firstBrace !== -1 &&
    lastBrace !== -1 &&
    lastBrace > firstBrace
  ) {
    cleaned =
      cleaned.slice(
        firstBrace,
        lastBrace + 1
      );
  }

  return cleaned.trim();
}

// ============================================================
// MAIN PARSER
// ============================================================

function parseAIResponse(text) {
  const cleaned =
    cleanAIResponse(text);

  // ----------------------------------------------------------
  // Parse JSON
  // ----------------------------------------------------------

  try {
    const parsed =
      JSON.parse(cleaned);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      throw new Error(
        "AI response must be a JSON object."
      );
    }

    return parsed;

  } catch (error) {

    console.error(
      "===================================="
    );

    console.error(
      "❌ AI RESPONSE PARSING FAILED"
    );

    console.error(
      "===================================="
    );

    console.error(
      "Parser error:",
      error.message
    );

    console.error(
      "AI response:"
    );

    console.error(
      cleaned
    );

    console.error(
      "===================================="
    );

    throw new Error(
      "The AI returned an invalid JSON response. Please try again."
    );
  }
}

// ============================================================
// EXPORT
// ============================================================

module.exports = parseAIResponse;