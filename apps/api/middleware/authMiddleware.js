const jwt = require('jsonwebtoken');
const { User } = require('../../../packages/database');

/**
 * Verifies JWT Bearer token and attaches req.user.
 */
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, token missing' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || user.deleting || (decoded.version ?? 0) !== user.sessionVersion) {
      return res.status(401).json({ message: 'User not found' });
    }

    if (user.onboardingCompleted) {
      try {
        await require('../services/planTransfer').resume(user);
      } catch {
        return res.status(503).json({ message: 'Plan transfer pending. Retry to resume.' });
      }
    }
    req.user = user;
    try {
      if (await require('../services/reliability').prepare(req, res)) next();
    } catch (e) {
      next(e);
    }
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = { protect };
