import express, { Request, Response } from 'express';
import { handleIncomingMessage } from '../services/whatsappService';

const router = express.Router();

// GET /whatsapp/webhook - Verification endpoint (required by Meta)
router.get('/webhook', (req: Request, res: Response) => {
  console.log("Out hook")
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  // Check if a token and mode is in the query string of the request
  if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
    console.log('✅ Webhook verified!');
    res.status(200).send(challenge);
  } else {
    console.log('❌ Webhook verification failed');
    res.sendStatus(403);
  }
});

// POST /whatsapp/webhook - Receive messages from WhatsApp
router.post('/webhook', async (req: Request, res: Response) => {
  console.log('📨 Incoming webhook:', JSON.stringify(req.body, null, 2));
  try {
    // Process the incoming message
    await handleIncomingMessage(req.body);
    // Always respond with 200 OK quickly
    res.sendStatus(200);
  } catch (error) {
    console.error('❌ Error processing webhook:', error);
    res.sendStatus(500);
  }
});

export default router;