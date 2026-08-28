// ============================================================
// EDU BRIDGE AI
// VOICE INTERVIEW CONTROLLER
//
// Responsibilities:
// - Validate voice interview requests
// - Sanitize incoming data
// - Call the voice interview service
// - Return consistent API responses
// - Keep business logic outside the controller
// ============================================================

const {
  evaluateVoiceInterview,
  generateFinalVoiceInterviewSummary,
} = require("../services/voiceInterviewService");

// ============================================================
// HELPERS
// ============================================================

function clampInteger(
  value,
  minimum,
  maximum,
  fallback
) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(
    Math.max(
      Math.round(number),
      minimum
    ),
    maximum
  );
}

function cleanString(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  return String(value).trim();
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

      questionNumber:
        clampInteger(
          item.questionNumber,
          1,
          100,
          1
        ),
    }))
    .filter(
      (item) =>
        item.question ||
        item.answer ||
        item.transcript
    );
}

// ============================================================
// EVALUATE ONE VOICE ANSWER
// ============================================================

async function evaluate(req, res) {
  try {
    const {
      university,
      question,
      answer,
      transcript,
      questionNumber = 1,
      totalQuestions = 10,
      conversation = [],
    } = req.body || {};

    // --------------------------------------------------------
    // BASIC VALIDATION
    // --------------------------------------------------------

    const cleanedUniversity =
      cleanString(university);

    const cleanedQuestion =
      cleanString(question);

    // VoiceInterviewPanel may send either:
    //
    // answer
    //
    // or:
    //
    // transcript
    //
    const cleanedAnswer =
      cleanString(
        answer || transcript
      );

    if (!cleanedUniversity) {
      return res.status(400).json({
        success: false,
        error:
          "University is required.",
      });
    }

    if (!cleanedQuestion) {
      return res.status(400).json({
        success: false,
        error:
          "Interview question is required.",
      });
    }

    if (!cleanedAnswer) {
      return res.status(400).json({
        success: false,
        error:
          "Your spoken answer could not be detected.",
      });
    }

    // --------------------------------------------------------
    // MINIMUM ANSWER LENGTH
    // --------------------------------------------------------

    if (
      cleanedAnswer.length < 5
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Please provide a more complete spoken answer.",
      });
    }

    // --------------------------------------------------------
    // QUESTION SETTINGS
    // --------------------------------------------------------

    const safeTotalQuestions =
      clampInteger(
        totalQuestions,
        1,
        100,
        10
      );

    const safeQuestionNumber =
      Math.min(
        clampInteger(
          questionNumber,
          1,
          100,
          1
        ),
        safeTotalQuestions
      );

    // --------------------------------------------------------
    // CLEAN CONVERSATION
    // --------------------------------------------------------

    const cleanedConversation =
      safeConversation(
        conversation
      );

    // --------------------------------------------------------
    // VOICE AI EVALUATION
    // --------------------------------------------------------

    const result =
      await evaluateVoiceInterview({
        university:
          cleanedUniversity,

        question:
          cleanedQuestion,

        answer:
          cleanedAnswer,

        questionNumber:
          safeQuestionNumber,

        totalQuestions:
          safeTotalQuestions,

        conversation:
          cleanedConversation,
      });

    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

    return res.status(200).json({
      success: true,

      data: result,
    });

  } catch (error) {

    console.error(
      "===================================="
    );

    console.error(
      "❌ VOICE INTERVIEW EVALUATION ERROR"
    );

    console.error(
      "===================================="
    );

    console.error(error);

    console.error(
      "===================================="
    );

    return res.status(
      error?.statusCode || 500
    ).json({
      success: false,

      error:
        error?.message ||
        "Voice interview evaluation failed.",
    });
  }
}

// ============================================================
// FINAL VOICE INTERVIEW SUMMARY
// ============================================================

async function finalize(req, res) {
  try {
    const {
      university,
      conversation = [],
      totalQuestions = 10,
    } = req.body || {};

    // --------------------------------------------------------
    // VALIDATION
    // --------------------------------------------------------

    const cleanedUniversity =
      cleanString(university);

    if (!cleanedUniversity) {
      return res.status(400).json({
        success: false,
        error:
          "University is required.",
      });
    }

    const cleanedConversation =
      safeConversation(
        conversation
      );

    if (
      cleanedConversation.length === 0
    ) {
      return res.status(400).json({
        success: false,
        error:
          "At least one completed voice interview response is required.",
      });
    }

    // --------------------------------------------------------
    // QUESTION SETTINGS
    // --------------------------------------------------------

    const safeTotalQuestions =
      clampInteger(
        totalQuestions,
        1,
        100,
        10
      );

    // --------------------------------------------------------
    // FINAL AI SUMMARY
    // --------------------------------------------------------

    const result =
      await generateFinalVoiceInterviewSummary({
        university:
          cleanedUniversity,

        conversation:
          cleanedConversation,

        totalQuestions:
          safeTotalQuestions,
      });

    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

    return res.status(200).json({
      success: true,

      data: result,
    });

  } catch (error) {

    console.error(
      "===================================="
    );

    console.error(
      "❌ VOICE INTERVIEW FINALIZATION ERROR"
    );

    console.error(
      "===================================="
    );

    console.error(error);

    console.error(
      "===================================="
    );

    return res.status(
      error?.statusCode || 500
    ).json({
      success: false,

      error:
        error?.message ||
        "Failed to generate the final voice interview summary.",
    });
  }
}

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  evaluate,
  finalize,
};