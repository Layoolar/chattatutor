import { sendWhatsAppMessage } from './services/whatsappService';

const testPhone = '+2348067721716'; // Replace with your phone number
const testMessage = 'Hello from my bot! 👋';

sendWhatsAppMessage(testPhone, testMessage)
  .then(() => console.log('Test message sent!'))
  .catch(err => console.error('Test failed:', err));