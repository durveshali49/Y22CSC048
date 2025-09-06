// LoggingMiddleware/web.js (ESM for frontend)
import axios from 'axios';

const Log = async (stack, level, pkg, message, token) => {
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
};

export default Log;
