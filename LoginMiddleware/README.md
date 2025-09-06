    # LoggingMiddleware (reusable)

Contains two entry points:
- CommonJS: require('logging-middleware') -> index.js
- ESM/web: import Log from 'logging-middleware/web' -> web.js

Call: Log(stack, level, package, message, token)

Replace token with the access_token from /auth.
