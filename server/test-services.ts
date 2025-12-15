/**
 * Test script to verify all services are working
 * Run with: tsx server/test-services.ts
 */

import { generateAnswer } from "./multi-llm";
import { predictCrowdLevel } from "./crowd-prediction";
import { getWeatherByLocation } from "./weather-service";
import { analyzeYogaPose } from "./realtime-yoga";


console.log("🧪 Testing YaatrasAATHI Services...\n");

async function testMultiLLM() {
  console.log("1️⃣ Testing Multi-LLM Service...");
  try {
    const result = await generateAnswer({
      question: "What is the significance of Badrinath temple?",
      language: "en",
      aiRole: "cultural_expert",
      contexts: [
        {
          sourceType: "site",
          id: "test",
          title: "Badrinath Temple",
          snippet: "One of the four Char Dham pilgrimage sites, dedicated to Lord Vishnu.",
        },
      ],
    });
    console.log("✅ Multi-LLM working!");
    console.log(`   Model used: ${result.model}`);
    console.log(`   Response: ${result.answer.substring(0, 100)}...`);
  } catch (error) {
    console.error("❌ Multi-LLM failed:", error);
  }
  console.log();
}

async function testCrowdPrediction() {
  console.log("2️⃣ Testing Crowd Prediction Service...");
  try {
    // Test with a weekend in peak season
    const testDate = new Date("2024-06-15"); // June weekend
    const prediction = await predictCrowdLevel("test-site-id", testDate);
    console.log("✅ Crowd Prediction working!");
    console.log(`   Level: ${prediction.level}`);
    console.log(`   Score: ${prediction.score}/100`);
    console.log(`   Best time: ${prediction.bestTimeToVisit}`);
    console.log(`   Reasoning: ${prediction.reasoning}`);
  } catch (error) {
    console.error("❌ Crowd Prediction failed:", error);
  }
  console.log();
}

async function testWeatherService() {
  console.log("3️⃣ Testing Weather Service...");
  try {
    const weather = await getWeatherByLocation("Rishikesh");
    if (weather) {
      console.log("✅ Weather Service working!");
      console.log(`   Location: ${weather.location}`);
      console.log(`   Temperature: ${weather.temperature}°C`);
      console.log(`   Condition: ${weather.condition}`);
      console.log(`   Description: ${weather.description}`);
    } else {
      console.log("⚠️  Weather Service returned null (API key might be invalid)");
    }
  } catch (error) {
    console.error("❌ Weather Service failed:", error);
  }
  console.log();
}

async function testYogaPoseAnalysis() {
  console.log("4️⃣ Testing Yoga Pose Analysis...");
  try {
    // Test with mock keypoints for Tadasana
    const mockKeypoints = {
      nose: { x: 0.5, y: 0.2, z: 0, visibility: 1 },
      leftShoulder: { x: 0.4, y: 0.35, z: 0, visibility: 1 },
      rightShoulder: { x: 0.6, y: 0.35, z: 0, visibility: 1 },
      leftElbow: { x: 0.35, y: 0.5, z: 0, visibility: 1 },
      rightElbow: { x: 0.65, y: 0.5, z: 0, visibility: 1 },
      leftWrist: { x: 0.3, y: 0.65, z: 0, visibility: 1 },
      rightWrist: { x: 0.7, y: 0.65, z: 0, visibility: 1 },
      leftHip: { x: 0.42, y: 0.6, z: 0, visibility: 1 },
      rightHip: { x: 0.58, y: 0.6, z: 0, visibility: 1 },
      leftKnee: { x: 0.41, y: 0.75, z: 0, visibility: 1 },
      rightKnee: { x: 0.59, y: 0.75, z: 0, visibility: 1 },
      leftAnkle: { x: 0.4, y: 0.9, z: 0, visibility: 1 },
      rightAnkle: { x: 0.6, y: 0.9, z: 0, visibility: 1 },
    };

    const analysis = analyzeYogaPose("Tadasana", mockKeypoints);
    console.log("✅ Yoga Pose Analysis working!");
    console.log(`   Pose: ${analysis.poseName}`);
    console.log(`   Accuracy: ${analysis.accuracy}%`);
    console.log(`   Alignment Scores:`);
    console.log(`     - Shoulders: ${analysis.alignmentScore.shoulders}%`);
    console.log(`     - Hips: ${analysis.alignmentScore.hips}%`);
    console.log(`     - Spine: ${analysis.alignmentScore.spine}%`);
    console.log(`   Feedback: ${analysis.feedback.join(", ")}`);
  } catch (error) {
    console.error("❌ Yoga Pose Analysis failed:", error);
  }
  console.log();
}

async function testChromaDB() {
  console.log("5️⃣ Testing ChromaDB Service...");
  console.log("ℹ️  ChromaDB removed - this service is no longer available");
  console.log("ℹ️  RAG functionality now uses SQL full-text search instead");
  console.log();
}

async function runAllTests() {
  console.log("=" .repeat(60));
  console.log("🕉️  YaatrasAATHI Service Tests");
  console.log("=" .repeat(60));
  console.log();

  await testMultiLLM();
  await testCrowdPrediction();
  await testWeatherService();
  await testYogaPoseAnalysis();
  await testChromaDB();

  console.log("=" .repeat(60));
  console.log("✅ All tests completed!");
  console.log("=" .repeat(60));
  
  process.exit(0);
}

runAllTests().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
