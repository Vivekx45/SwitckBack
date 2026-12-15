const app = require('../apps/api/server');
const { connectDB, mongoose } = require('../packages/database');
let lastCleanup = 0;
let connection;
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.url.split('?')[0] === '/api/health' && !process.env.MONGO_URI)
    return res.status(503).json({ app: 'SwitchBack API', status: 'database_pending', dbConnected: false });
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    return res
      .status(503)
      .json({ message: 'Account services are temporarily unavailable. Please try again later.' });
  }
  if (mongoose.connection.readyState !== 1) {
    connection ||= connectDB(process.env.MONGO_URI).finally(() => {
      connection = null;
    });
    try {
      await connection;
    } catch (error) {
      // Log diagnostic codes only. Driver messages can contain connection details.
      const reasons = Array.from(error.reason?.servers?.values?.() || [], server =>
        server.error?.cause?.code || server.error?.code || server.error?.name || server.type
      )
      console.warn('Atlas connection failed', error.name, error.code, reasons)
      return res.status(503).json({ message: 'Database temporarily unavailable.' });
    }
  }
  if (Date.now() - lastCleanup > 60000) {
    lastCleanup = Date.now();
    await require('../apps/api/routes/account').retryDeletion();
  }
  return app(req, res);
};
