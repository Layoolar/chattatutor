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
}

export interface DatabaseSchema {
  users: User[];
  pdfs: PDF[];
}

