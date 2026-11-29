require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('../Database');
const authRoutes = require('./routes/authRoutes');
const onboardingRoutes = require('./routes/onboardingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const quizRoutes = require('./routes/quizRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const projectRoutes = require('./routes/projectRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const resumeRoutes = require('./routes/resumeRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Switchback API', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/resume', resumeRoutes);

// Start server immediately and connect/auto-retry MongoDB Atlas
app.listen(PORT, () => {
  console.log(`Switchback Backend running on http://localhost:${PORT}`);
});

async function initDatabaseWithRetry() {
  try {
    await connectDB(process.env.MONGO_URI);
  } catch (err) {
    console.error('MongoDB Atlas connection failed:', err.message);
    console.error(
      'ACTION REQUIRED: In MongoDB Atlas -> Network Access, add 0.0.0.0/0 (Allow Access from Anywhere) if your IP changed. Retrying in 5s...'
    );
    setTimeout(initDatabaseWithRetry, 5000);
  }
}

initDatabaseWithRetry();
