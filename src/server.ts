import express from 'express';
// import 'dotenv/config';
// import { router as whatsappRouter } from './routes/whatsappRoutes.js';
// import { startDailyLessons } from './cron/dailyLesson.js';

const app = express();
app.use(express.json());
// app.use('/webhook', whatsappRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));