const {
  evaluateInterview,
  generateFinalInterviewSummary,
} = require("../services/interviewCoachService");

// --------------------------------------------------
// EVALUATE ONE INTERVIEW ANSWER
// --------------------------------------------------

async function evaluate(req, res) {
  try {
    const {
      university,
      question,
      answer,
      questionNumber = 1,
      totalQuestions = 10,
      conversation = [],
    } = req.body;

    if (!university || !question || !answer) {
      return res.status(400).json({
        success: false,
        message:
          "University, question and answer are required.",
      });
    }

    const cleanedAnswer = String(answer).trim();

    if (cleanedAnswer.length < 5) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide a more complete answer before submitting.",
      });
    }

    const safeQuestionNumber = Math.min(
      Math.max(Number(questionNumber) || 1, 1),
      Number(totalQuestions) || 10
    );

    const result = await evaluateInterview({
      university,
      question,
      answer: cleanedAnswer,
      questionNumber: safeQuestionNumber,
      totalQuestions,
      conversation: Array.isArray(conversation)
        ? conversation
        : [],
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(
      "Interview Coach evaluation error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error?.message ||
        "Interview evaluation failed.",
    });
  }
}

// --------------------------------------------------
// FINAL INTERVIEW SUMMARY
// --------------------------------------------------

async function finalize(req, res) {
  try {
    const {
      university,
      conversation = [],
      totalQuestions = 10,
    } = req.body;

    if (!university) {
      return res.status(400).json({
        success: false,
        message: "University is required.",
      });
    }

    if (
      !Array.isArray(conversation) ||
      conversation.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "At least one completed interview response is required.",
      });
    }

    const result =
      await generateFinalInterviewSummary({
        university,
        conversation,
        totalQuestions,
      });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(
      "Interview Coach finalization error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error?.message ||
        "Failed to generate final interview summary.",
    });
  }
}

module.exports = {
  evaluate,
  finalize,
};