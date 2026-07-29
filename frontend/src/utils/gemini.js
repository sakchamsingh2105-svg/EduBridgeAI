const generateWithRetry = require("../utils/gemini");

async function generateWithRetry(prompt, retries = 3) {
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`🤖 Gemini Attempt ${attempt}/${retries}`);

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          responseMimeType: "application/json",
        },
        contents: prompt,
      });

      return response;

    } catch (err) {
      lastError = err;

      console.log("Gemini Error:", err.status || err.message);

      // Retry only if Gemini is overloaded
      if (err.status !== 503) {
        throw err;
      }

      const wait = attempt * 3000;

      console.log(`Retrying in ${wait / 1000} seconds...`);

      await new Promise((resolve) =>
        setTimeout(resolve, wait)
      );
    }
  }

  throw lastError;
}

module.exports = generateWithRetry;