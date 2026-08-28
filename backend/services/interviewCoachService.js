const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const MODEL = "gemini-2.5-flash";

const SCORE_FIELDS = [
  "overallScore",
  "confidence",
  "clarity",
  "authenticity",
  "leadership",
  "communication",
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function clampScore(value, min = 0, max = 100) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.min(
    max,
    Math.max(min, Math.round(number))
  );
}

function cleanString(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

function cleanStringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map(cleanString)
    .filter(Boolean)
    .slice(0, 8);
}

function sanitizeEvaluation(result) {
  const safe = result || {};

  return {
    overallScore: clampScore(
      safe.overallScore
    ),

    confidence: clampScore(
      safe.confidence
    ),

    clarity: clampScore(
      safe.clarity
    ),

    authenticity: clampScore(
      safe.authenticity
    ),

    leadership: clampScore(
      safe.leadership
    ),

    communication: clampScore(
      safe.communication
    ),

    strengths:
      cleanStringArray(
        safe.strengths
      ),

    weaknesses:
      cleanStringArray(
        safe.weaknesses
      ),

    feedback:
      cleanString(
        safe.feedback
      ),

    improvedAnswer:
      cleanString(
        safe.improvedAnswer
      ),

    nextQuestion:
      cleanString(
        safe.nextQuestion
      ),
  };
}

// --------------------------------------------------
// JSON SCHEMA
// --------------------------------------------------

const evaluationSchema = {
  type: "object",
  properties: {
    overallScore: {
      type: "integer",
      minimum: 0,
      maximum: 100,
    },

    confidence: {
      type: "integer",
      minimum: 0,
      maximum: 100,
    },

    clarity: {
      type: "integer",
      minimum: 0,
      maximum: 100,
    },

    authenticity: {
      type: "integer",
      minimum: 0,
      maximum: 100,
    },

    leadership: {
      type: "integer",
      minimum: 0,
      maximum: 100,
    },

    communication: {
      type: "integer",
      minimum: 0,
      maximum: 100,
    },

    strengths: {
      type: "array",
      items: {
        type: "string",
      },
    },

    weaknesses: {
      type: "array",
      items: {
        type: "string",
      },
    },

    feedback: {
      type: "string",
    },

    improvedAnswer: {
      type: "string",
    },

    nextQuestion: {
      type: "string",
    },
  },

  required: [
    "overallScore",
    "confidence",
    "clarity",
    "authenticity",
    "leadership",
    "communication",
    "strengths",
    "weaknesses",
    "feedback",
    "improvedAnswer",
    "nextQuestion",
  ],
};

// --------------------------------------------------
// GEMINI RESPONSE EXTRACTION
// --------------------------------------------------

function extractText(response) {
  if (!response) {
    return "";
  }

  if (typeof response.text === "string") {
    return response.text;
  }

  if (typeof response.text === "function") {
    try {
      return response.text();
    } catch (error) {
      console.warn(
        "Could not read response.text():",
        error
      );
    }
  }

  const candidates =
    response.candidates || [];

  return candidates
    .flatMap(
      (candidate) =>
        candidate?.content?.parts || []
    )
    .map((part) => part?.text || "")
    .join("");
}

// --------------------------------------------------
// EVALUATE ANSWER
// --------------------------------------------------

async function evaluateInterview({
  university,
  question,
  answer,
  questionNumber,
  totalQuestions,
  conversation = [],
}) {
  const history = conversation
    .slice(-6)
    .map((item, index) => {
      return `
Previous Response ${index + 1}

Question:
${cleanString(item.question)}

Answer:
${cleanString(item.answer)}

Score:
${item.review?.overallScore ?? "N/A"}
`;
    })
    .join("\n");

  const isLastQuestion =
    Number(questionNumber) >=
    Number(totalQuestions);

  const prompt = `
You are an expert admissions interviewer evaluating a student applying to ${university}.

This is question ${questionNumber} of ${totalQuestions}.

Your job is to evaluate the student's answer realistically and constructively.

IMPORTANT EVALUATION PRINCIPLES:

1. Do NOT automatically give high scores.
2. Judge the actual content of the student's answer.
3. Do not reward vocabulary alone.
4. Do not penalize a student simply for being concise.
5. Look for specificity, reflection, authenticity, clarity and evidence.
6. Avoid inventing achievements or experiences that the student did not mention.
7. The improved answer must preserve the student's authentic experiences.
8. Do not make the improved answer sound robotic or excessively polished.
9. Leadership should only receive a high score when the answer demonstrates leadership, initiative, responsibility, influence, or meaningful ownership.
10. Authenticity should reflect whether the answer sounds personal and believable.
11. Confidence should be inferred from the language and structure of the response, but do not claim to measure actual vocal confidence from text alone.
12. Communication should evaluate organization, clarity and effectiveness of expression.
13. Be demanding enough that a strong score actually means something.

CURRENT QUESTION:
${question}

STUDENT ANSWER:
${answer}

RECENT INTERVIEW CONTEXT:
${history || "No previous responses available."}

NEXT QUESTION REQUIREMENTS:

${
  isLastQuestion
    ? `
This is the final question.
Return an empty string for nextQuestion.
`
    : `
Generate exactly ONE next admissions interview question.

The next question should:
- naturally follow from the student's previous answer,
- explore a different dimension of the student's personality or experiences,
- not repeat a previous question,
- be appropriate for ${university},
- feel like a real admissions interview question,
- avoid generic filler,
- help the interviewer understand the student more deeply.
`
}

SCORING:

Return scores from 0 to 100.

A rough interpretation:

90-100 = exceptional
80-89 = strong
70-79 = good but with meaningful room to improve
60-69 = average
40-59 = weak
below 40 = major problems

Return ONLY valid JSON matching the requested schema.
Do not include markdown.
Do not include code fences.
`;

  const response =
    await ai.models.generateContent({
      model: MODEL,

      contents: prompt,

      config: {
        responseMimeType:
          "application/json",

        responseSchema:
          evaluationSchema,

        temperature: 0.4,
      },
    });

  const text =
    extractText(response).trim();

  if (!text) {
    throw new Error(
      "Gemini returned an empty evaluation."
    );
  }

  let parsed;

  try {
    parsed = JSON.parse(text);
  } catch (error) {
    console.error(
      "Invalid Gemini JSON:",
      text
    );

    throw new Error(
      "AI returned an invalid evaluation format."
    );
  }

  return sanitizeEvaluation(parsed);
}

// --------------------------------------------------
// FINAL INTERVIEW SUMMARY
// --------------------------------------------------

async function generateFinalInterviewSummary({
  university,
  conversation,
  totalQuestions,
}) {
  const validResponses =
    Array.isArray(conversation)
      ? conversation.filter(
          (item) => item?.review
        )
      : [];

  if (!validResponses.length) {
    throw new Error(
      "No evaluated interview responses were found."
    );
  }

  const average = (field) => {
    const values =
      validResponses
        .map((item) =>
          Number(
            item.review?.[field]
          )
        )
        .filter(Number.isFinite);

    if (!values.length) {
      return 0;
    }

    return Math.round(
      values.reduce(
        (sum, value) =>
          sum + value,
        0
      ) / values.length
    );
  };

  const scores = {
    confidence:
      average("confidence"),

    clarity:
      average("clarity"),

    authenticity:
      average("authenticity"),

    leadership:
      average("leadership"),

    communication:
      average("communication"),
  };

  scores.overallScore = average(
    "overallScore"
  );

  const allStrengths =
    validResponses.flatMap(
      (item) =>
        item.review?.strengths || []
    );

  const allWeaknesses =
    validResponses.flatMap(
      (item) =>
        item.review?.weaknesses || []
    );

  const transcript = validResponses
    .map(
      (item, index) => `
QUESTION ${index + 1}:
${cleanString(item.question)}

ANSWER ${index + 1}:
${cleanString(item.answer)}

SCORE:
${item.review?.overallScore ?? 0}
`
    )
    .join("\n");

  const prompt = `
You are a senior university admissions interview coach.

Analyze the completed admissions interview for ${university}.

The student completed ${validResponses.length} of ${totalQuestions} questions.

INTERVIEW:

${transcript}

NUMERICAL PERFORMANCE:

Overall: ${scores.overallScore}
Confidence: ${scores.confidence}
Clarity: ${scores.clarity}
Authenticity: ${scores.authenticity}
Leadership: ${scores.leadership}
Communication: ${scores.communication}

Create a concise but meaningful final interview assessment.

Do not invent facts about the student.

Identify recurring patterns rather than simply repeating every individual answer.

Return ONLY valid JSON.

{
  "overallScore": number,
  "confidence": number,
  "clarity": number,
  "authenticity": number,
  "leadership": number,
  "communication": number,
  "strengths": ["..."],
  "weaknesses": ["..."],
  "feedback": "...",
  "recommendation": "...",
  "readiness": "Needs Practice | Developing | Strong | Excellent"
}
`;

  const finalSchema = {
    type: "object",
    properties: {
      overallScore: {
        type: "integer",
        minimum: 0,
        maximum: 100,
      },
      confidence: {
        type: "integer",
        minimum: 0,
        maximum: 100,
      },
      clarity: {
        type: "integer",
        minimum: 0,
        maximum: 100,
      },
      authenticity: {
        type: "integer",
        minimum: 0,
        maximum: 100,
      },
      leadership: {
        type: "integer",
        minimum: 0,
        maximum: 100,
      },
      communication: {
        type: "integer",
        minimum: 0,
        maximum: 100,
      },
      strengths: {
        type: "array",
        items: {
          type: "string",
        },
      },
      weaknesses: {
        type: "array",
        items: {
          type: "string",
        },
      },
      feedback: {
        type: "string",
      },
      recommendation: {
        type: "string",
      },
      readiness: {
        type: "string",
      },
    },
    required: [
      "overallScore",
      "confidence",
      "clarity",
      "authenticity",
      "leadership",
      "communication",
      "strengths",
      "weaknesses",
      "feedback",
      "recommendation",
      "readiness",
    ],
  };

  const response =
    await ai.models.generateContent({
      model: MODEL,

      contents: prompt,

      config: {
        responseMimeType:
          "application/json",

        responseSchema:
          finalSchema,

        temperature: 0.35,
      },
    });

  const text =
    extractText(response).trim();

  if (!text) {
    throw new Error(
      "Gemini returned an empty final summary."
    );
  }

  let parsed;

  try {
    parsed = JSON.parse(text);
  } catch (error) {
    console.error(
      "Invalid final Gemini JSON:",
      text
    );

    throw new Error(
      "AI returned an invalid final summary."
    );
  }

  return {
    overallScore: clampScore(
      parsed.overallScore
    ),

    confidence: clampScore(
      parsed.confidence
    ),

    clarity: clampScore(
      parsed.clarity
    ),

    authenticity: clampScore(
      parsed.authenticity
    ),

    leadership: clampScore(
      parsed.leadership
    ),

    communication: clampScore(
      parsed.communication
    ),

    strengths:
      cleanStringArray(
        parsed.strengths
      ),

    weaknesses:
      cleanStringArray(
        parsed.weaknesses
      ),

    feedback:
      cleanString(
        parsed.feedback
      ),

    recommendation:
      cleanString(
        parsed.recommendation
      ),

    readiness:
      cleanString(
        parsed.readiness
      ),
  };
}

module.exports = {
  evaluateInterview,
  generateFinalInterviewSummary,
};