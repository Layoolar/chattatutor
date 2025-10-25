// import axios from 'axios';
// import fs from 'fs';
// import path from 'path';
// import 'dotenv/config';

// const ACCESS_TOKEN = process.env.WHATSAPP_TOKEN;
// const UPLOAD_DIR = process.env.PDF_STORAGE_PATH || './uploads';

// /**
//  * Download a PDF from WhatsApp and save it locally
//  */
// export async function downloadAndSavePDF(
//   mediaId: string, 
//   fileName: string, 
//   userPhone: string
// ): Promise<{ filePath: string; fileSize: number }> {
  
//   try {
//     console.log(`📡 Starting PDF download for media ID: ${mediaId}`);

//     // Step 1: Get media URL from WhatsApp API
//     const mediaUrlResponse = await axios.get(
//       `https://graph.facebook.com/v17.0/${mediaId}`,
//       {
//         headers: {
//           'Authorization': `Bearer ${ACCESS_TOKEN}`
//         }
//       }
//     );

//     const mediaUrl = mediaUrlResponse.data.url;
//     console.log(`🔗 Media URL obtained`);

//     // Step 2: Download the actual file
//     console.log(`⬇️ Downloading file from WhatsApp...`);
//     const fileResponse = await axios.get(mediaUrl, {
//       responseType: 'arraybuffer',
//       headers: {
//         'Authorization': `Bearer ${ACCESS_TOKEN}`
//       }
//     });

//     // Step 3: Save to disk
//     const filePath = await saveFile(fileResponse.data, fileName, userPhone);
//     const fileSize = fileResponse.data.length;

//     console.log(`✅ PDF saved successfully: ${filePath}`);
//     console.log(`📊 File size: ${(fileSize / 1024).toFixed(2)} KB`);

//     return { filePath, fileSize };

//   } catch (error: any) {
//     console.error('❌ Error downloading PDF:', error.response?.data || error.message);
//     throw new Error('Failed to download PDF from WhatsApp');
//   }
// }

// /**
//  * Save file buffer to disk
//  */
// function saveFile(buffer: Buffer, fileName: string, userPhone: string): string {
//   // Create user-specific directory
//   const userDir = path.join(process.cwd(), UPLOAD_DIR, sanitizePhone(userPhone));
  
//   if (!fs.existsSync(userDir)) {
//     fs.mkdirSync(userDir, { recursive: true });
//     console.log(`📁 Created directory: ${userDir}`);
//   }

//   // Create unique filename with timestamp
//   const timestamp = Date.now();
//   const safeName = sanitizeFileName(fileName);
//   const filePath = path.join(userDir, `${timestamp}_${safeName}`);

//   // Write file to disk
//   fs.writeFileSync(filePath, buffer);

//   return filePath;
// }

// /**
//  * Get list of PDFs for a user
//  */
// export function getUserPDFs(userPhone: string): Array<{ fileName: string; filePath: string; uploadTime: Date }> {
//   const userDir = path.join(process.cwd(), UPLOAD_DIR, sanitizePhone(userPhone));

//   if (!fs.existsSync(userDir)) {
//     return [];
//   }

//   const files = fs.readdirSync(userDir);
  
//   return files
//     .filter(file => file.endsWith('.pdf'))
//     .map(file => {
//       const filePath = path.join(userDir, file);
//       const stats = fs.statSync(filePath);
//       const timestamp = parseInt(file.split('_')[0]);
      
//       return {
//         fileName: file.substring(file.indexOf('_') + 1), // Remove timestamp prefix
//         filePath: filePath,
//         uploadTime: new Date(timestamp)
//       };
//     })
//     .sort((a, b) => b.uploadTime.getTime() - a.uploadTime.getTime()); // Newest first
// }

// /**
//  * Delete a PDF file
//  */
// export function deletePDF(filePath: string): boolean {
//   try {
//     if (fs.existsSync(filePath)) {
//       fs.unlinkSync(filePath);
//       console.log(`🗑️ Deleted file: ${filePath}`);
//       return true;
//     }
//     return false;
//   } catch (error) {
//     console.error('❌ Error deleting file:', error);
//     return false;
//   }
// }

// /**
//  * Check if file is a valid PDF
//  */
// export function isValidPDF(filePath: string): boolean {
//   try {
//     const buffer = fs.readFileSync(filePath);
//     // Check PDF magic number (first 4 bytes should be %PDF)
//     return buffer.slice(0, 4).toString() === '%PDF';
//   } catch (error) {
//     return false;
//   }
// }

// /**
//  * Get file size in MB
//  */
// export function getFileSizeMB(filePath: string): number {
//   try {
//     const stats = fs.statSync(filePath);
//     return stats.size / (1024 * 1024);
//   } catch (error) {
//     return 0;
//   }
// }

// // ============================================
// // HELPER FUNCTIONS
// // ============================================

// /**
//  * Remove special characters from filename
//  */
// function sanitizeFileName(fileName: string): string {
//   return fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
// }

// /**
//  * Remove + and special chars from phone number for folder naming
//  */
// function sanitizePhone(phone: string): string {
//   return phone.replace(/[^0-9]/g, '');
// }


import axios from 'axios';
import fs from 'fs';
import path from 'path';
// import pdfParse from 'pdf-parse'; // NEW
import { PDFParse } from 'pdf-parse';
import 'dotenv/config';

const ACCESS_TOKEN = process.env.WHATSAPP_TOKEN;
const UPLOAD_DIR = process.env.PDF_STORAGE_PATH || './uploads';

/**
 * Download a PDF from WhatsApp and save it locally
 */
export async function downloadAndSavePDF(
  mediaId: string, 
  fileName: string, 
  userPhone: string
): Promise<{ filePath: string; fileSize: number }> {
  
  try {
    console.log(`📡 Starting PDF download for media ID: ${mediaId}`);

    // Step 1: Get media URL from WhatsApp API
    const mediaUrlResponse = await axios.get(
      `https://graph.facebook.com/v17.0/${mediaId}`,
      {
        headers: {
          'Authorization': `Bearer ${ACCESS_TOKEN}`
        }
      }
    );

    const mediaUrl = mediaUrlResponse.data.url;
    console.log(`🔗 Media URL obtained`);

    // Step 2: Download the actual file
    console.log(`⬇️ Downloading file from WhatsApp...`);
    const fileResponse = await axios.get(mediaUrl, {
      responseType: 'arraybuffer',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`
      }
    });

    // Step 3: Save to disk
    const filePath = await saveFile(fileResponse.data, fileName, userPhone);
    const fileSize = fileResponse.data.length;

    console.log(`✅ PDF saved successfully: ${filePath}`);
    console.log(`📊 File size: ${(fileSize / 1024).toFixed(2)} KB`);

    return { filePath, fileSize };

  } catch (error: any) {
    console.error('❌ Error downloading PDF:', error.response?.data || error.message);
    throw new Error('Failed to download PDF from WhatsApp');
  }
}

/**
 * Extract text from PDF file (NEW)
 */
// export async function extractTextFromPDF(filePath: string): Promise<string> {
//   try {
//     console.log(`📖 Extracting text from: ${filePath}`);
    
//     const dataBuffer = fs.readFileSync(filePath);
//     const data = await PdfParse(dataBuffer);
    
//     const text = data.text || '';
//     console.log(`✅ Extracted ${text.length} characters from PDF`);
    
//     return text;
//   } catch (error: any) {
//     console.error('❌ Error extracting text from PDF:', error.message);
//     throw new Error('Failed to extract text from PDF');
//   }
// }

export async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    console.log(`📖 Extracting text from: ${filePath}`);

    const dataBuffer = fs.readFileSync(filePath);

    // v2 requires initializing a class instance
    const parser = new PDFParse({ data: dataBuffer });

    // extract all text (use { partial: [pageNumber] } for specific pages)
    const result = await parser.getText();

    // always destroy() to free up memory
    await parser.destroy();

    console.log(`✅ Extracted ${result.text.length} characters from PDF`);
    return result.text;
  } catch (error: any) {
    console.error('❌ Error extracting text from PDF:', error.message);
    throw new Error('Failed to extract text from PDF');
  }
}

/**
 * Save file buffer to disk
 */
function saveFile(buffer: Buffer, fileName: string, userPhone: string): string {
  // Create user-specific directory
  const userDir = path.join(process.cwd(), UPLOAD_DIR, sanitizePhone(userPhone));
  
  if (!fs.existsSync(userDir)) {
    fs.mkdirSync(userDir, { recursive: true });
    console.log(`📁 Created directory: ${userDir}`);
  }

  // Create unique filename with timestamp
  const timestamp = Date.now();
  const safeName = sanitizeFileName(fileName);
  const filePath = path.join(userDir, `${timestamp}_${safeName}`);

  // Write file to disk
  fs.writeFileSync(filePath, buffer);

  return filePath;
}

/**
 * Get list of PDFs for a user
 */
export function getUserPDFs(userPhone: string): Array<{ fileName: string; filePath: string; uploadTime: Date }> {
  const userDir = path.join(process.cwd(), UPLOAD_DIR, sanitizePhone(userPhone));

  if (!fs.existsSync(userDir)) {
    return [];
  }

  const files = fs.readdirSync(userDir);
  
  return files
    .filter(file => file.endsWith('.pdf'))
    .map(file => {
      const filePath = path.join(userDir, file);
      const stats = fs.statSync(filePath);
      const timestamp = parseInt(file.split('_')[0]);
      
      return {
        fileName: file.substring(file.indexOf('_') + 1), // Remove timestamp prefix
        filePath: filePath,
        uploadTime: new Date(timestamp)
      };
    })
    .sort((a, b) => b.uploadTime.getTime() - a.uploadTime.getTime()); // Newest first
}

/**
 * Delete a PDF file
 */
export function deletePDF(filePath: string): boolean {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`🗑️ Deleted file: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    return false;
  }
}

/**
 * Check if file is a valid PDF
 */
export function isValidPDF(filePath: string): boolean {
  try {
    const buffer = fs.readFileSync(filePath);
    // Check PDF magic number (first 4 bytes should be %PDF)
    return buffer.slice(0, 4).toString() === '%PDF';
  } catch (error) {
    return false;
  }
}

/**
 * Get file size in MB
 */
export function getFileSizeMB(filePath: string): number {
  try {
    const stats = fs.statSync(filePath);
    return stats.size / (1024 * 1024);
  } catch (error) {
    return 0;
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Remove special characters from filename
 */
function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
}

/**
 * Remove + and special chars from phone number for folder naming
 */
function sanitizePhone(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}