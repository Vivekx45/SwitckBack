const { connectDB, mongoose } = require('./db');
const User = require('./models/User');
const Profile = require('./models/Profile');
const CareerPlan = require('./models/CareerPlan');
const SkillQuiz = require('./models/SkillQuiz');
const RoadmapTask = require('./models/RoadmapTask');
const ActivityLog = require('./models/ActivityLog');

module.exports = {
  connectDB,
  mongoose,
  User,
  Profile,
  CareerPlan,
  SkillQuiz,
  RoadmapTask,
  ActivityLog,
};
