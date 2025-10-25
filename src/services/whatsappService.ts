// import axios from 'axios';
// import 'dotenv/config';
// import { downloadAndSavePDF, getFileSizeMB } from './pdfservice';
// import { getOrCreateUser } from '../database/repositories/userRepository'; // NEW
// import { savePDFMetadata, getUserPDFCount } from '../database/repositories/pdfRepository'; // NEW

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

//     console.log('✅ Message sent successfully');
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

//   // Get or create user in database (NEW)
//   const user = await getOrCreateUser(from);

//   // Handle text messages
//   if (messageType === 'text') {
//     const incomingText = message.text.body;
//     console.log(`💬 Received text: "${incomingText}"`);

//     // Get user's PDF count for personalized response (NEW)
//     const pdfCount = await getUserPDFCount(from);
//     const reply = `You said: "${incomingText}"\n\nYou have ${pdfCount} PDF(s) uploaded.`;
    
//     await sendWhatsAppMessage(from, reply);
//   } 
//   // Handle document messages (PDFs)
//   else if (messageType === 'document') {
//     console.log('📄 Document received');
//     await handleDocumentMessage(message, from, user.id); // Pass user.id (UPDATED)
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
// async function handleDocumentMessage(message: any, from: string, userId: string) { // Added userId param (UPDATED)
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
    
//     // Save PDF metadata to database (NEW)
//     await savePDFMetadata(userId, from, fileName, filePath, fileSize, mimeType);
    
//     // Get updated PDF count (NEW)
//     const totalPDFs = await getUserPDFCount(from);
    
//     const fileSizeMB = (fileSize / (1024 * 1024)).toFixed(2);

//     // Send success message
//     await sendWhatsAppMessage(
//       from, 
//       `✅ PDF received and saved!\n\n` +
//       `📄 File: ${fileName}\n` +
//       `📊 Size: ${fileSizeMB} MB\n` +
//       `📚 Total PDFs: ${totalPDFs}\n` +
//       `💾 Ready for processing!`
//     );

//   } catch (error: any) {
//     console.error('❌ Error handling document:', error);
//     await sendWhatsAppMessage(from, '❌ Sorry, there was an error processing your PDF. Please try again.');
//   }
// }


import axios from 'axios';
import 'dotenv/config';
import { downloadAndSavePDF, extractTextFromPDF } from "./pdfService";
import { getOrCreateUser } from '../database/repositories/userRepository';
import { savePDFMetadata, getUserPDFCount } from '../database/repositories/pdfRepository';
import { createStudyPlan, getStudyPlanByPhone, startStudyPlan, getCurrentLesson } from '../database/repositories/studyPlanRepository';
import { generateStudyPlan, answerQuestion } from "./aiService";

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

  // Get or create user in database
  const user = await getOrCreateUser(from);

  // Handle text messages
  if (messageType === 'text') {
    const incomingText = message.text.body;
    console.log(`💬 Received text: "${incomingText}"`);

    await handleTextMessage(incomingText, from, user.id);
  } 
  // Handle document messages (PDFs)
  else if (messageType === 'document') {
    console.log('📄 Document received');
    await handleDocumentMessage(message, from, user.id);
  }
  // Handle other message types
  else {
    console.log(`⚠️ Unsupported message type: ${messageType}`);
    await sendWhatsAppMessage(from, `Sorry, I can only handle text and PDF documents for now.`);
  }
}

/**
 * Handle text messages (commands and questions)
 */
async function handleTextMessage(text: string, from: string, userId: string) {
  const normalizedText = text.trim().toLowerCase();

  // Command: START
  if (normalizedText === 'start' || normalizedText === 'begin') {
    const plan = await getStudyPlanByPhone(from);
    
    if (!plan) {
      await sendWhatsAppMessage(from, 
        '⚠️ Please upload a PDF first so I can create your study plan!'
      );
      return;
    }
    
    if (plan.status === 'active') {
      await sendWhatsAppMessage(from, 
        `✅ Your study plan is already active!\n\n` +
        `📊 Progress: Day ${plan.currentDay} of ${plan.totalDays}\n\n` +
        `Ask me anything about your material! 💬`
      );
      return;
    }
    
    // Start the plan
    await startStudyPlan(plan.id);
    const hour = process.env.DAILY_LESSON_HOUR || 9;
    
    await sendWhatsAppMessage(from, 
      `🚀 Perfect! Your study plan is now active!\n\n` +
      `📅 You'll receive lessons daily at ${hour}:00\n` +
      `📚 Total: ${plan.totalDays} days\n\n` +
      `Your first lesson arrives tomorrow. In the meantime, ask me anything! 💬`
    );
    return;
  }

  // Command: PROGRESS
  if (normalizedText === 'progress' || normalizedText === 'status') {
    const plan = await getStudyPlanByPhone(from);
    
    if (!plan) {
      await sendWhatsAppMessage(from, '⚠️ No active study plan found. Upload a PDF to get started!');
      return;
    }
    
    const progressPercent = Math.round((plan.currentDay / plan.totalDays) * 100);
    const remaining = plan.totalDays - plan.currentDay;
    
    await sendWhatsAppMessage(from,
      `📊 Your Progress:\n\n` +
      `📅 Day ${plan.currentDay} of ${plan.totalDays}\n` +
      `📈 ${progressPercent}% complete\n` +
      `⏳ ${remaining} days remaining\n` +
      `📌 Status: ${plan.status}\n\n` +
      `Keep up the great work! 💪`
    );
    return;
  }

  // Command: HELP
  if (normalizedText === 'help' || normalizedText === 'commands') {
    await sendWhatsAppMessage(from,
      `📖 Available Commands:\n\n` +
      `START - Begin your study plan\n` +
      `PROGRESS - Check your progress\n` +
      `HELP - Show this message\n\n` +
      `Or just ask me any question about your study material! 💬`
    );
    return;
  }

  // Otherwise, treat as a question
  await handleQuestion(text, from);
}

/**
 * Handle user questions with AI
 */
async function handleQuestion(question: string, from: string) {
  try {
    // Get user's study plan and current lesson
    const plan = await getStudyPlanByPhone(from);
    
    if (!plan) {
      await sendWhatsAppMessage(from, 
        '⚠️ Please upload a PDF and start your study plan first!\n\n' +
        'Send me a PDF document to get started. 📄'
      );
      return;
    }

    const currentLesson = await getCurrentLesson(from);
    
    // Get PDF text (we need to store this - for now, send a helpful message)
    // TODO: In production, store extracted text in database
    
    await sendWhatsAppMessage(from, '🤔 Thinking...');
    
    const answer = await answerQuestion(question, '', currentLesson);
    
    await sendWhatsAppMessage(from, answer);
    
  } catch (error) {
    console.error('❌ Error handling question:', error);
    await sendWhatsAppMessage(from, 
      '❌ Sorry, I had trouble processing your question. Please try again!'
    );
  }
}

/**
 * Handle document (PDF) messages
 */
async function handleDocumentMessage(message: any, from: string, userId: string) {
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
    // Step 1: Download PDF
    await sendWhatsAppMessage(from, '📥 Receiving your PDF... Please wait.');
    const { filePath, fileSize } = await downloadAndSavePDF(mediaId, fileName, from);
    
    // Step 2: Extract text
    await sendWhatsAppMessage(from, '📖 Extracting text from PDF.1.2.3');
    const extractedText = await extractTextFromPDF(filePath);
    
    // Step 3: Save PDF metadata
    const pdfRecord = await savePDFMetadata(userId, from, fileName, filePath, fileSize, mimeType);
    
    // Step 4: Generate study plan with AI
    await sendWhatsAppMessage(from, '🤖 Creating your personalized 30-day study plan...');
    const studyPlan = await generateStudyPlan(extractedText, fileName);
    
    // Step 5: Save study plan
    await createStudyPlan(userId, from, pdfRecord.id, studyPlan);
    
    const fileSizeMB = (fileSize / (1024 * 1024)).toFixed(2);
    const totalPDFs = await getUserPDFCount(from);

    // Step 6: Send success message
    await sendWhatsAppMessage(
      from, 
      `✅ All done! Your study plan is ready!\n\n` +
      `📄 File: ${fileName}\n` +
      `📊 Size: ${fileSizeMB} MB\n` +
      `📚 Total PDFs: ${totalPDFs}\n` +
      `📅 Study plan: ${studyPlan.length} days\n\n` +
      `🚀 Reply "START" to begin your learning journey!`
    );

  } catch (error: any) {
    console.error('❌ Error handling document:', error);
    await sendWhatsAppMessage(from, 
      '❌ Sorry, there was an error processing your PDF. Please try again or send a different file.'
    );
  }
}
