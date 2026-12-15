// Keep reads and account removal available while a feature is paused.
const routes = [
  [1, /^\/(profile|plans|quiz|roadmap|onboarding|dashboard\/select-role)/],
  [2, /^\/(dashboard\/(tasks|mentor-chat)|mentor\/memory|learning|reminders)/],
  [3, /^\/(practice|portfolio|projects)/],
  [4, /^\/(jobs|applications|resume|interview)/],
  [5, /^\/(admin|shares|mentor\/reviews|groups|organizations|drives)/],
];
function disabled(n) {
  return (process.env.PAUSE_PHASES || '').split(',').map(Number).includes(n);
}
function pause(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const path = req.path.replace(/^\/api/, '');
  if (
    (req.method === 'DELETE' && /^\/(shares|portfolio|account|mentor\/memory)/.test(path)) ||
    (path.endsWith('/consent') && req.body?.consent === false)
  )
    return next();
  if (disabled(6) && /^\/(quiz|dashboard\/select-role)/.test(path))
    return res.status(503).json({ message: 'Assessment updates paused.' });
  const phase = routes.find(([, pattern]) => pattern.test(path))?.[0];
  const extra = /^\/plans/.test(path)
    ? 6
    : /^\/(learning|dashboard\/tasks|reminders)/.test(path)
      ? 7
      : /^\/(practice|projects)/.test(path)
        ? 8
        : /^\/(applications|jobs|interview|resume)/.test(path)
          ? 9
          : /^\/(admin|organizations|shares|groups|drives|mentor\/reviews)/.test(path)
            ? 10
            : null;
  if ((phase && disabled(phase)) || (extra && disabled(extra)))
    return res.status(503).json({ message: 'Updates for this feature are temporarily paused.' });
  next();
}
module.exports = { pause, disabled };
