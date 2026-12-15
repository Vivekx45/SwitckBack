const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
function getGenAI() {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
}

/**
 * Strips markdown code fences and safely parses JSON from Gemini output.
 */
function parseSafeJSON(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty AI response');
  }
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Calls Gemini with strict JSON mode, automatic 1-time retry, and graceful fallback.
 * @param {string} prompt
 * @param {object} fallbackData
 * @param {string[]} requiredKeys
 */
async function callGeminiJSON(prompt, fallbackData, requiredKeys = []) {
  const client = getGenAI();
  if (!client) {
    return { ...fallbackData, isFallback: true };
  }

  const model = client.getGenerativeModel({
    model: 'gemini-flash-lite-latest',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.4,
    },
  });

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await Promise.race([
        model.generateContent(prompt),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Gemini request timed out after 30s')), 30000)
        ),
      ]);
      const text = result.response.text();
      const parsed = parseSafeJSON(text);

      const hasAllKeys = requiredKeys.every((k) =>
        Object.prototype.hasOwnProperty.call(parsed, k)
      );
      if (!hasAllKeys) {
        throw new Error(`Missing required keys: ${requiredKeys.join(', ')}`);
      }
      return { ...parsed, isFallback: false };
    } catch (err) {
      console.warn(`Gemini JSON attempt ${attempt} failed:`, err.message);
      if (attempt === 2) {
        return { ...fallbackData, isFallback: true };
      }
    }
  }
  return { ...fallbackData, isFallback: true };
}

module.exports = { callGeminiJSON, getGenAI };
