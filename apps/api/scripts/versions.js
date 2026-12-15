// Dry-run by default. Record only identifiers and newly assigned version fields.
const db = require('../../../packages/database');
const fs = require('node:fs');
const readline = require('node:readline');
const models = [
  db.Profile,
  db.RoadmapTask,
  db.ProjectItem,
  db.LearningRoadmap,
  db.SkillQuiz,
  db.InterviewSession,
  db.ResumeReport,
];
const field = (M) => (M === db.Profile ? 'activeVersion' : 'planVersion');
async function migrate(mode = 'dry-run', path) {
  if (!['dry-run', 'apply', 'rollback'].includes(mode)) throw Error('Use dry-run, apply or rollback');
  const stats = { candidates: 0, changed: 0, skipped: 0 };
  if (mode === 'rollback') {
    for await (const line of readline.createInterface({ input: fs.createReadStream(path) })) {
      const row = JSON.parse(line);
      const M = models.find((m) => m.modelName === row.model);
      if (!M || row.database !== db.mongoose.connection.name || typeof row.version !== 'string')
        throw Error('Invalid rollback file');
      const f = field(M);
      const result = await M.updateOne(
        { _id: row.id, userId: row.owner, [f]: row.version, updatedAt: row.updatedAt || null },
        { $unset: { [f]: 1 } },
        { timestamps: false },
      );
      stats.candidates++;
      stats.changed += result.modifiedCount;
      stats.skipped += 1 - result.modifiedCount;
    }
    return stats;
  }
  const fd = mode === 'apply' ? fs.openSync(path, 'wx', 0o600) : null;
  try {
    for (const M of models) {
      const f = field(M);
      for await (const row of M.find({ [f]: { $exists: false } })
        .select('userId updatedAt createdAt')
        .lean()
        .cursor({ batchSize: 100 })) {
        const profile = await db.Profile.findOne({ userId: row.userId }).select('activeVersion').lean();
        if (!profile || !(await db.User.exists({ _id: row.userId }))) {
          stats.skipped++;
          continue;
        }
        // Do not assign unverifiable historical results to a later plan.
        const historical = [db.SkillQuiz, db.InterviewSession, db.ResumeReport].includes(M);
        const version =
          historical && profile.activeVersion && profile.activeVersion !== 'initial'
            ? 'legacy'
            : profile.activeVersion || 'initial';
        stats.candidates++;
        if (fd === null) continue;
        fs.writeSync(
          fd,
          JSON.stringify({
            database: db.mongoose.connection.name,
            model: M.modelName,
            id: row._id,
            owner: row.userId,
            version,
            updatedAt: row.updatedAt,
          }) + '\n',
        );
        fs.fsyncSync(fd);
        const result = await M.updateOne(
          { _id: row._id, userId: row.userId, [f]: { $exists: false }, updatedAt: row.updatedAt || null },
          { $set: { [f]: version } },
          { timestamps: false },
        );
        stats.changed += result.modifiedCount;
        stats.skipped += 1 - result.modifiedCount;
      }
    }
  } finally {
    if (fd !== null) fs.closeSync(fd);
  }
  return stats;
}
module.exports = migrate;
if (require.main === module) {
  db.mongoose
    .connect(process.env.MONGO_URI, { autoIndex: false, autoCreate: false })
    .then(() => migrate(...process.argv.slice(2)))
    .then(console.log)
    .catch((e) => {
      console.error('Migration failed', e.name);
      process.exitCode = 1;
    })
    .finally(() => db.mongoose.disconnect());
}
