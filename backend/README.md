    # BackendAssignment (URL Shortener)

## Setup

1. Replace TOKEN in `.env` with the access_token you got from the test server /auth.
2. Install dependencies and run:
   ```bash
   cd BackendAssignment
   npm install
   npm start
   ```
3. The backend listens on PORT from `.env` (default 5000).

## Important routes
- POST /shorturls            (create short URL)
- GET  /shorturls            (list all short URLs)
- GET  /shorturls/:code      (stats for shortcode)
- GET  /:code                (redirect)
