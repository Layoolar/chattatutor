import { nanoid } from 'nanoid';
import { db } from '../index';
import { StudyPlan, StudyPlanDay, User } from '../../types/database';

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
 * Create a new study plan
 */
export async function createStudyPlan(
  userId: string,
  phone: string,
  pdfId: string,
  plan: StudyPlanDay[]
): Promise<StudyPlan> {
  await ensureDb();
  
  const newStudyPlan: StudyPlan = {
    id: nanoid(),
    userId,
    phone,
    pdfId,
    plan,
    currentDay: 0,
    totalDays: plan.length,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  db.data.studyPlans.push(newStudyPlan);
  await db.write();
  
  console.log(`📅 Created study plan: ${newStudyPlan.id} (${plan.length} days)`);
  return newStudyPlan;
}

/**
 * Get study plan by user phone
 */
export async function getStudyPlanByPhone(phone: string): Promise<StudyPlan | undefined> {
  await ensureDb();
  // Get the most recent active or pending plan
  return db.data.studyPlans
    .filter(sp => sp.phone === phone && (sp.status === 'active' || sp.status === 'pending'))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
}

/**
 * Get study plan by ID
 */
export async function getStudyPlanById(planId: string): Promise<StudyPlan | undefined> {
  await ensureDb();
  return db.data.studyPlans.find(sp => sp.id === planId);
}

/**
 * Start a study plan (change status to active)
 */
export async function startStudyPlan(planId: string): Promise<StudyPlan | undefined> {
  await ensureDb();
  
  const plan = db.data.studyPlans.find(sp => sp.id === planId);
  if (plan) {
    plan.status = 'active';
    plan.startDate = new Date().toISOString();
    plan.currentDay = 1; // Start at day 1
    await db.write();
    console.log(`🚀 Started study plan: ${planId}`);
    return plan;
  }
  
  return undefined;
}

/**
 * Increment current day
 */
export async function incrementStudyPlanDay(phone: string): Promise<StudyPlan | undefined> {
  await ensureDb();
  
  const plan = await getStudyPlanByPhone(phone);
  if (plan && plan.status === 'active') {
    plan.currentDay += 1;
    
    // Mark as completed if reached the end
    if (plan.currentDay > plan.totalDays) {
      plan.status = 'completed';
      console.log(`🎉 Study plan completed: ${plan.id}`);
    }
    
    await db.write();
    return plan;
  }
  
  return undefined;
}

/**
 * Get current day's lesson
 */
export async function getCurrentLesson(phone: string): Promise<StudyPlanDay | undefined> {
  const plan = await getStudyPlanByPhone(phone);
  if (plan && plan.currentDay > 0 && plan.currentDay <= plan.totalDays) {
    return plan.plan[plan.currentDay - 1]; // Array is 0-indexed
  }
  return undefined;
}

/**
 * Pause study plan
 */
export async function pauseStudyPlan(planId: string): Promise<boolean> {
  await ensureDb();
  
  const plan = db.data.studyPlans.find(sp => sp.id === planId);
  if (plan) {
    plan.status = 'paused';
    await db.write();
    return true;
  }
  
  return false;
}

/**
 * Resume study plan
 */
export async function resumeStudyPlan(planId: string): Promise<boolean> {
  await ensureDb();
  
  const plan = db.data.studyPlans.find(sp => sp.id === planId);
  if (plan && plan.status === 'paused') {
    plan.status = 'active';
    await db.write();
    return true;
  }
  
  return false;
}

/**
 * Get all study plans for a user
 */
export async function getAllStudyPlans(phone: string): Promise<StudyPlan[]> {
  await ensureDb();
  return db.data.studyPlans
    .filter(sp => sp.phone === phone)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Delete study plan
 */
export async function deleteStudyPlan(planId: string): Promise<boolean> {
  await ensureDb();
  
  const initialLength = db.data.studyPlans.length;
  db.data.studyPlans = db.data.studyPlans.filter(sp => sp.id !== planId);
  
  if (db.data.studyPlans.length < initialLength) {
    await db.write();
    console.log(`🗑️ Deleted study plan: ${planId}`);
    return true;
  }
  
  return false;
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
