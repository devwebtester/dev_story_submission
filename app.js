require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const storySubmitRoute = require('./src/routes/storySubmit');

const app = express();

app.use(helmet());
app.use(express.json({ limit: '8mb' })); // images arrive as base64 in the JSON body

const allowedOrigin = process.env.ALLOWED_ORIGIN;
app.use(
  cors({
    origin: allowedOrigin ? allowedOrigin.split(',').map((s) => s.trim()) : false,
    methods: ['POST'],
  })
);

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 submissions per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many submissions. Please wait a moment and try again.' },
});
app.use('/api/', limiter);

app.use('/api', storySubmitRoute);

app.get('/', (req, res) => {
  res.send('Story submission backend is running.');
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Story submission backend running on port ${PORT}`);
});
