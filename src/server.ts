import express from 'express';
import 'dotenv/config';
import whatsappRoutes from './routes/whatsappRoutes';
import { initializeDatabase } from './database';
import { startDailyLessonsCron } from './cron/dailyLessons'; // NEW

const app = express();
app.use(express.json());

// Add your routes
app.use('/whatsapp', whatsappRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'WhatsApp AI Tutor is running' });
});

const PORT = process.env.PORT || 3000;

// Initialize database and start cron before starting server
initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      
      // Start daily lessons cron job
      startDailyLessonsCron();
    });
  })
  .catch((error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  });