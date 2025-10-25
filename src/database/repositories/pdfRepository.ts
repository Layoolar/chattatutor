// import { nanoid } from 'nanoid';
// import { db } from '../index';
// import { PDF } from '../../types/database';

// /**
//  * Save PDF metadata to database
//  */
// export async function savePDFMetadata(
//   userId: string,
//   phone: string,
//   fileName: string,
//   filePath: string,
//   fileSize: number,
//   mimeType: string = 'application/pdf'
// ): Promise<PDF> {
//   await db.read();
  
//   const newPDF: PDF = {
//     id: nanoid(),
//     userId,
//     phone,
//     fileName,
//     filePath,
//     fileSize,
//     mimeType,
//     uploadedAt: new Date().toISOString()
//   };
  
//   db.data!.pdfs.push(newPDF);
//   await db.write();
  
//   console.log(`📄 Saved PDF metadata: ${fileName}`);
//   return newPDF;
// }

// /**
//  * Get all PDFs for a user
//  */
// export async function getUserPDFs(phone: string): Promise<PDF[]> {
//   await db.read();
//   return db.data!.pdfs
//     .filter(pdf => pdf.phone === phone)
//     .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
// }

// /**
//  * Get PDF by ID
//  */
// export async function getPDFById(pdfId: string): Promise<PDF | undefined> {
//   await db.read();
//   return db.data!.pdfs.find(pdf => pdf.id === pdfId);
// }

// /**
//  * Delete PDF metadata
//  */
// export async function deletePDFMetadata(pdfId: string): Promise<boolean> {
//   await db.read();
  
//   const initialLength = db.data!.pdfs.length;
//   db.data!.pdfs = db.data!.pdfs.filter(pdf => pdf.id !== pdfId);
  
//   if (db.data!.pdfs.length < initialLength) {
//     await db.write();
//     console.log(`🗑️ Deleted PDF metadata: ${pdfId}`);
//     return true;
//   }
  
//   return false;
// }

// /**
//  * Get total PDF count for user
//  */
// export async function getUserPDFCount(phone: string): Promise<number> {
//   await db.read();
//   return db.data!.pdfs.filter(pdf => pdf.phone === phone).length;
// }

// /**
//  * Get total storage used by user (in bytes)
//  */
// export async function getUserStorageUsed(phone: string): Promise<number> {
//   await db.read();
//   return db.data!.pdfs
//     .filter(pdf => pdf.phone === phone)
//     .reduce((total, pdf) => total + pdf.fileSize, 0);
// }

import { nanoid } from 'nanoid';
import { db } from '../index';
import { PDF } from '../../types/database';

/**
 * Ensure database is ready and initialized
 */
async function ensureDb() {
  await db.read();
  db.data ||= { users: [], pdfs: [], studyPlans: [] };
  db.data.users ||= [];
  db.data.pdfs ||= [];
  db.data.studyPlans ||= [];
}

/**
 * Save PDF metadata to database
 */
export async function savePDFMetadata(
  userId: string,
  phone: string,
  fileName: string,
  filePath: string,
  fileSize: number,
  mimeType: string = 'application/pdf'
): Promise<PDF> {
  await ensureDb();
  
  const newPDF: PDF = {
    id: nanoid(),
    userId,
    phone,
    fileName,
    filePath,
    fileSize,
    mimeType,
    uploadedAt: new Date().toISOString()
  };
  
  db.data.pdfs.push(newPDF);
  await db.write();
  
  console.log(`📄 Saved PDF metadata: ${fileName}`);
  return newPDF;
}

/**
 * Get all PDFs for a user
 */
export async function getUserPDFs(phone: string): Promise<PDF[]> {
  await ensureDb();
  return db.data.pdfs
    .filter(pdf => pdf.phone === phone)
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
}

/**
 * Get PDF by ID
 */
export async function getPDFById(pdfId: string): Promise<PDF | undefined> {
  await ensureDb();
  return db.data.pdfs.find(pdf => pdf.id === pdfId);
}

/**
 * Delete PDF metadata
 */
export async function deletePDFMetadata(pdfId: string): Promise<boolean> {
  await ensureDb();
  
  const initialLength = db.data.pdfs.length;
  db.data.pdfs = db.data.pdfs.filter(pdf => pdf.id !== pdfId);
  
  if (db.data.pdfs.length < initialLength) {
    await db.write();
    console.log(`🗑️ Deleted PDF metadata: ${pdfId}`);
    return true;
  }
  
  return false;
}

/**
 * Get total PDF count for user
 */
export async function getUserPDFCount(phone: string): Promise<number> {
  await ensureDb();
  return db.data.pdfs.filter(pdf => pdf.phone === phone).length;
}

/**
 * Get total storage used by user (in bytes)
 */
export async function getUserStorageUsed(phone: string): Promise<number> {
  await ensureDb();
  return db.data.pdfs
    .filter(pdf => pdf.phone === phone)
    .reduce((total, pdf) => total + pdf.fileSize, 0);
}