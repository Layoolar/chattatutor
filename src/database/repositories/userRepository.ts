// import { nanoid } from 'nanoid';
// import { db } from '../index';
// import { User } from '../../types/database';


// async function ensureDb() {
//   await db.read();
//   db.data ||= { users: [], pdfs: [] }; // Initialize if undefined
//   db.data.users ||= [];                // Extra safeguard
//   db.data.pdfs ||= [];                 // Extra safeguard
// }
// /**
//  * Find user by phone number
//  */
// export async function findUserByPhone(phone: string): Promise<User | undefined> {
//   await db.read();

//   // Defensive initialization
//   if (!db.data) {
//     db.data = { users: [], pdfs: [] };
//   }

//   if (!db.data.users) {
//     db.data.users = [];
//   }

//   return db.data.users.find(u => u.phone === phone);
// }

// /**
//  * Create a new user
//  */
// export async function createUser(phone: string, name?: string): Promise<User> {
//   await ensureDb(); // ensure DB structure exists

//   const newUser: User = {
//     id: nanoid(),
//     phone,
//     name,
//     createdAt: new Date().toISOString(),
//     lastActive: new Date().toISOString()
//   };

//   db.data.users.push(newUser);
//   await db.write();

//   console.log(`👤 Created new user: ${phone}`);
//   return newUser;
// }

// /**
//  * Update user's last active timestamp
//  */
// export async function updateUserActivity(phone: string): Promise<void> {
//   await db.read();
  
//   const user = db.data!.users.find(u => u.phone === phone);
//   if (user) {
//     user.lastActive = new Date().toISOString();
//     await db.write();
//   }
// }

// /**
//  * Update user name
//  */
// export async function updateUserName(phone: string, name: string): Promise<User | undefined> {
//   await db.read();
  
//   const user = db.data!.users.find(u => u.phone === phone);
//   if (user) {
//     user.name = name;
//     await db.write();
//     return user;
//   }
  
//   return undefined;
// }

// /**
//  * Get or create user
//  */
// export async function getOrCreateUser(phone: string, name?: string): Promise<User> {
//   let user = await findUserByPhone(phone);
  
//   if (!user) {
//     user = await createUser(phone, name);
//   } else {
//     await updateUserActivity(phone);
//   }
  
//   return user;
// }

// /**
//  * Get all users
//  */
// export async function getAllUsers(): Promise<User[]> {
//   await db.read();
//   return db.data!.users;
// }

// /**
//  * Delete user
//  */
// export async function deleteUser(phone: string): Promise<boolean> {
//   await db.read();
  
//   const initialLength = db.data!.users.length;
//   db.data!.users = db.data!.users.filter(u => u.phone !== phone);
  
//   if (db.data!.users.length < initialLength) {
//     await db.write();
//     console.log(`🗑️ Deleted user: ${phone}`);
//     return true;
//   }
  
//   return false;
// }

import { nanoid } from 'nanoid';
import { db } from '../index';
import { User } from '../../types/database';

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
 * Find user by phone number
 */
export async function findUserByPhone(phone: string): Promise<User | undefined> {
  await ensureDb();
  return db.data.users.find(u => u.phone === phone);
}

/**
 * Create a new user
 */
export async function createUser(phone: string, name?: string): Promise<User> {
  await ensureDb();
  
  const newUser: User = {
    id: nanoid(),
    phone,
    name,
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString()
  };
  
  db.data.users.push(newUser);
  await db.write();
  
  console.log(`👤 Created new user: ${phone}`);
  return newUser;
}

/**
 * Update user's last active timestamp
 */
export async function updateUserActivity(phone: string): Promise<void> {
  await ensureDb();
  
  const user = db.data.users.find(u => u.phone === phone);
  if (user) {
    user.lastActive = new Date().toISOString();
    await db.write();
  }
}

/**
 * Update user name
 */
export async function updateUserName(phone: string, name: string): Promise<User | undefined> {
  await ensureDb();
  
  const user = db.data.users.find(u => u.phone === phone);
  if (user) {
    user.name = name;
    await db.write();
    return user;
  }
  
  return undefined;
}

/**
 * Get or create user
 */
export async function getOrCreateUser(phone: string, name?: string): Promise<User> {
  let user = await findUserByPhone(phone);
  
  if (!user) {
    user = await createUser(phone, name);
  } else {
    await updateUserActivity(phone);
  }
  
  return user;
}

/**
 * Get all users
 */
export async function getAllUsers(): Promise<User[]> {
  await ensureDb();
  return db.data.users;
}

/**
 * Delete user
 */
export async function deleteUser(phone: string): Promise<boolean> {
  await ensureDb();
  
  const initialLength = db.data.users.length;
  db.data.users = db.data.users.filter(u => u.phone !== phone);
  
  if (db.data.users.length < initialLength) {
    await db.write();
    console.log(`🗑️ Deleted user: ${phone}`);
    return true;
  }
  
  return false;
}