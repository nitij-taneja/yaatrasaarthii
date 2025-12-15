import { useState, useEffect } from "react";
import { useAuth } from "@/auth/auth-provider";

type EcoTask = {
  id: string;
  title: string;
  points: number;
  description: string;
  completed: boolean;
};

type StageBlock = {
  unlocked: boolean;
  tasks?: EcoTask[];
};

type DashboardData = {
  points: number;
  stages: {
    starter: StageBlock;
    traveler: StageBlock;
    warrior: StageBlock;
  };
  history: {
    taskId: string;
    title: string;
    stage: string;
    points: number;
    date: string;
  }[];
};

export default function EcoPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTask, setActiveTask] = useState<EcoTask | null>(null);
  const [feedback, setFeedback] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [completing, setCompleting] = useState(false);

  // Load dashboard data
  const loadDashboard = () => {
    console.log("Loading eco dashboard...");
    fetch("/api/eco/dashboard", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => {
        console.log("Dashboard response status:", res.status);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        console.log("Dashboard data:", data);
        setData(data);
        setError(null);
      })
      .catch(err => {
        console.error("Dashboard error:", err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Submit task completion
  const submitTask = async () => {
    if (!activeTask) return;
    setCompleting(true);

    const form = new FormData();
    form.append("taskId", activeTask.id);
    if (feedback) form.append("feedback", feedback);
    if (photo) form.append("photo", photo);

    try {
      console.log("Submitting task:", activeTask.id);
      const res = await fetch("/api/eco/task/complete", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: form,
      });

      console.log("Task completion response:", res.status);

      if (res.ok) {
        alert("✅ Task completed! Points added.");
        loadDashboard(); // Refresh data
        setActiveTask(null);
        setFeedback("");
        setPhoto(null);
      } else {
        const errorText = await res.text();
        alert(`❌ Failed to complete task: ${errorText}`);
      }
    } catch (err) {
      console.error("Task completion error:", err);
      alert("❌ Network error");
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <h1>Loading eco dashboard...</h1>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <h1>Error loading eco data</h1>
        <p>{error}</p>
        <button onClick={loadDashboard}>Retry</button>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <h1>No data available</h1>
        <button onClick={loadDashboard}>Reload</button>
      </div>
    );
  }

  const stageTitles = {
    starter: "3-Day Eco Starter 🌱",
    traveler: "7-Day Green Traveler 🍃",
    warrior: "15-Day Eco Warrior 🌳"
  };

  const stageUnlockPoints = {
    starter: 0,
    traveler: 45,
    warrior: 120,
  };

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>

      {/* 🔥 HEADER */}
      <div style={{
        border: "1px solid #ddd",
        borderRadius: "8px",
        padding: "24px",
        textAlign: "center",
        marginBottom: "32px"
      }}>
        <h2 style={{ fontSize: "48px", fontWeight: "bold", color: "#16a34a" }}>
          {data.points}
        </h2>
        <p style={{ color: "#666", marginBottom: "16px" }}>Eco Points Earned</p>
        <div style={{
          width: "100%",
          height: "8px",
          backgroundColor: "#eee",
          borderRadius: "4px",
          overflow: "hidden"
        }}>
          <div style={{
            width: `${Math.min(100, (data.points / 200) * 100)}%`,
            height: "100%",
            backgroundColor: "#16a34a"
          }}></div>
        </div>
        <p style={{ fontSize: "12px", marginTop: "8px", color: "#666" }}>
          Next level at {data.points >= 120 ? "Max!" : (data.points >= 45 ? 120 : 45)} points
        </p>
      </div>

      {/* 🌱 STAGES */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "24px",
        marginBottom: "32px"
      }}>
        {Object.entries(data.stages).map(([stage, stageData]) => {
          const locked = !stageData.unlocked;

          return (
            <div key={stage} style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "16px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ fontWeight: "600" }}>{stageTitles[stage as keyof typeof stageTitles]}</h3>
                {locked && <span>🔒</span>}
              </div>

              {locked ? (
                <p style={{ color: "#666", fontSize: "14px" }}>
                  Unlocks at {stageUnlockPoints[stage as keyof typeof stageUnlockPoints]} points
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {stageData.tasks?.map(task => (
                    <div
                      key={task.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        border: "1px solid #eee",
                        borderRadius: "6px",
                        padding: "8px"
                      }}
                    >
                      <div>
                        <p style={{ fontWeight: "500", fontSize: "14px" }}>{task.title}</p>
                        <p style={{ fontSize: "12px", color: "#666" }}>
                          +{task.points} pts
                        </p>
                      </div>

                      {task.completed ? (
                        <span style={{ color: "#16a34a", fontSize: "18px" }}>✅</span>
                      ) : (
                        <button
                          onClick={() => setActiveTask(task)}
                          style={{
                            padding: "4px 8px",
                            backgroundColor: "#16a34a",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer"
                          }}
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 🕘 HISTORY */}
      <div style={{
        border: "1px solid #ddd",
        borderRadius: "8px",
        padding: "16px"
      }}>
        <h3 style={{ fontWeight: "600", marginBottom: "16px" }}>
          📜 Eco History
        </h3>

        {data.history.length === 0 ? (
          <p style={{ color: "#666", fontSize: "14px" }}>No completed tasks yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {data.history.map(h => (
              <div
                key={h.taskId}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "14px",
                  borderBottom: "1px solid #eee",
                  paddingBottom: "4px"
                }}
              >
                <span>{h.title}</span>
                <span style={{ color: "#16a34a" }}>✨ +{h.points} pts</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ✅ COMPLETE MODAL */}
      {activeTask && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "8px",
            padding: "24px",
            width: "90%",
            maxWidth: "400px"
          }}>
            <h3 style={{ marginBottom: "16px", fontSize: "18px", fontWeight: "600" }}>
              Complete Task
            </h3>

            <p style={{ fontWeight: "500", marginBottom: "16px" }}>{activeTask.title}</p>

            <textarea
              placeholder="How did you complete this task? (optional)"
              value={feedback}
              onChange={(e: any) => setFeedback(e.target.value)}
              style={{
                width: "100%",
                minHeight: "80px",
                padding: "8px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                marginBottom: "16px"
              }}
            />

            <label style={{ display: "block", marginBottom: "16px", cursor: "pointer" }}>
              📷 Upload photo (optional)
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={(e: any) => setPhoto(e.target.files?.[0] || null)}
              />
            </label>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={submitTask}
                disabled={completing}
                style={{
                  flex: 1,
                  padding: "8px",
                  backgroundColor: completing ? "#ccc" : "#16a34a",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: completing ? "not-allowed" : "pointer"
                }}
              >
                {completing ? "Submitting..." : "Submit Task"}
              </button>

              <button
                onClick={() => setActiveTask(null)}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f3f4f6",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
