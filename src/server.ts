import express from 'express';
import 'dotenv/config';
import whatsappRoutes from './routes/whatsappRoutes';
import { initializeDatabase } from './database';

const app = express();
app.use(express.json());

// Add your routes
app.use('/whatsapp', whatsappRoutes);

// Health check
app.get('/', (req, res) => {
    console.log("hhhh")
  res.json({ status: 'ok', message: 'WhatsApp Bot is running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  });
