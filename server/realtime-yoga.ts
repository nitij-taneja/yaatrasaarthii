import { AI_FALLBACK_ORDER } from "./config/ai";
import { groqText } from "./services/llm-text";
import { geminiText } from "./services/llm-gemini";
import { localLLM } from "./services/llm-local";

// Yoga pose landmarks reference (MediaPipe Pose has 33 landmarks)
export interface PoseLandmark {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface YogaPoseKeypoints {
  nose: PoseLandmark;
  leftShoulder: PoseLandmark;
  rightShoulder: PoseLandmark;
  leftElbow: PoseLandmark;
  rightElbow: PoseLandmark;
  leftWrist: PoseLandmark;
  rightWrist: PoseLandmark;
  leftHip: PoseLandmark;
  rightHip: PoseLandmark;
  leftKnee: PoseLandmark;
  rightKnee: PoseLandmark;
  leftAnkle: PoseLandmark;
  rightAnkle: PoseLandmark;
}

export interface RealtimeFeedback {
  poseName: string;
  accuracy: number;
  feedback: string[];
  corrections: string[];
  alignmentScore: {
    shoulders: number;
    hips: number;
    knees: number;
    spine: number;
    overall: number;
  };
  nextStep: string;
}

// Calculate angle between three points
function calculateAngle(a: PoseLandmark, b: PoseLandmark, c: PoseLandmark): number {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs(radians * 180.0 / Math.PI);
  if (angle > 180.0) {
    angle = 360 - angle;
  }
  return angle;
}

// Check if shoulders are level
function checkShoulderAlignment(keypoints: YogaPoseKeypoints): { aligned: boolean; score: number } {
  const shoulderDiff = Math.abs(keypoints.leftShoulder.y - keypoints.rightShoulder.y);
  const score = Math.max(0, 100 - (shoulderDiff * 500));
  return { aligned: shoulderDiff < 0.05, score };
}

// Check if hips are level
function checkHipAlignment(keypoints: YogaPoseKeypoints): { aligned: boolean; score: number } {
  const hipDiff = Math.abs(keypoints.leftHip.y - keypoints.rightHip.y);
  const score = Math.max(0, 100 - (hipDiff * 500));
  return { aligned: hipDiff < 0.05, score };
}

// Check spine alignment
function checkSpineAlignment(keypoints: YogaPoseKeypoints): { aligned: boolean; score: number } {
  const midShoulder = {
    x: (keypoints.leftShoulder.x + keypoints.rightShoulder.x) / 2,
    y: (keypoints.leftShoulder.y + keypoints.rightShoulder.y) / 2,
    z: 0,
    visibility: 1,
  };
  const midHip = {
    x: (keypoints.leftHip.x + keypoints.rightHip.x) / 2,
    y: (keypoints.leftHip.y + keypoints.rightHip.y) / 2,
    z: 0,
    visibility: 1,
  };
  
  const spineAngle = Math.abs(90 - calculateAngle(
    { ...midShoulder, y: midShoulder.y - 0.1, x: midShoulder.x, z: 0, visibility: 1 },
    midShoulder,
    midHip
  ));
  
  const score = Math.max(0, 100 - (spineAngle * 2));
  return { aligned: spineAngle < 10, score };
}

// Analyze specific yoga poses
export function analyzeYogaPose(
  poseName: string,
  keypoints: YogaPoseKeypoints
): RealtimeFeedback {
  const feedback: string[] = [];
  const corrections: string[] = [];
  
  const shoulderAlign = checkShoulderAlignment(keypoints);
  const hipAlign = checkHipAlignment(keypoints);
  const spineAlign = checkSpineAlignment(keypoints);
  
  let kneeScore = 100;
  let accuracy = 0;

  switch (poseName.toLowerCase()) {
    case "tadasana":
    case "mountain pose":
      // Check if standing straight
      if (shoulderAlign.aligned) {
        feedback.push("✓ Shoulders are level");
      } else {
        corrections.push("Level your shoulders - one is higher than the other");
      }
      
      if (hipAlign.aligned) {
        feedback.push("✓ Hips are aligned");
      } else {
        corrections.push("Align your hips - distribute weight evenly");
      }
      
      if (spineAlign.aligned) {
        feedback.push("✓ Spine is straight");
      } else {
        corrections.push("Straighten your spine - imagine a string pulling you up");
      }
      
      accuracy = (shoulderAlign.score + hipAlign.score + spineAlign.score) / 3;
      break;

    case "vrikshasana":
    case "tree pose":
      // Check balance and alignment
      const kneeAngle = calculateAngle(keypoints.rightHip, keypoints.rightKnee, keypoints.rightAnkle);
      
      if (kneeAngle > 80 && kneeAngle < 100) {
        feedback.push("✓ Standing leg is straight");
      } else {
        corrections.push("Keep your standing leg straight and strong");
      }
      
      if (shoulderAlign.aligned) {
        feedback.push("✓ Upper body is balanced");
      } else {
        corrections.push("Balance your upper body - shoulders level");
      }
      
      kneeScore = Math.max(0, 100 - Math.abs(90 - kneeAngle) * 2);
      accuracy = (shoulderAlign.score + hipAlign.score + kneeScore) / 3;
      break;

    case "warrior ii":
    case "virabhadrasana ii":
      const frontKneeAngle = calculateAngle(keypoints.leftHip, keypoints.leftKnee, keypoints.leftAnkle);
      
      if (frontKneeAngle > 85 && frontKneeAngle < 95) {
        feedback.push("✓ Front knee at 90 degrees");
      } else {
        corrections.push("Bend front knee to 90 degrees - knee over ankle");
      }
      
      if (shoulderAlign.aligned) {
        feedback.push("✓ Arms parallel to ground");
      } else {
        corrections.push("Keep arms parallel to the floor");
      }
      
      kneeScore = Math.max(0, 100 - Math.abs(90 - frontKneeAngle) * 2);
      accuracy = (shoulderAlign.score + kneeScore + spineAlign.score) / 3;
      break;

    default:
      feedback.push("Pose detected - analyzing alignment");
      accuracy = (shoulderAlign.score + hipAlign.score + spineAlign.score) / 3;
  }

  return {
    poseName,
    accuracy: Math.round(accuracy),
    feedback,
    corrections,
    alignmentScore: {
      shoulders: Math.round(shoulderAlign.score),
      hips: Math.round(hipAlign.score),
      knees: Math.round(kneeScore),
      spine: Math.round(spineAlign.score),
      overall: Math.round(accuracy),
    },
    nextStep: accuracy > 80 ? "Hold this pose and focus on your breath" : "Make the suggested corrections",
  };
}

// Helper function to get AI text based on mode
async function getAIText(prompt: string): Promise<string> {
  const fallbackOrder = AI_FALLBACK_ORDER;

  for (const mode of fallbackOrder) {
    try {
      if (mode === "groq" && process.env.GROQ_API_KEY) {
        return await groqText(prompt);
      }
      if (mode === "gemini" && process.env.GEMINI_API_KEY) {
        return await geminiText(prompt);
      }
      if (mode === "local") {
        return await localLLM(prompt);
      }
    } catch (error: any) {
      console.error(`${mode} LLM failed:`, error.message);
      continue; // Try next in fallback chain
    }
  }

  return ""; // No AI available
}

// Get AI-powered detailed feedback
export async function getAIYogaFeedback(
  poseName: string,
  keypoints: YogaPoseKeypoints,
  imageBase64?: string
): Promise<string> {
  const analysis = analyzeYogaPose(poseName, keypoints);

  const prompt = `As a yoga instructor, provide encouraging feedback for ${poseName}:

Current alignment scores:
- Shoulders: ${analysis.alignmentScore.shoulders}%
- Hips: ${analysis.alignmentScore.hips}%
- Spine: ${analysis.alignmentScore.spine}%
- Overall: ${analysis.alignmentScore.overall}%

Corrections needed: ${analysis.corrections.join(", ") || "None"}

Provide 2-3 sentences of encouraging, specific guidance. Be warm and supportive.`;

  try {
    const aiText = await getAIText(prompt);
    if (aiText) {
      return aiText;
    }
  } catch (error: any) {
    console.error("AI feedback error:", error.message);
  }

  // Fallback to deterministic feedback
  const fallbackFeedback = analysis.feedback.join(". ");
  const fallbackCorrections = analysis.corrections.length > 0
    ? " Focus on: " + analysis.corrections.join(". ")
    : "";
  return fallbackFeedback + fallbackCorrections || "Keep practicing, you're doing great!";
}

