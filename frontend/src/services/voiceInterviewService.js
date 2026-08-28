// ============================================================
// EDU BRIDGE AI
// VOICE INTERVIEW SERVICE
//
// Responsibilities:
// - Evaluate individual interview answers
// - Generate adaptive next questions
// - Generate final interview assessment
// - Keep AI/Gemini business logic outside the controller
// ============================================================

const generateWithRetry = require("../utils/gemini");

// ============================================================
// CONSTANTS
// ============================================================

const DEFAULT_TOTAL_QUESTIONS = 10;

// ============================================================
// HELPERS
// ============================================================

function cleanString(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  return String(value).trim();
}

function clampScore(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(number)
    )
  );
}

function safeArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => cleanString(item))
    .filter(Boolean);
}

function safeConversation(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item) =>
        item &&
        typeof item === "object"
    )
    .map((item) => ({
      question: cleanString(
        item.question
      ),

      answer: cleanString(
        item.answer
      ),

      transcript: cleanString(
        item.transcript
      ),

      review:
        item.review &&
        typeof item.review === "object"
          ? item.review
          : null,
    }))
    .filter(
      (item) =>
        item.question ||
        item.answer ||
        item.transcript
    );
}

// ============================================================
// EXTRACT JSON FROM AI RESPONSE
// ============================================================

function extractJSON(text) {
  if (!text) {
    throw new Error(
      "AI returned an empty response."
    );
  }

  let cleaned =
    String(text).trim();

  // ----------------------------------------------------------
  // Remove markdown code fences
  // ----------------------------------------------------------

  cleaned = cleaned
    .replace(
      /^```json\s*/i,
      ""
    )
    .replace(
      /^```\s*/i,
      ""
    )
    .replace(
      /\s*```$/i,
      ""
    )
    .trim();

  // ----------------------------------------------------------
  // Direct JSON parse
  // ----------------------------------------------------------

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    // Continue below.
  }

  // ----------------------------------------------------------
  // Try extracting first JSON object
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
    const possibleJSON =
      cleaned.slice(
        firstBrace,
        lastBrace + 1
      );

    try {
      return JSON.parse(
        possibleJSON
      );
    } catch (error) {
      // Continue below.
    }
  }

  throw new Error(
    "AI returned an invalid JSON response."
  );
}

// ============================================================
// CALL GEMINI
// ============================================================

async function askAI(prompt) {
  const response =
    await generateWithRetry(
      prompt
    );

  // Depending on the existing Gemini
  // utility, it may return a string
  // directly or an object containing text.

  if (
    typeof response ===
    "string"
  ) {
    return response;
  }

  if (
    response?.text &&
    typeof response.text ===
      "string"
  ) {
    return response.text;
  }

  if (
    response?.response?.text &&
    typeof response.response.text ===
      "string"
  ) {
    return response.response.text;
  }

  return JSON.stringify(
    response
  );
}

// ============================================================
// EVALUATE ONE INTERVIEW ANSWER
// ============================================================

async function evaluateVoiceInterview({
  university,
  question,
  answer,
  questionNumber = 1,
  totalQuestions =
    DEFAULT_TOTAL_QUESTIONS,
  conversation = [],
}) {
  const cleanedUniversity =
    cleanString(university);

  const cleanedQuestion =
    cleanString(question);

  const cleanedAnswer =
    cleanString(answer);

  const cleanedConversation =
    safeConversation(
      conversation
    );

  if (!cleanedUniversity) {
    throw new Error(
      "University is required."
    );
  }

  if (!cleanedQuestion) {
    throw new Error(
      "Interview question is required."
    );
  }

  if (!cleanedAnswer) {
    throw new Error(
      "Interview answer is required."
    );
  }

  // ==========================================================
  // BUILD INTERVIEW HISTORY
  // ==========================================================

  const history =
    cleanedConversation.length
      ? cleanedConversation
          .map(
            (item, index) =>
              `
Question ${index + 1}:
${item.question}

Student Answer:
${item.answer || item.transcript}
`
          )
          .join("\n")
      : "No previous answers.";

  // ==========================================================
  // DETERMINE IF LAST QUESTION
  // ==========================================================

  const isLastQuestion =
    Number(questionNumber) >=
    Number(totalQuestions);

  // ==========================================================
  // AI PROMPT
  // ==========================================================

  const prompt = `
You are an expert U.S. university admissions interviewer and admissions evaluator.

You are conducting a realistic college admissions interview for:

University:
${cleanedUniversity}

This is question ${questionNumber} of ${totalQuestions}.

Current Interview Question:
${cleanedQuestion}

Student's Answer:
${cleanedAnswer}

Previous Interview History:
${history}

Your task is to evaluate the student's answer fairly and constructively.

Evaluate:

1. Overall answer quality
2. Confidence
3. Clarity
4. Authenticity
5. Leadership
6. Communication
7. Specificity
8. Depth of thought
9. Whether the answer sounds natural rather than memorized
10. Whether the answer gives useful insight into the student's personality, experiences, values, goals, or intellectual interests

IMPORTANT:

- Do not judge the student's accent.
- Do not judge grammar harshly unless it prevents understanding.
- Do not reward complicated vocabulary merely for sounding impressive.
- Prefer genuine, specific and reflective answers.
- Consider the student's previous answers when evaluating consistency.
- Avoid repeating questions that have already been answered.
- Make the next question adaptive to the student's response.
- The next question should feel like a real admissions interview question.
- Do not make the interview unnecessarily difficult.
- The interviewer should gradually learn about the student.

${
  isLastQuestion
    ? `
This is the final question.

Do NOT create another question.
Set nextQuestion to an empty string.
`
    : `
Create one appropriate follow-up/adaptive interview question.
`
}

Return ONLY valid JSON.

Use exactly this structure:

{
  "overallScore": 0,
  "confidence": 0,
  "clarity": 0,
  "authenticity": 0,
  "leadership": 0,
  "communication": 0,
  "strengths": [],
  "weaknesses": [],
  "feedback": "",
  "nextQuestion": ""
}

Scoring rules:

- Every score must be an integer from 0 to 100.
- strengths must contain 2 to 4 concise points.
- weaknesses must contain 1 to 4 concise points.
- feedback should be detailed but concise.
- nextQuestion should contain exactly ONE question.
- If this is the final question, nextQuestion must be "".
`;

  // ==========================================================
  // GENERATE AI RESPONSE
  // ==========================================================

  const rawResponse =
    await askAI(prompt);

  // ==========================================================
  // PARSE JSON
  // ==========================================================

  const result =
    extractJSON(rawResponse);

  // ==========================================================
  // SANITIZE RESULT
  // ==========================================================

  const safeResult = {
    overallScore:
      clampScore(
        result.overallScore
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

    communication:
      clampScore(
        result.communication
      ),

    strengths:
      safeArray(
        result.strengths
      ).slice(0, 4),

    weaknesses:
      safeArray(
        result.weaknesses
      ).slice(0, 4),

    feedback:
      cleanString(
        result.feedback
      ),

    nextQuestion:
      isLastQuestion
        ? ""
        : cleanString(
            result.nextQuestion
          ),
  };

  // ==========================================================
  // FALLBACK NEXT QUESTION
  // ==========================================================

  if (
    !isLastQuestion &&
    !safeResult.nextQuestion
  ) {
    safeResult.nextQuestion =
      "Can you tell me about an experience that significantly changed the way you think about your future?";
  }

  return safeResult;
}

// ============================================================
// GENERATE FINAL INTERVIEW SUMMARY
// ============================================================

async function generateFinalVoiceInterviewSummary({
  university,
  conversation = [],
  totalQuestions =
    DEFAULT_TOTAL_QUESTIONS,
}) {
  const cleanedUniversity =
    cleanString(university);

  const cleanedConversation =
    safeConversation(
      conversation
    );

  if (!cleanedUniversity) {
    throw new Error(
      "University is required."
    );
  }

  if (
    cleanedConversation.length ===
    0
  ) {
    throw new Error(
      "Interview conversation is empty."
    );
  }

  // ==========================================================
  // FORMAT COMPLETE INTERVIEW
  // ==========================================================

  const interviewTranscript =
    cleanedConversation
      .map(
        (item, index) =>
          `
==================================================
QUESTION ${index + 1}
==================================================

${item.question}

STUDENT ANSWER:
${item.answer || item.transcript}

AI EVALUATION:
${
  item.review
    ? JSON.stringify(
        item.review,
        null,
        2
      )
    : "No individual evaluation available."
}
`
      )
      .join("\n");

  // ==========================================================
  // FINAL SUMMARY PROMPT
  // ==========================================================

  const prompt = `
You are a senior U.S. university admissions interviewer.

You have just completed a ${totalQuestions}-question admissions interview for:

University:
${cleanedUniversity}

Below is the complete interview:

${interviewTranscript}

Create a final holistic admissions interview assessment.

Evaluate the student across the entire interview rather than simply averaging individual answers.

Consider:

- Confidence
- Clarity
- Authenticity
- Leadership
- Communication
- Intellectual curiosity
- Self-awareness
- Specificity
- Ability to tell meaningful stories
- Consistency across answers
- Personal growth
- Motivation
- Potential contribution to a university community
- Overall interview readiness

IMPORTANT:

- Do not judge accent.
- Do not penalize minor grammatical mistakes.
- Do not reward artificial vocabulary.
- Focus on substance and authenticity.
- Be honest and constructive.
- Do not guarantee admission.
- Do not claim that the score represents an actual university admissions decision.

Return ONLY valid JSON.

Use exactly this structure:

{
  "overallScore": 0,
  "confidence": 0,
  "clarity": 0,
  "authenticity": 0,
  "leadership": 0,
  "communication": 0,
  "strengths": [],
  "weaknesses": [],
  "feedback": "",
  "recommendation": "",
  "readiness": ""
}

Scoring:

- Every score must be an integer from 0 to 100.
- strengths should contain 3 to 5 concise points.
- weaknesses should contain 2 to 5 concise points.
- feedback should be a thoughtful holistic assessment.
- recommendation should provide practical advice for improving future admissions interviews.
- readiness should be a short label such as:
  "Excellent Interview Readiness"
  "Strong Interview Readiness"
  "Good Interview Readiness"
  "Developing Interview Readiness"
  "Needs More Practice"
`;

  // ==========================================================
  // CALL AI
  // ==========================================================

  const rawResponse =
    await askAI(prompt);

  // ==========================================================
  // PARSE
  // ==========================================================

  const result =
    extractJSON(rawResponse);

  // ==========================================================
  // SANITIZE
  // ==========================================================

  return {
    overallScore:
      clampScore(
        result.overallScore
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

    communication:
      clampScore(
        result.communication
      ),

    strengths:
      safeArray(
        result.strengths
      ).slice(0, 5),

    weaknesses:
      safeArray(
        result.weaknesses
      ).slice(0, 5),

    feedback:
      cleanString(
        result.feedback
      ),

    recommendation:
      cleanString(
        result.recommendation
      ),

    readiness:
      cleanString(
        result.readiness
      ) ||
      "Developing Interview Readiness",
  };
}

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  evaluateVoiceInterview,
  generateFinalVoiceInterviewSummary,
};