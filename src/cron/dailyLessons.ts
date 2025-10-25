import cron from 'node-cron';
import { db } from '../database';
import { getStudyPlanByPhone, incrementStudyPlanDay, getCurrentLesson } from "../database/repositories/studyPlanRepository";
import { sendWhatsAppMessage } from '../services/whatsappService';
import { StudyPlanDay } from '../types/database';

/**
 * Start daily lesson cron job
 */
export function startDailyLessonsCron() {
  const hour = Number(process.env.DAILY_LESSON_HOUR || 9);
  
  // Run at specified hour every day
  // Format: minute hour day month weekday
  const cronExpression = `0 ${hour} * * *`;
  
  cron.schedule(cronExpression, async () => {
    console.log('📚 Running daily lessons cron job...');
    
    try {
      await db.read();
      
      // Find all active study plans
      const activePlans = db.data.studyPlans?.filter(
        sp => sp.status === 'active'
      ) || [];
      
      console.log(`📊 Found ${activePlans.length} active study plans`);
      
      for (const plan of activePlans) {
        try {
          // Get current lesson
          const lesson = await getCurrentLesson(plan.phone);
          
          if (!lesson) {
            console.log(`⚠️ No current lesson for ${plan.phone}`);
            continue;
          }
          
          // Format lesson message
          const message = formatLessonMessage(lesson);
          
          // Send message
          await sendWhatsAppMessage(plan.phone, message);
          console.log(`✅ Sent lesson to ${plan.phone}: Day ${lesson.day}`);
          
          // Increment day for next time
          await incrementStudyPlanDay(plan.phone);
          
          // Rate limit: wait 2 seconds between sends
          await sleep(2000);
          
        } catch (error) {
          console.error(`❌ Error sending lesson to ${plan.phone}:`, error);
        }
      }
      
      console.log('✅ Daily lessons cron job completed');
      
    } catch (error) {
      console.error('❌ Error in daily lessons cron:', error);
    }
  });
  
  console.log(`⏰ Daily lessons cron scheduled for ${hour}:00 every day`);
}

/**
 * Format lesson into WhatsApp message
 */
function formatLessonMessage(lesson: StudyPlanDay): string {
  return `📖 Day ${lesson.day} - ${lesson.title}

${lesson.description}

📝 Key Topics:
${lesson.topics.map(t => `• ${t}`).join('\n')}

⏱️ Estimated time: ${lesson.estimatedMinutes} minutes

💬 Got questions? Just ask me anything!

Good luck! 🚀`;
}

/**
 * Sleep helper
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}