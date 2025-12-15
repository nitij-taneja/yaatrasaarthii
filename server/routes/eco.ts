import { Express } from "express";
import { db } from "../db";
import { ecoProgress } from "@shared/schema";
import { ECO_TASKS } from "../eco/mockTasks";
import multer from "multer";
import { eq } from "drizzle-orm";
import { authenticateJWT } from "../middleware/auth";

const upload = multer({ storage: multer.memoryStorage() });

export function registerEcoRoutes(app: Express) {

  // 🔹 Get User's Eco Dashboard (MAIN API)
  app.get("/api/eco/dashboard", authenticateJWT, async (req, res) => {
    try {
      const userId = (req as any).user.id;

      // Get user progress or create if new
      let progress = await db.query.ecoProgress.findFirst({
        where: eq(ecoProgress.userId, userId),
      });

      if (!progress) {
        await db.insert(ecoProgress).values({
          userId,
          completedTaskIds: "[]",
          points: 0,
          feedback: "{}",
        });
        progress = await db.query.ecoProgress.findFirst({
          where: eq(ecoProgress.userId, userId),
        });
      }

      const completedIds = JSON.parse(progress?.completedTaskIds || "[]");

      // Calculate stage unlocks
      const points = progress?.points || 0;
      const stages: any = {
        starter: { unlocked: true },
        traveler: { unlocked: points >= 45 },
        warrior: { unlocked: points >= 120 },
      };

      // Build tasks with completion status
      ["starter", "traveler", "warrior"].forEach(stage => {
        const unlocked = stages[stage].unlocked;
        if (unlocked) {
          stages[stage].tasks = ECO_TASKS[stage as keyof typeof ECO_TASKS].map((task: any) => ({
            ...task,
            completed: completedIds.includes(task.id),
          }));
        }
      });

      // Build history
      const history = completedIds.map((taskId: string) => {
        const stageKey = Object.keys(ECO_TASKS).find((stage: string) =>
          (ECO_TASKS as any)[stage].find((t: any) => t.id === taskId)
        ) || "unknown";

        const task = (ECO_TASKS as any)[stageKey]?.find((t: any) => t.id === taskId);
        return {
          taskId,
          title: task?.title || taskId,
          stage: stageKey,
          points: task?.points || 10,
          date: new Date().toISOString(), // Mock date
        };
      });

      res.json({
        points,
        stages,
        history,
      });
    } catch (err: any) {
      console.error("Dashboard error:", err);
      res.status(500).json({ message: err?.message || "Failed to load eco dashboard" });
    }
  });

  // 🔹 Complete Task
  app.post("/api/eco/task/complete", authenticateJWT, upload.single("photo"), async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const { taskId, feedback } = req.body;

      if (!taskId) {
        return res.status(400).json({ message: "taskId required" });
      }

      // Get current progress
      let progress = await db.query.ecoProgress.findFirst({
        where: eq(ecoProgress.userId, userId),
      });

      if (!progress) {
        return res.status(404).json({ message: "User progress not found" });
      }

      const completedIds = JSON.parse(progress.completedTaskIds);
      const feedbackData = JSON.parse(progress.feedback);

      // Check if already completed
      if (completedIds.includes(taskId)) {
        return res.status(400).json({ message: "Task already completed" });
      }

      // Find task points
      let taskPoints = 10; // default
      Object.values(ECO_TASKS).forEach(stageTasks => {
        const found = stageTasks.find(t => t.id === taskId);
        if (found) taskPoints = found.points;
      });

      // Update progress
      completedIds.push(taskId);
      feedbackData[taskId] = {
        text: feedback || "",
        image: req.file ? `data:image/jpeg;base64,${req.file.buffer.toString("base64")}` : null,
        date: new Date().toISOString(),
      };

      await db.update(ecoProgress).set({
        completedTaskIds: JSON.stringify(completedIds),
        points: progress.points + taskPoints,
        feedback: JSON.stringify(feedbackData),
        updatedAt: new Date().toISOString(),
      }).where(eq(ecoProgress.userId, userId));

      res.json({ success: true });
    } catch (err: any) {
      console.error("Task completion error:", err);
      res.status(500).json({ message: err?.message || "Failed to complete task" });
    }
  });
}
