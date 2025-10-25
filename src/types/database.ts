// export interface User {
//   id: string;
//   phone: string;
//   name?: string;
//   createdAt: string;
//   lastActive: string;
// }

// export interface PDF {
//   id: string;
//   userId: string;
//   phone: string;
//   fileName: string;
//   filePath: string;
//   fileSize: number; // in bytes
//   mimeType: string;
//   uploadedAt: string;
// }

// export interface DatabaseSchema {
//   users: User[];
//   pdfs: PDF[];
// }

export interface User {
  id: string;
  phone: string;
  name?: string;
  createdAt: string;
  lastActive: string;
}

export interface PDF {
  id: string;
  userId: string;
  phone: string;
  fileName: string;
  filePath: string;
  fileSize: number; // in bytes
  mimeType: string;
  uploadedAt: string;
  textExtracted?: boolean; // NEW
  extractedText?: string; // NEW (optional - can store in separate file for large PDFs)
}

// NEW: Study Plan types
export interface StudyPlanDay {
  day: number;
  title: string;
  description: string;
  topics: string[];
  estimatedMinutes: number;
}

export interface StudyPlan {
  id: string;
  userId: string;
  phone: string;
  pdfId: string;
  plan: StudyPlanDay[];
  currentDay: number;
  totalDays: number;
  startDate?: string;
  status: 'pending' | 'active' | 'paused' | 'completed'; // NEW
  createdAt: string;
}

export interface DatabaseSchema {
  users: User[];
  pdfs: PDF[];
  studyPlans: StudyPlan[]; // NEW
}
