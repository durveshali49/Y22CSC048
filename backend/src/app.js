const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
dotenv.config();
const requestLogger = require('./middleware/requestLogger');
const shortRoutes = require('./routes/shorturl');
const Log = require('logging-middleware');
const token = process.env.TOKEN;

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger); // must be first middleware for logging

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => Log('backend', 'info', 'db', 'MongoDB connected', token))
  .catch(err => Log('backend', 'fatal', 'db', `Mongo error: ${err.message}`, token));

app.use('/', shortRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  Log('backend', 'info', 'config', `Server running at http://localhost:${PORT}`, token);
});
