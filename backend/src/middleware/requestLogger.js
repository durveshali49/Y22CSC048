const Log = require('logging-middleware');
module.exports = function requestLogger(req, res, next) {
  const token = process.env.TOKEN;
  const start = Date.now();
  Log('backend', 'info', 'middleware', `Incoming ${req.method} ${req.originalUrl}`, token);
  res.on('finish', () => {
    const ms = Date.now() - start;
    Log('backend', 'info', 'middleware', `Completed ${req.method} ${req.originalUrl} -> ${res.statusCode} in ${ms}ms`, token);
  });
  next();
};
