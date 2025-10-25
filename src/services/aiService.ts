import { openai } from '../config/openai';
import { StudyPlanDay } from '../types/database';

/**
 * Generate a 30-day study plan from PDF text using OpenAI
 */
export async function generateStudyPlan(
  pdfText: string, 
  fileName: string
): Promise<StudyPlanDay[]> {
  try {
    console.log('🤖 Generating study plan with OpenAI...', fileName);
    
    // Truncate text if too long (GPT has token limits)
    const maxChars = 15000;
    const truncatedText = pdfText.length > maxChars 
      ? pdfText.substring(0, maxChars) + '...' 
      : pdfText;

    const prompt = `You are an expert educational planner. Analyze the following study material and create a comprehensive 30-day study plan.

Material: ${fileName}

Content:
${truncatedText}

Create a JSON array with exactly 30 objects. Each object must have:
- day: number (1-30)
- title: string (concise lesson title, max 50 chars)
- description: string (2-3 sentences explaining what to study)
- topics: array of 3-5 key topics/concepts as strings
- estimatedMinutes: number (realistic time: 30-90 minutes)

Make it progressive - build concepts day by day. Early days should be foundational, later days more advanced.

Return ONLY valid JSON array, no other text.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert educational planner. You create structured, progressive learning plans. Always return valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 3000
    });

    const responseText = completion.choices[0].message.content?.trim() || '[]';
    console.log("------------------------------------------------------------------------------------------------", responseText, "-----------------------------------------------------------------------------------------------------")
    // Parse JSON response
    let plan: StudyPlanDay[];
    try {
      plan = JSON.parse(responseText);
    } catch (parseError) {
      console.error('❌ Failed to parse OpenAI response as JSON');
      console.log('Response:', responseText.substring(0, 200));
      throw new Error('Invalid JSON response from OpenAI');
    }

    // Validate plan structure
    if (!Array.isArray(plan) || plan.length === 0) {
      throw new Error('OpenAI returned invalid plan structure');
    }

    // Ensure exactly 30 days
    if (plan.length > 30) {
      plan = plan.slice(0, 30);
    } else if (plan.length < 30) {
      // Fill remaining days with review sessions
      const remaining = 30 - plan.length;
      for (let i = 0; i < remaining; i++) {
        plan.push({
          day: plan.length + 1,
          title: `Review Session ${i + 1}`,
          description: 'Review and consolidate previous topics. Practice exercises and test your understanding.',
          topics: ['Review', 'Practice', 'Self-assessment'],
          estimatedMinutes: 60
        });
      }
    }

    console.log(`✅ Generated ${plan.length}-day study plan`);
    return plan;

  } catch (error: any) {
    console.error('❌ Error generating study plan:', error.message);
    
    // Fallback: Create a basic 30-day plan
    console.log('⚠️ Using fallback study plan');
    return generateFallbackPlan(fileName);
  }
}

/**
 * Fallback study plan if AI fails
 */
function generateFallbackPlan(fileName: string): StudyPlanDay[] {
  const plan: StudyPlanDay[] = [];
  
  for (let day = 1; day <= 30; day++) {
    let title, description, topics;
    
    if (day <= 10) {
      // Foundation phase
      title = `Day ${day}: Foundation Concepts`;
      description = `Begin with fundamental concepts from ${fileName}. Focus on understanding basic principles and terminology.`;
      topics = ['Basic concepts', 'Key terms', 'Fundamentals'];
    } else if (day <= 20) {
      // Intermediate phase
      title = `Day ${day}: Intermediate Topics`;
      description = `Build upon foundational knowledge. Explore intermediate concepts and their applications.`;
      topics = ['Intermediate concepts', 'Applications', 'Examples'];
    } else {
      // Advanced phase
      title = `Day ${day}: Advanced Review`;
      description = `Review and synthesize all learned material. Practice problems and test understanding.`;
      topics = ['Review', 'Practice', 'Synthesis'];
    }
    
    plan.push({
      day,
      title,
      description,
      topics,
      estimatedMinutes: 45
    });
  }
  
  return plan;
}

/**
 * Answer user question using OpenAI (context-aware)
 */
export async function answerQuestion(
  question: string,
  pdfText: string,
  currentLesson?: StudyPlanDay
): Promise<string> {
  try {
    console.log('🤖 Answering question with OpenAI...');
    
    // Build context
    let context = '';
    if (currentLesson) {
      context = `Current Lesson (Day ${currentLesson.day}): ${currentLesson.title}
Topics: ${currentLesson.topics.join(', ')}
Description: ${currentLesson.description}

`;
    }
    
    // Add relevant PDF excerpt (search for keywords)
    const keywords = question.toLowerCase().split(' ').filter(w => w.length > 3);
    const relevantChunks = findRelevantText(pdfText, keywords, 2000);
    
    if (relevantChunks) {
      context += `Relevant Material:\n${relevantChunks}\n\n`;
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an encouraging and knowledgeable AI tutor. You help students understand their study material through clear explanations and examples.

${context}

Guidelines:
- Be concise but thorough (2-4 short paragraphs)
- Use simple language and examples
- Encourage the student
- If the question is off-topic, gently redirect to study material
- Break down complex concepts into simpler parts`
        },
        {
          role: 'user',
          content: question
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    const answer = completion.choices[0].message.content?.trim() || 
      "I'm not sure how to answer that. Could you rephrase your question?";
    
    console.log('✅ Question answered');
    return answer;

  } catch (error: any) {
    console.error('❌ Error answering question:', error.message);
    return "I'm having trouble processing your question right now. Please try again in a moment.";
  }
}

/**
 * Find relevant text from PDF based on keywords
 */
function findRelevantText(text: string, keywords: string[], maxChars: number): string {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  
  // Score each sentence based on keyword matches
  const scoredSentences = sentences.map(sentence => {
    const lowerSentence = sentence.toLowerCase();
    const score = keywords.reduce((acc, keyword) => {
      return acc + (lowerSentence.includes(keyword) ? 1 : 0);
    }, 0);
    return { sentence, score };
  });
  
  // Get top scoring sentences
  const relevant = scoredSentences
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(s => s.sentence.trim())
    .join('. ');
  
  // Truncate if too long
  return relevant.length > maxChars 
    ? relevant.substring(0, maxChars) + '...' 
    : relevant;
}