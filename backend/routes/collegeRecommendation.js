const express = require("express");
const router = express.Router();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

router.post("/", async (req, res) => {
  try {
    const { profile } = req.body;

    const prompt = `
You are an expert Ivy League admissions counselor with 20+ years of experience helping international students gain admission to Top 50 US universities.

Create a PREMIUM admissions report.

The output MUST be clean Markdown.

DO NOT write long paragraphs.

Write short sections with bullet points.

Leave blank lines between every section.

--------------------------------------------------------
STUDENT PROFILE
--------------------------------------------------------

Name: ${profile?.fullName || "Unknown"}

Country: ${profile?.country || "Unknown"}

Major: ${profile?.major || "Unknown"}

Academic Percentage: ${profile?.percentage || "Unknown"}

SAT: ${profile?.sat || "Not Provided"}

Dream University: ${profile?.dreamUniversity || "Unknown"}

Extracurricular Activities:

${profile?.extracurriculars || "None"}

--------------------------------------------------------

# 🎯 Overall Profile Assessment

Give a concise evaluation.

### Strengths

- point
- point
- point

### Weaknesses

- point
- point
- point

### Overall Competitiveness

Write ONLY 2 short paragraphs.

---

# 🔥 Reach Universities

Recommend EXACTLY THREE universities.

For EVERY university use THIS EXACT FORMAT.

## University Name

⭐ **Fit Score:** XX/100

📊 **Acceptance Rate:** XX%

💡 **Why this university**

- point
- point
- point

💵 **Estimated Annual Cost**

$XX,XXX

🎓 **Scholarship Opportunity**

Excellent / High / Moderate / Low

📈 **Admission Difficulty**

Very High / High / Moderate

📅 **Application Deadline**

Month Day, Year

🌐 **Official Website**

https://....

---

Repeat this EXACT format for all 3 reach universities.

---

# ✅ Target Universities

Recommend EXACTLY THREE universities.

Use the EXACT SAME formatting.

---

# 🟢 Safety Universities

Recommend EXACTLY THREE universities.

Use the EXACT SAME formatting.

---

# 💰 Scholarships You Should Consider

Recommend EXACTLY FIVE scholarships.

For EACH scholarship use:

## Scholarship Name

💲 Award Amount

Eligible Students

Application Deadline

Official Website

Why it matches this student

---

# 📈 Personalized Action Plan

Give EIGHT personalized recommendations.

Number them.

1.
2.
3.
4.
5.
6.
7.
8.

---

# 🏆 Best Overall Match

Recommend ONE university.

Include

⭐ Why it is the best fit

📊 Estimated Admission Chance

🎯 Why you selected it

---

IMPORTANT RULES

✔ Return ONLY Markdown.

✔ Never invent achievements.

✔ Never mention activities the student didn't provide.

✔ Keep paragraphs short.

✔ Use bullet points wherever possible.

✔ Add blank lines between sections.

✔ Be realistic.

✔ Do NOT recommend impossible universities only.

✔ Include ambitious AND realistic options.

✔ Use real acceptance rates.

✔ Use real application deadlines.

✔ Use real scholarship names.

✔ Use real official university websites.

✔ Use emojis exactly as shown.

`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({
      recommendations: response.text,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      recommendations: "Unable to generate recommendations.",
      error: error.message,
    });

  }
});

module.exports = router;