const { connectDB, mongoose } = require('./db');
const User = require('./models/User');
const Profile = require('./models/Profile');
const CareerPlan = require('./models/CareerPlan');
const SkillQuiz = require('./models/SkillQuiz');
const RoadmapTask = require('./models/RoadmapTask');
const ActivityLog = require('./models/ActivityLog');
const LearningRoadmap = require('./models/LearningRoadmap');
const ProjectItem = require('./models/ProjectItem');
const InterviewSession = require('./models/InterviewSession');
const ResumeReport = require('./models/ResumeReport');

module.exports = {
  connectDB,
  mongoose,
  User,
  Profile,
  CareerPlan,
  SkillQuiz,
  RoadmapTask,
  ActivityLog,
  LearningRoadmap,
  ProjectItem,
  InterviewSession,
  ResumeReport,
};
