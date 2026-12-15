const gemini = require('../config/gemini');

const { mongoose } = require('../../../packages/database');
const Daily = mongoose.model(
  'ProviderDaily',
  new mongoose.Schema({ _id: String, calls: Number, failed: Number, fallback: Number }),
);
async function record(outcome) {
  if (mongoose.connection.readyState !== 1 || require('./rollout').disabled(10)) return;
  try {
    await Daily.updateOne(
      { _id: new Date().toISOString().slice(0, 10) },
      { $inc: { calls: 1, ...(outcome ? { [outcome]: 1 } : {}) } },
      { upsert: true },
    );
  } catch {
    console.warn('Provider statistics unavailable');
  }
}
async function totals() {
  const days = await Daily.find().sort({ _id: -1 }).limit(30).lean();
  return days.reduce(
    (v, d) => ({
      days,
      since: d._id,
      calls: v.calls + d.calls,
      failed: v.failed + (d.failed || 0),
      fallback: v.fallback + (d.fallback || 0),
    }),
    { days, since: new Date(), calls: 0, failed: 0, fallback: 0 },
  );
}
async function callGeminiJSON(...args) {
  try {
    const result = await gemini.callGeminiJSON(...args);
    await record(result.isFallback ? 'fallback' : null);
    return result;
  } catch (error) {
    await record('failed');
    throw error;
  }
}
module.exports = { callGeminiJSON, totals };
