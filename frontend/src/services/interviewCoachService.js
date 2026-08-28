const generateContent = require("../utils/gemini");
const parseAIResponse = require("../utils/parseAIResponse");

const {
  buildInterviewPrompt,
  buildFinalInterviewPrompt,
} = require("../prompts/interviewCoachPrompt");

// ============================================================
// EDU BRIDGE AI
// INTERVIEW COACH SERVICE
//
// Responsibilities:
// - Evaluate individual interview answers
// - Generate final interview summaries
// - Normalize AI output
// - Protect against malformed AI responses
// - Keep business logic outside controllers
// ============================================================

// ============================================================
// HELPERS
// ============================================================

function clampScore(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(number)
    )
  );
}

function normalizeArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => String(item).trim())
    .filter(Boolean);
}

function normalizeString(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  return String(value).trim();
}

// ============================================================
// NORMALIZE INDIVIDUAL EVALUATION
// ============================================================

function normalizeEvaluation(result) {
  if (!result || typeof result !== "object") {
    throw new Error(
      "AI returned an invalid interview evaluation."
    );
  }

  return {
    overallScore: clampScore(
      result.overallScore
    ),

    confidence: clampScore(
      result.confidence
    ),

    clarity: clampScore(
      result.clarity
    ),

    authenticity: clampScore(
      result.authenticity
    ),

    leadership: clampScore(
      result.leadership
    ),

    communication: clampScore(
      result.communication
    ),

    strengths:
      normalizeArray(
        result.strengths
      ),

    weaknesses:
      normalizeArray(
        result.weaknesses
      ),

    improvedAnswer:
      normalizeString(
        result.improvedAnswer
      ),

    feedback:
      normalizeString(
        result.feedback
      ),

    nextQuestion:
      normalizeString(
        result.nextQuestion
      ),
  };
}

// ============================================================
// EVALUATE ONE INTERVIEW ANSWER
// ============================================================

async function evaluateInterview(data) {
  if (!data) {
    throw new Error(
      "Interview evaluation data is required."
    );
  }

  const {
    university,
    question,
    answer,
    questionNumber = 1,
    totalQuestions = 10,
    conversation = [],
  } = data;

  // ----------------------------------------------------------
  // VALIDATION
  // ----------------------------------------------------------

  if (!university) {
    throw new Error(
      "University is required."
    );
  }

  if (!question) {
    throw new Error(
      "Interview question is required."
    );
  }

  if (!answer) {
    throw new Error(
      "Interview answer is required."
    );
  }

  // ----------------------------------------------------------
  // BUILD PROMPT
  // ----------------------------------------------------------

  const prompt = buildInterviewPrompt({
    university,
    question,
    answer,
    questionNumber,
    totalQuestions,
    conversation: Array.isArray(
      conversation
    )
      ? conversation
      : [],
  });

  // ----------------------------------------------------------
  // GEMINI
  // ----------------------------------------------------------

  const response =
    await generateContent(
      prompt,
      {
        responseMimeType:
          "application/json",

        temperature: 0.35,

        maxOutputTokens: 2500,

        retries: 3,
      }
    );

  // IMPORTANT:
  //
  // generateContent() returns:
  //
  // {
  //   text,
  //   raw,
  //   model
  // }
  //
  // parseAIResponse() needs the text.

  const result =
    parseAIResponse(
      response.text
    );

  // ----------------------------------------------------------
  // NORMALIZE
  // ----------------------------------------------------------

  return normalizeEvaluation(
    result
  );
}

// ============================================================
// FINAL INTERVIEW SUMMARY
// ============================================================

async function generateFinalInterviewSummary({
  university,
  conversation = [],
  totalQuestions = 10,
}) {
  // ----------------------------------------------------------
  // VALIDATION
  // ----------------------------------------------------------

  if (!university) {
    throw new Error(
      "University is required."
    );
  }

  if (
    !Array.isArray(conversation) ||
    conversation.length === 0
  ) {
    throw new Error(
      "At least one interview response is required."
    );
  }

  // ----------------------------------------------------------
  // CLEAN CONVERSATION
  // ----------------------------------------------------------

  const cleanedConversation =
    conversation
      .filter(
        (item) =>
          item &&
          typeof item === "object"
      )
      .map((item) => ({
        question:
          normalizeString(
            item.question
          ),

        answer:
          normalizeString(
            item.answer
          ),

        overallScore:
          clampScore(
            item.overallScore
          ),

        confidence:
          clampScore(
            item.confidence
          ),

        clarity:
          clampScore(
            item.clarity
          ),

        authenticity:
          clampScore(
            item.authenticity
          ),

        leadership:
          clampScore(
            item.leadership
          ),

        communication:
          clampScore(
            item.communication
          ),
      }))
      .filter(
        (item) =>
          item.question &&
          item.answer
      );

  if (
    cleanedConversation.length === 0
  ) {
    throw new Error(
      "No valid interview responses were provided."
    );
  }

  // ----------------------------------------------------------
  // BUILD FINAL PROMPT
  // ----------------------------------------------------------

  const prompt =
    buildFinalInterviewPrompt({
      university,
      conversation:
        cleanedConversation,
      totalQuestions,
    });

  // ----------------------------------------------------------
  // GEMINI
  // ----------------------------------------------------------

  const response =
    await generateContent(
      prompt,
      {
        responseMimeType:
          "application/json",

        temperature: 0.3,

        maxOutputTokens: 3500,

        retries: 3,
      }
    );

  // ----------------------------------------------------------
  // PARSE
  // ----------------------------------------------------------

  const result =
    parseAIResponse(
      response.text
    );

  // ----------------------------------------------------------
  // NORMALIZE FINAL SUMMARY
  // ----------------------------------------------------------

  return {
    overallScore:
      clampScore(
        result.overallScore
      ),

    communication:
      clampScore(
        result.communication
      ),

    confidence:
      clampScore(
        result.confidence
      ),

    clarity:
      clampScore(
        result.clarity
      ),

    authenticity:
      clampScore(
        result.authenticity
      ),

    leadership:
      clampScore(
        result.leadership
      ),

    strongestAreas:
      normalizeArray(
        result.strongestAreas ||
          result.strengths
      ),

    improvementAreas:
      normalizeArray(
        result.improvementAreas ||
          result.weaknesses
      ),

    overallFeedback:
      normalizeString(
        result.overallFeedback ||
          result.feedback
      ),

    finalRecommendation:
      normalizeString(
        result.finalRecommendation
      ),

    interviewReadiness:
      normalizeString(
        result.interviewReadiness
      ),

    actionItems:
      normalizeArray(
        result.actionItems
      ),

    nextSteps:
      normalizeArray(
        result.nextSteps
      ),
  };
}

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  evaluateInterview,
  generateFinalInterviewSummary,
};