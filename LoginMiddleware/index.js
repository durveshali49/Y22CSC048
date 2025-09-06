// LoggingMiddleware/index.js (CommonJS for Node.js)
const axios = require('axios');

async function Log(stack, level, pkg, message, token) {
  try {
    if (!token) return;
    await axios.post('http://20.244.56.144/evaluation-service/logs', {
      stack, level, package: pkg, message
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch (err) {
    // swallow errors
  }
}

module.exports = Log;
