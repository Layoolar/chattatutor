// import axios from 'axios';
// import 'dotenv/config';
// import { downloadAndSavePDF, getFileSizeMB } from './pdfservice';

// // Add validation
// if (!process.env.WHATSAPP_TOKEN) {
//   throw new Error('❌ WHATSAPP_TOKEN is not set in .env file');
// }
// if (!process.env.WHATSAPP_PHONE_NUMBER_ID) {
//   throw new Error('❌ WHATSAPP_PHONE_NUMBER_ID is not set in .env file');
// }

// const WHATSAPP_API_URL = `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
// const ACCESS_TOKEN = process.env.WHATSAPP_TOKEN;

// console.log('🔧 WhatsApp Config:');
// console.log('   Phone Number ID:', process.env.WHATSAPP_PHONE_NUMBER_ID);
// console.log('   Token (first 20 chars):', ACCESS_TOKEN.substring(0, 20) + '...');

// /**
//  * Send a text message to a WhatsApp user
//  */
// export async function sendWhatsAppMessage(to: string, message: string) {
//   try {
//     const response = await axios.post(
//       WHATSAPP_API_URL,
//       {
//         messaging_product: 'whatsapp',
//         recipient_type: 'individual',
//         to: to,
//         type: 'text',
//         text: {
//           body: message
//         }
//       },
//       {
//         headers: {
//           'Authorization': `Bearer ${ACCESS_TOKEN}`,
//           'Content-Type': 'application/json'
//         }
//       }
//     );

//     console.log('✅ Message sent successfully:', response.data);
//     return response.data;
//   } catch (error: any) {
//     console.error('❌ Error sending message:', error.response?.data || error.message);
//     throw error;
//   }
// }

// /**
//  * Handle incoming webhook messages from WhatsApp
//  */
// export async function handleIncomingMessage(body: any) {
//   const entry = body.entry?.[0];
//   const changes = entry?.changes?.[0];
//   const value = changes?.value;
//   const messages = value?.messages;

//   if (!messages || messages.length === 0) {
//     console.log('⚠️ No messages found in webhook');
//     return;
//   }

//   const message = messages[0];
//   const from = message.from;
//   const messageType = message.type;

//   console.log(`📱 Message from: ${from}`);
//   console.log(`📝 Message type: ${messageType}`);

//   // Handle text messages
//   if (messageType === 'text') {
//     const incomingText = message.text.body;
//     console.log(`💬 Received text: "${incomingText}"`);

//     const reply = `You said: "${incomingText}"`;
//     await sendWhatsAppMessage(from, reply);
//   } 
//   // Handle document messages (PDFs)
//   else if (messageType === 'document') {
//     console.log('📄 Document received');
//     await handleDocumentMessage(message, from);
//   }
//   // Handle other message types
//   else {
//     console.log(`⚠️ Unsupported message type: ${messageType}`);
//     await sendWhatsAppMessage(from, `Sorry, I can only handle text and PDF documents for now.`);
//   }
// }

// /**
//  * Handle document (PDF) messages
//  */
// async function handleDocumentMessage(message: any, from: string) {
//   const document = message.document;
//   const mimeType = document.mime_type;
//   const fileName = document.filename || 'document.pdf';
//   const mediaId = document.id;

//   console.log(`📎 Document details:`, { fileName, mimeType, mediaId });

//   // Check if it's a PDF
//   if (mimeType !== 'application/pdf') {
//     await sendWhatsAppMessage(from, '⚠️ Please send a PDF file. Other formats are not supported yet.');
//     return;
//   }

//   try {
//     // Send acknowledgment
//     await sendWhatsAppMessage(from, '📥 Receiving your PDF... Please wait.');

//     // Download and save the PDF using pdfService
//     const { filePath, fileSize } = await downloadAndSavePDF(mediaId, fileName, from);
//     const fileSizeMB = (fileSize / (1024 * 1024)).toFixed(2);

//     // Send success message
//     await sendWhatsAppMessage(
//       from, 
//       `✅ PDF received and saved!\n\n` +
//       `📄 File: ${fileName}\n` +
//       `📊 Size: ${fileSizeMB} MB\n` +
//       `💾 Ready for processing!`
//     );

//   } catch (error: any) {
//     console.error('❌ Error handling document:', error);
//     await sendWhatsAppMessage(from, '❌ Sorry, there was an error processing your PDF. Please try again.');
//   }
// }

import axios from 'axios';
import 'dotenv/config';
import { downloadAndSavePDF, getFileSizeMB } from './pdfservice';
import { getOrCreateUser } from '../database/repositories/userRepository'; // NEW
import { savePDFMetadata, getUserPDFCount } from '../database/repositories/pdfRepository'; // NEW

// Add validation
if (!process.env.WHATSAPP_TOKEN) {
  throw new Error('❌ WHATSAPP_TOKEN is not set in .env file');
}
if (!process.env.WHATSAPP_PHONE_NUMBER_ID) {
  throw new Error('❌ WHATSAPP_PHONE_NUMBER_ID is not set in .env file');
}

const WHATSAPP_API_URL = `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
const ACCESS_TOKEN = process.env.WHATSAPP_TOKEN;

console.log('🔧 WhatsApp Config:');
console.log('   Phone Number ID:', process.env.WHATSAPP_PHONE_NUMBER_ID);
console.log('   Token (first 20 chars):', ACCESS_TOKEN.substring(0, 20) + '...');

/**
 * Send a text message to a WhatsApp user
 */
export async function sendWhatsAppMessage(to: string, message: string) {
  try {
    const response = await axios.post(
      WHATSAPP_API_URL,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'text',
        text: {
          body: message
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Message sent successfully');
    return response.data;
  } catch (error: any) {
    console.error('❌ Error sending message:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Handle incoming webhook messages from WhatsApp
 */
export async function handleIncomingMessage(body: any) {
  const entry = body.entry?.[0];
  const changes = entry?.changes?.[0];
  const value = changes?.value;
  const messages = value?.messages;

  if (!messages || messages.length === 0) {
    console.log('⚠️ No messages found in webhook');
    return;
  }

  const message = messages[0];
  const from = message.from;
  const messageType = message.type;

  console.log(`📱 Message from: ${from}`);
  console.log(`📝 Message type: ${messageType}`);

  // Get or create user in database (NEW)
  const user = await getOrCreateUser(from);

  // Handle text messages
  if (messageType === 'text') {
    const incomingText = message.text.body;
    console.log(`💬 Received text: "${incomingText}"`);

    // Get user's PDF count for personalized response (NEW)
    const pdfCount = await getUserPDFCount(from);
    const reply = `You said: "${incomingText}"\n\nYou have ${pdfCount} PDF(s) uploaded.`;
    
    await sendWhatsAppMessage(from, reply);
  } 
  // Handle document messages (PDFs)
  else if (messageType === 'document') {
    console.log('📄 Document received');
    await handleDocumentMessage(message, from, user.id); // Pass user.id (UPDATED)
  }
  // Handle other message types
  else {
    console.log(`⚠️ Unsupported message type: ${messageType}`);
    await sendWhatsAppMessage(from, `Sorry, I can only handle text and PDF documents for now.`);
  }
}

/**
 * Handle document (PDF) messages
 */
async function handleDocumentMessage(message: any, from: string, userId: string) { // Added userId param (UPDATED)
  const document = message.document;
  const mimeType = document.mime_type;
  const fileName = document.filename || 'document.pdf';
  const mediaId = document.id;

  console.log(`📎 Document details:`, { fileName, mimeType, mediaId });

  // Check if it's a PDF
  if (mimeType !== 'application/pdf') {
    await sendWhatsAppMessage(from, '⚠️ Please send a PDF file. Other formats are not supported yet.');
    return;
  }

  try {
    // Send acknowledgment
    await sendWhatsAppMessage(from, '📥 Receiving your PDF... Please wait.');

    // Download and save the PDF using pdfService
    const { filePath, fileSize } = await downloadAndSavePDF(mediaId, fileName, from);
    
    // Save PDF metadata to database (NEW)
    await savePDFMetadata(userId, from, fileName, filePath, fileSize, mimeType);
    
    // Get updated PDF count (NEW)
    const totalPDFs = await getUserPDFCount(from);
    
    const fileSizeMB = (fileSize / (1024 * 1024)).toFixed(2);

    // Send success message
    await sendWhatsAppMessage(
      from, 
      `✅ PDF received and saved!\n\n` +
      `📄 File: ${fileName}\n` +
      `📊 Size: ${fileSizeMB} MB\n` +
      `📚 Total PDFs: ${totalPDFs}\n` +
      `💾 Ready for processing!`
    );

  } catch (error: any) {
    console.error('❌ Error handling document:', error);
    await sendWhatsAppMessage(from, '❌ Sorry, there was an error processing your PDF. Please try again.');
  }
}
