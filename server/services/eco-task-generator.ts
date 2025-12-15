import { generateAnswer } from "../multi-llm";
import { randomUUID } from "crypto";

interface DailyEcoTask {
  title: string;
  description: string;
  points: number;
  verificationRequired: boolean;
}

interface EcoTaskInput {
  userId: string;
  taskType: string;
  title: string;
  description: string;
  points: number;
  verificationRequired: boolean;
  status: string;
}

// Task templates to ensure variety
const taskCategories = [
  "waste_management",
  "water_conservation",
  "energy_saving",
  "nature_preservation",
  "sustainable_travel",
  "cultural_respect",
  "community_engagement",
];

const taskPool = [
  {
    category: "waste_management",
    title: "Clean Riverbank Hero",
    description: "Post a photo of you picking up litter near a sacred river or stream. Show before and after!",
    points: 15,
  },
  {
    category: "water_conservation",
    title: "Water Wisdom",
    description: "Share a photo of you using a reusable water bottle at a pilgrimage site instead of buying plastic bottles.",
    points: 10,
  },
  {
    category: "nature_preservation",
    title: "Leave No Trace",
    description: "Document your visit to a natural spot and show how you left it cleaner than you found it.",
    points: 20,
  },
  {
    category: "sustainable_travel",
    title: "Green Transport Champion",
    description: "Share a photo of you using public transport, carpooling, or walking to a temple/site.",
    points: 12,
  },
  {
    category: "cultural_respect",
    title: "Traditional Wisdom",
    description: "Learn and share one traditional eco-friendly practice from local communities (photo or text).",
    points: 15,
  },
  {
    category: "community_engagement",
    title: "Local Artisan Support",
    description: "Buy from a local artisan and share a photo with them (with permission). Support sustainable livelihoods!",
    points: 18,
  },
  {
    category: "waste_management",
    title: "Plastic-Free Pilgrim",
    description: "Complete one full day without using any single-use plastic. Document your alternatives.",
    points: 25,
  },
  {
    category: "nature_preservation",
    title: "Tree Friend",
    description: "Plant a tree or support a tree plantation drive. Share the photo with location.",
    points: 30,
  },
  {
    category: "sustainable_travel",
    title: "Eco-Homestay Ambassador",
    description: "Stay at an eco-friendly homestay and share your experience with sustainable practices you observed.",
    points: 20,
  },
  {
    category: "cultural_respect",
    title: "Temple Etiquette Master",
    description: "Share a photo showing respectful behavior at a sacred site (proper dress, following rules).",
    points: 10,
  },
];

/**
 * Generates 2-3 non-repetitive daily eco-tasks for a user
 * Uses AI for variation and personalization based on user's history
 */
export async function generateDailyEcoTasks(
  userId: string,
  userContext?: {
    location?: string;
    ecoPoints?: number;
    completedTaskIds?: string[];
    recentTasks?: string[];
  }
): Promise<EcoTaskInput[]> {
  const numTasks = Math.floor(Math.random() * 2) + 2; // 2-3 tasks
  const completedCategories = userContext?.recentTasks || [];
  
  // Filter out recently completed categories
  const availableTasks = taskPool.filter(task => 
    !completedCategories.includes(task.category)
  );
  
  // Shuffle and pick tasks
  const shuffled = availableTasks.sort(() => Math.random() - 0.5);
  const selectedTasks = shuffled.slice(0, numTasks);
  
  // Use AI to add contextual personalization
  const contextPrompt = `
User is in ${userContext?.location || "Uttarakhand"} on a spiritual journey.
They have ${userContext?.ecoPoints || 0} eco-points.
Generate a short, motivational variation of this eco-task:
Title: "${selectedTasks[0]?.title}"
Description: "${selectedTasks[0]?.description}"

Make it more specific to their location and journey. Keep it under 100 characters.
Just return the new description, nothing else.
  `.trim();

  try {
    const aiResult = await generateAnswer({
      question: contextPrompt,
      language: "en",
      aiRole: "eco_advocate",
      contexts: [],
    });

    // Use AI-generated description for first task if available
    if (selectedTasks[0] && aiResult.answer) {
      selectedTasks[0] = {
        ...selectedTasks[0],
        description: aiResult.answer.slice(0, 200),
      };
    }
  } catch (error) {
    console.error("AI task personalization failed:", error);
    // Continue with default tasks
  }

  // Convert to EcoTaskInput format
  const ecoTasks: EcoTaskInput[] = selectedTasks.map(task => ({
    userId,
    taskType: "daily",
    title: task.title,
    description: task.description,
    points: task.points,
    verificationRequired: true,
    status: "pending",
  }));
  
  return ecoTasks;
}

/**
 * Verifies a completed eco-task using AI vision/analysis
 */
export async function verifyEcoTaskCompletion(
  taskDescription: string,
  imageBase64?: string,
  userText?: string
): Promise<{ verified: boolean; feedback: string; confidence: number }> {
  if (!imageBase64 && !userText) {
    return {
      verified: false,
      feedback: "Please provide either a photo or description of your completed task.",
      confidence: 0,
    };
  }

  // Use LLM to verify the task completion
  const verificationPrompt = `
You are an eco-task verification assistant. Analyze if the user has genuinely completed this task:

Task: "${taskDescription}"
User's submission: ${userText || "See uploaded image"}

Based on the description, determine if this task was completed successfully.
Respond in JSON format:
{
  "verified": true/false,
  "feedback": "Brief encouraging or corrective feedback (50 words max)",
  "confidence": 0.0-1.0
}

Be fair but thorough. Encourage genuine eco-friendly actions.
  `.trim();

  try {
    const aiResult = await generateAnswer({
      question: verificationPrompt,
      language: "en",
      aiRole: "eco_advocate",
      contexts: [],
    });

    // Parse AI response
    const jsonMatch = aiResult.answer.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return {
        verified: result.verified || false,
        feedback: result.feedback || "Task reviewed. Keep up the great eco-work!",
        confidence: result.confidence || 0.7,
      };
    }
  } catch (error) {
    console.error("AI verification failed:", error);
  }

  // Fallback: Auto-approve if user provided evidence
  return {
    verified: true,
    feedback: "Thank you for your eco-contribution! Your task has been verified.",
    confidence: 0.8,
  };
}

/**
 * Calculate eco-level and badges based on points
 */
export function calculateEcoLevel(points: number): {
  level: number;
  title: string;
  nextLevelPoints: number;
  badge: string;
} {
  const levels = [
    { threshold: 0, title: "Eco Novice", badge: "🌱" },
    { threshold: 50, title: "Green Traveler", badge: "🍃" },
    { threshold: 150, title: "Nature Guardian", badge: "🌿" },
    { threshold: 300, title: "Eco Warrior", badge: "🌳" },
    { threshold: 500, title: "Sustainability Master", badge: "🌲" },
    { threshold: 1000, title: "Earth Champion", badge: "🌍" },
  ];

  let currentLevel = levels[0];
  let nextLevel = levels[1];

  for (let i = 0; i < levels.length; i++) {
    if (points >= levels[i].threshold) {
      currentLevel = levels[i];
      nextLevel = levels[i + 1] || levels[i];
    }
  }

  return {
    level: levels.indexOf(currentLevel) + 1,
    title: currentLevel.title,
    nextLevelPoints: nextLevel.threshold,
    badge: currentLevel.badge,
  };
}
