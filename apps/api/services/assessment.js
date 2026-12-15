const gemini = require('../config/gemini');

// Process-local service health. Never collect prompts, answers, or account identifiers.
const usage = { since: new Date(), calls: 0, fallback: 0, failed: 0 };
async function callGeminiJSON(...args) {
  usage.calls++;
  try {
    const result = await gemini.callGeminiJSON(...args);
    if (result.isFallback) usage.fallback++;
    return result;
  } catch (error) {
    usage.failed++;
    throw error;
  }
}
module.exports = { callGeminiJSON, usage };
