const express = require("express");
const router = express.Router();

const generateWithRetry = require("../utils/gemini");

// ============================================================
// FIREBASE ADMIN
// ============================================================

const {
  getFirestore,
  FieldValue,
} = require("firebase-admin/firestore");

const firestore = getFirestore();

// ============================================================
// CREATE ADMISSION PREDICTOR NOTIFICATION
// ============================================================

async function createAdmissionPredictionNotification({
  uid,
  overallScore,
  strongestUniversity,
}) {
  if (!uid) {
    console.warn(
      "⚠️ No user ID supplied. Admission prediction notification was not created."
    );

    return;
  }

  try {
    const notificationRef = firestore
      .collection("users")
      .doc(uid)
      .collection("notifications")
      .doc();

    const score =
      typeof overallScore === "number"
        ? overallScore
        : Number(overallScore) || 0;

    const university =
      strongestUniversity ||
      "your strongest university match";

    await notificationRef.set({
      title: "Admission Prediction Complete",

      description:
        `Your AI admission prediction has been completed. ` +
        `Your application preparedness score is ${score}/100, ` +
        `with ${university} currently showing as your strongest university match.`,

      category: "Admission Predictor",

      icon: "🎯",

      color: "bg-purple-500",

      priority: "info",

      link: "/admission-predictor",

      read: false,

      createdAt:
        FieldValue.serverTimestamp(),
    });

    console.log(
      `🔔 Admission prediction notification created for user ${uid}`
    );
  } catch (error) {
    console.error(
      "❌ Failed to create admission prediction notification:"
    );

    console.error(error);
  }
}

// ============================================================
// SAFE SCORE
// ============================================================

function safeScore(value, fallback = 0) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(number)
    )
  );
}

// ============================================================
// SAFE STRING
// ============================================================

function safeString(value, fallback = "") {
  if (
    typeof value !== "string"
  ) {
    return fallback;
  }

  const cleaned =
    value.trim();

  return cleaned || fallback;
}

// ============================================================
// SAFE ARRAY
// ============================================================

function safeArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item) =>
        typeof item === "string" &&
        item.trim() !== ""
    )
    .map(
      (item) =>
        item.trim()
    );
}

// ============================================================
// CLEAN GEMINI RESPONSE
// ============================================================

function cleanGeminiResponse(response) {
  let text =
    typeof response === "string"
      ? response
      : response?.text || response;

  if (
    typeof text !== "string"
  ) {
    return "";
  }

  text = text.trim();

  // ----------------------------------------------------------
  // Remove markdown fences
  // ----------------------------------------------------------

  text = text.replace(
    /^```json\s*/i,
    ""
  );

  text = text.replace(
    /^```\s*/i,
    ""
  );

  text = text.replace(
    /\s*```$/i,
    ""
  );

  text = text.trim();

  // ----------------------------------------------------------
  // Extract JSON object if Gemini added surrounding text
  // ----------------------------------------------------------

  const firstBrace =
    text.indexOf("{");

  const lastBrace =
    text.lastIndexOf("}");

  if (
    firstBrace !== -1 &&
    lastBrace !== -1 &&
    lastBrace > firstBrace
  ) {
    text = text.slice(
      firstBrace,
      lastBrace + 1
    );
  }

  return text.trim();
}

// ============================================================
// NORMALIZE UNIVERSITY SCORES
// ============================================================

function normalizeUniversityScores(
  universities
) {
  const allowedUniversities = [
    "MIT",
    "Harvard",
    "Stanford",
    "Princeton",
    "Cornell",
    "UIUC",
    "GeorgiaTech",
  ];

  const result = {};

  allowedUniversities.forEach(
    (university) => {
      result[university] =
        safeScore(
          universities?.[university],
          null
        );
    }
  );

  return result;
}

// ============================================================
// FIND STRONGEST UNIVERSITY
// ============================================================

function findStrongestUniversity(
  universityScores
) {
  const entries =
    Object.entries(
      universityScores
    ).filter(
      ([, score]) =>
        Number.isFinite(
          Number(score)
        )
    );

  if (!entries.length) {
    return "";
  }

  entries.sort(
    (a, b) =>
      Number(b[1]) -
      Number(a[1])
  );

  return entries[0][0];
}

// ============================================================
// ADMISSION PREDICTOR
// ============================================================

router.post(
  "/",
  async (req, res) => {
    try {
      console.log(
        "================================="
      );

      console.log(
        "# POST /admission-predictor"
      );

      console.log(
        "================================="
      );

      const {
        profile,
        essays = [],
        resumes = [],
        applications = [],
        uid,
      } = req.body;

      // ======================================================
      // VALIDATION
      // ======================================================

      if (!profile) {
        return res.status(400).json({
          success: false,
          error:
            "Student profile is required.",
        });
      }

      console.log(
        "📊 Profile received"
      );

      console.log(
        "📄 Essays:",
        Array.isArray(essays)
          ? essays.length
          : 0
      );

      console.log(
        "📑 Resumes:",
        Array.isArray(resumes)
          ? resumes.length
          : 0
      );

      console.log(
        "🎓 Applications:",
        Array.isArray(applications)
          ? applications.length
          : 0
      );

      if (uid) {
        console.log(
          `👤 Admission prediction requested by user: ${uid}`
        );
      } else {
        console.warn(
          "⚠️ No UID received. Notification cannot be created."
        );
      }

      // ======================================================
      // NORMALIZE INPUT ARRAYS
      // ======================================================

      const safeEssays =
        Array.isArray(essays)
          ? essays
          : [];

      const safeResumes =
        Array.isArray(resumes)
          ? resumes
          : [];

      const safeApplications =
        Array.isArray(applications)
          ? applications
          : [];

      // ======================================================
      // GEMINI PROMPT
      // ======================================================

      const prompt = `
You are an expert US college admissions consultant evaluating
a student who may apply to selective US universities.

Your task is to produce ONE coherent admission-readiness report.

The report must be realistic, internally consistent, evidence-based,
and useful to the student.

============================================================
CORE PRINCIPLES
============================================================

1. Use ONLY the information supplied in:
   - student profile
   - essay history
   - resume history
   - application history

2. Do NOT invent:
   - awards
   - research
   - internships
   - publications
   - leadership positions
   - competitions
   - volunteer work
   - projects
   - grades
   - test scores
   - achievements

3. If information is missing, explicitly treat it as missing.

4. Do not assume that a student has done something merely because
   it would be helpful for their application.

5. MIT, Harvard, Stanford and Princeton are extraordinarily selective.
   Cornell, UIUC and Georgia Tech are also highly competitive,
   particularly for strong technical applicants.

6. The overallScore is NOT an admission probability.

7. overallScore means:
   "How prepared and competitive is this application profile
    RIGHT NOW?"

8. University scores are estimated competitiveness indicators,
   NOT actual admission probabilities.

9. A university score must reflect the student's supplied profile,
   not a generic ranking of the university.

10. A very strong academic profile does not automatically mean
    admission is likely.

11. Do not treat financial background as an automatic advantage
    or disadvantage.

============================================================
REPORT LOGIC
============================================================

The report should answer these questions in order:

A. How prepared is the student overall?

B. WHY did the student receive that score?

C. What are the strongest parts of the application?

D. What are the biggest weaknesses or risks?

E. What meaningful opportunities are currently missing?

F. How competitive is the student for each university?

G. What should the student work on FIRST?

H. What should they work on AFTER that?

I. What should their next 12 months look like?

J. What is the realistic bottom-line assessment?

============================================================
OVERALL SCORE
============================================================

Calculate overallScore from the evidence available.

Consider approximately:

- Academics and testing: 35%
- Essays: 20%
- Resume / activities: 20%
- Application execution: 15%
- Evidence of sustained initiative / impact: 10%

These are guidelines, not mechanical formulas.

Do NOT award points for information that is missing.

The final score must be between 0 and 100.

============================================================
UNIVERSITY SCORES
============================================================

Provide a score from 0 to 100 for each:

- MIT
- Harvard
- Stanford
- Princeton
- Cornell
- UIUC
- GeorgiaTech

Interpret these as:

90-100 = exceptionally competitive profile
80-89  = highly competitive profile
70-79  = competitive but significant uncertainty remains
60-69  = meaningful reach
40-59  = high reach
0-39   = profile currently needs substantial strengthening

These are NOT percentages of admission.

The scores should differ based on the supplied evidence and
the student's intended major.

Do not simply copy the overallScore into every university.

============================================================
STRENGTHS
============================================================

Return 3-5 specific strengths.

Each strength must refer to evidence actually present
in the supplied profile.

Bad:
"Strong leadership"

unless leadership was actually supplied.

Good:
"Your SAT score is a strong academic signal for the universities
on your list."

============================================================
WEAKNESSES
============================================================

Return 3-5 specific weaknesses.

Each should identify something concrete that can be improved.

Avoid vague statements such as:

"Work harder."

Instead explain:

- what is missing
- why it matters
- what the student should do about it

============================================================
MISSING OPPORTUNITIES
============================================================

Return 3-5 meaningful opportunities.

These are NOT random extracurricular suggestions.

They should be opportunities that logically fit the student's
existing interests, intended major, goals, and current profile.

For example, if the student is interested in computer science,
suggesting a meaningful technical project may make sense.

But do NOT claim that the student already has such a project.

============================================================
ROADMAP
============================================================

Return EXACTLY 12 roadmap items.

The roadmap must form ONE logical sequence.

Each item should be one concrete action for roughly one month.

The 12 steps must progress naturally:

1. establish priorities
2. address the most important weakness
3. develop meaningful academic/technical evidence
4. deepen existing activities
5. demonstrate measurable impact
6. strengthen writing
7. improve resume evidence
8. refine university strategy
9. prepare application materials
10. review gaps
11. finalize application strategy
12. complete final quality check

Do NOT repeat the same recommendation twelve times.

Do NOT make all twelve steps generic.

Each roadmap item should be practical and specific to
the student's profile.

============================================================
FINAL VERDICT
============================================================

Write ONE coherent final assessment.

It must connect:

- the overall score
- strongest evidence
- biggest weaknesses
- university competitiveness
- most important next steps

It should read like an admissions counselor's conclusion,
not like a collection of unrelated sentences.

Be realistic.

Never guarantee admission.

============================================================
OUTPUT FORMAT
============================================================

Return ONLY valid JSON.

Do NOT use markdown.

Do NOT use code fences.

Do NOT include any explanation outside the JSON.

Use EXACTLY this structure:

{
  "overallScore": 0,

  "universities": {
    "MIT": 0,
    "Harvard": 0,
    "Stanford": 0,
    "Princeton": 0,
    "Cornell": 0,
    "UIUC": 0,
    "GeorgiaTech": 0
  },

  "strengths": [
    "",
    "",
    ""
  ],

  "weaknesses": [
    "",
    "",
    ""
  ],

  "missingActivities": [
    "",
    "",
    ""
  ],

  "roadmap": [
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    ""
  ],

  "finalVerdict": ""
}

============================================================
STUDENT PROFILE
============================================================

${JSON.stringify(
  profile,
  null,
  2
)}

============================================================
ESSAY REVIEWS
============================================================

${JSON.stringify(
  safeEssays,
  null,
  2
)}

============================================================
RESUME REVIEWS
============================================================

${JSON.stringify(
  safeResumes,
  null,
  2
)}

============================================================
APPLICATION HISTORY
============================================================

${JSON.stringify(
  safeApplications,
  null,
  2
)}
`;

      // ======================================================
      // SEND TO GEMINI
      // ======================================================

      console.log(
        "🤖 Generating AI admission prediction..."
      );

      const response =
        await generateWithRetry(
          prompt
        );

      console.log(
        "✅ Gemini Response Received"
      );

      // ======================================================
      // EXTRACT GEMINI TEXT
      // ======================================================

      let aiText = "";

      if (
        typeof response ===
        "string"
      ) {
        aiText =
          response;
      } else if (
        typeof response?.text ===
        "string"
      ) {
        aiText =
          response.text;
      } else if (
        typeof response?.text ===
        "function"
      ) {
        aiText =
          response.text();
      } else if (
        response?.candidates?.length
      ) {
        const parts =
          response
            .candidates[0]
            ?.content
            ?.parts || [];

        aiText =
          parts
            .map(
              (part) =>
                part?.text || ""
            )
            .join("");
      }

      if (
        !aiText &&
        response?.response
      ) {
        if (
          typeof response.response ===
          "string"
        ) {
          aiText =
            response.response;
        } else if (
          typeof response.response.text ===
          "string"
        ) {
          aiText =
            response.response.text;
        } else if (
          typeof response.response.text ===
          "function"
        ) {
          aiText =
            response.response.text();
        }
      }

      // ======================================================
      // EMPTY RESPONSE
      // ======================================================

      if (
        !aiText ||
        typeof aiText !==
          "string" ||
        aiText.trim() === ""
      ) {
        console.error(
          "❌ Gemini returned an empty response."
        );

        try {
          console.error(
            JSON.stringify(
              response,
              null,
              2
            )
          );
        } catch (debugError) {
          console.error(
            "Could not stringify Gemini response."
          );
        }

        return res.status(500).json({
          success: false,

          error:
            "Gemini returned an empty response.",
        });
      }

      console.log(
        "🧠 Gemini text received:",
        aiText.length,
        "characters"
      );

      // ======================================================
      // CLEAN JSON
      // ======================================================

      aiText =
        cleanGeminiResponse(
          aiText
        );

      // ======================================================
      // PARSE JSON
      // ======================================================

      let parsed;

      try {
        parsed =
          JSON.parse(aiText);
      } catch (error) {
        console.error(
          "❌ Gemini returned invalid JSON."
        );

        console.error(
          "TEXT RECEIVED:"
        );

        console.error(
          aiText
        );

        return res.status(500).json({
          success: false,

          error:
            "Unable to parse admission prediction.",
        });
      }

      // ======================================================
      // VALIDATE ROOT OBJECT
      // ======================================================

      if (
        !parsed ||
        typeof parsed !==
          "object"
      ) {
        return res.status(500).json({
          success: false,

          error:
            "AI returned an invalid admission prediction structure.",
        });
      }

      // ======================================================
      // NORMALIZE OVERALL SCORE
      // ======================================================

      parsed.overallScore =
        safeScore(
          parsed.overallScore,
          0
        );

      // ======================================================
      // NORMALIZE UNIVERSITY SCORES
      // ======================================================

      parsed.universities =
        normalizeUniversityScores(
          parsed.universities
        );

      // ======================================================
      // NORMALIZE ARRAYS
      // ======================================================

      parsed.strengths =
        safeArray(
          parsed.strengths
        );

      parsed.weaknesses =
        safeArray(
          parsed.weaknesses
        );

      parsed.missingActivities =
        safeArray(
          parsed.missingActivities
        );

      parsed.roadmap =
        safeArray(
          parsed.roadmap
        );

      // ======================================================
      // ENFORCE EXACTLY 12 ROADMAP ITEMS
      // ======================================================

      if (
        parsed.roadmap.length >
        12
      ) {
        parsed.roadmap =
          parsed.roadmap.slice(
            0,
            12
          );
      }

      if (
        parsed.roadmap.length <
        12
      ) {
        const fallbackRoadmap = [
          "Review your current profile and identify the two highest-impact areas that need improvement.",
          "Strengthen the weakest academic or testing component shown in your current profile.",
          "Deepen one meaningful activity connected to your intended field of study.",
          "Build measurable evidence of initiative, impact, or sustained involvement.",
          "Strengthen your technical or academic portfolio with a meaningful project, where appropriate.",
          "Review your essay strategy and strengthen specificity, reflection, and personal voice.",
          "Update your resume so your strongest accomplishments and measurable impact are clearly presented.",
          "Review your university list and make sure it contains an appropriate balance of reach and target options.",
          "Identify any remaining application requirements and begin preparing them systematically.",
          "Reassess the major weaknesses in your profile after making substantive progress.",
          "Finalize your application strategy and ensure every major component tells a consistent story.",
          "Complete a final quality review of your academics, activities, essays, resume, and application execution.",
        ];

        for (
          let index =
            parsed.roadmap.length;
          index < 12;
          index += 1
        ) {
          parsed.roadmap.push(
            fallbackRoadmap[index]
          );
        }
      }

      // ======================================================
      // NORMALIZE FINAL VERDICT
      // ======================================================

      parsed.finalVerdict =
        safeString(
          parsed.finalVerdict,
          "Your profile shows a combination of strengths and areas that still need development. Focus first on the highest-impact weaknesses, deepen meaningful evidence of your interests, and continue strengthening your application before submission."
        );

      // ======================================================
      // CHECK FOR COMPLETELY EMPTY AI ANALYSIS
      // ======================================================

      const hasMeaningfulAnalysis =
        parsed.strengths.length > 0 ||
        parsed.weaknesses.length > 0 ||
        parsed.missingActivities.length > 0 ||
        parsed.finalVerdict.trim() !== "";

      if (
        !hasMeaningfulAnalysis
      ) {
        return res.status(502).json({
          success: false,

          error:
            "The AI returned an incomplete admission assessment. Please try again.",
        });
      }

      // ======================================================
      // DETERMINE STRONGEST UNIVERSITY
      // ======================================================

      const strongestUniversity =
        findStrongestUniversity(
          parsed.universities
        );

      // ======================================================
      // FINAL LOGS
      // ======================================================

      console.log(
        "================================="
      );

      console.log(
        "✅ Admission prediction generated"
      );

      console.log(
        `🎯 Overall readiness: ${parsed.overallScore}/100`
      );

      console.log(
        "🎓 University scores:",
        parsed.universities
      );

      console.log(
        `🏆 Strongest university match: ${
          strongestUniversity ||
          "None"
        }`
      );

      console.log(
        `💪 Strengths: ${parsed.strengths.length}`
      );

      console.log(
        `⚠️ Weaknesses: ${parsed.weaknesses.length}`
      );

      console.log(
        `🎯 Missing opportunities: ${parsed.missingActivities.length}`
      );

      console.log(
        `🗺️ Roadmap items: ${parsed.roadmap.length}`
      );

      console.log(
        "================================="
      );

      // ======================================================
      // CREATE NOTIFICATION
      // ======================================================

      createAdmissionPredictionNotification({
        uid,

        overallScore:
          parsed.overallScore,

        strongestUniversity,
      }).catch(
        (notificationError) => {
          console.error(
            "❌ Admission prediction notification error:",
            notificationError
          );
        }
      );

      // ======================================================
      // RETURN RESULT
      // ======================================================

      return res.status(200).json({
        success: true,

        overallScore:
          parsed.overallScore,

        universities:
          parsed.universities,

        strengths:
          parsed.strengths,

        weaknesses:
          parsed.weaknesses,

        missingActivities:
          parsed.missingActivities,

        roadmap:
          parsed.roadmap,

        finalVerdict:
          parsed.finalVerdict,
      });

    } catch (error) {
      console.error(
        "================================="
      );

      console.error(
        "❌ ADMISSION PREDICTOR ERROR"
      );

      console.error(
        "================================="
      );

      console.error(
        error
      );

      return res.status(500).json({
        success: false,

        error:
          error.message ||
          "Admission prediction failed.",
      });
    }
  }
);

// ============================================================
// EXPORT
// ============================================================

module.exports = router;