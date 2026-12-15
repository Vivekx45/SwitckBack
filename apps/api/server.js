require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, mongoose } = require('../../packages/database');
const { requireDB, notFound, errorHandler } = require('./middleware/errorMiddleware');
const { securityHeaders, createRateLimiter, requestLogger } = require('./middleware/securityMiddleware');

const authRoutes = require('./routes/authRoutes');
const onboardingRoutes = require('./routes/onboardingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const quizRoutes = require('./routes/quizRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const projectRoutes = require('./routes/projectRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const resumeRoutes = require('./routes/resumeRoutes');

const app = express();
if (process.env.VERCEL) app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// Core security, logging, rate limiting, and body parsing middleware
app.use(securityHeaders);
app.use(
  cors({
    origin: process.env.CLIENT_URL || (process.env.VERCEL ? false : 'http://localhost:5173'),
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(requestLogger);
app.use('/api', require('./services/rollout').pause);
app.use('/api', createRateLimiter({ windowMs: 60_000, max: 180 }));

// Health check (always available even while DB reconnects)
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? 'ok' : 'degraded',
    dbConnected: dbReady,
    app: 'Switchback API',
    timestamp: new Date().toISOString(),
  });
});

// Guard all DB-backed API routes
app.use('/api/auth', requireDB, authRoutes);
app.use('/api/onboarding', requireDB, onboardingRoutes);
app.use('/api/dashboard', requireDB, dashboardRoutes);
app.use('/api/quiz', requireDB, quizRoutes);
app.use('/api/roadmap', requireDB, roadmapRoutes);
app.use('/api/projects', requireDB, projectRoutes);
app.use('/api/interview', requireDB, interviewRoutes);
app.use('/api/resume', requireDB, resumeRoutes);

// In the Compose image the built React client shares the API's origin.
if (process.env.STATIC_DIR) {
  const path = require('node:path');
  const staticDir = path.resolve(process.env.STATIC_DIR);
  app.use(express.static(staticDir));
  app.get(['/', '/onboarding', '/dashboard'], (req, res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
  });
}

app.use('/api', requireDB, require('./routes/account'), require('./routes/learning'));
app.use('/api', requireDB, require('./routes/planner'));
app.use('/api', requireDB, require('./routes/practice'));
app.use('/api', requireDB, require('./routes/employment'));
app.use('/api', requireDB, require('./routes/community'));
// 404 & Global Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;
if (require.main === module) {
  const started = new Date();
  // Start server immediately and connect/auto-retry MongoDB Atlas
  app.listen(PORT, process.env.HOST, () => {
    console.log(`Switchback Backend running on http://localhost:${PORT}`);
  });

  async function initDatabaseWithRetry() {
    try {
      await connectDB(process.env.MONGO_URI);
      const { disabled } = require('./services/rollout');
      if (!disabled(2) && !disabled(7)) require('./services/reminders').start();
      if (disabled(3) || disabled(8)) return;
      require('./routes/practice').startReviews();
      require('./routes/practice')
        .resume(started)
        .catch(() => console.warn('Could not recover interrupted submissions'));
    } catch (err) {
      console.error('MongoDB Atlas connection failed:', err.message);
      console.error(
        'ACTION REQUIRED: In MongoDB Atlas -> Network Access, add 0.0.0.0/0 (Allow Access from Anywhere). Retrying in 5s...',
      );
      setTimeout(initDatabaseWithRetry, 5000);
    }
  }

  initDatabaseWithRetry();

  // Prevent process crashes on unhandled rejections/exceptions
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Promise Rejection:', reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
  });
}
