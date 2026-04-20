const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const dotenv     = require('dotenv');
const connectDB  = require('./config/db');
const apiRoutes  = require('./routes/api');
const authRoutes = require('./routes/auth');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const { protect } = require('./middleware/auth');

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Global middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// Rate limiting on all API routes
app.use('/api', apiLimiter);

// Auth routes (public)
app.use('/api/auth', authRoutes);

// Protected API routes — require authentication
app.use('/api', protect, apiRoutes);

// Health check (public)
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'UrbanPulse API', timestamp: new Date() });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀  UrbanPulse API running → http://localhost:${PORT}`);
});
