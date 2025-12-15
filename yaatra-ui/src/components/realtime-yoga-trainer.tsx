import { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Camera, CameraOff, Activity } from "lucide-react";

interface PoseLandmark {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

interface RealtimeFeedback {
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
  aiFeedback?: string;
}

export function RealtimeYogaTrainer() {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [selectedPose, setSelectedPose] = useState("Tadasana");
  const [feedback, setFeedback] = useState<RealtimeFeedback | null>(null);
  const [poseDetector, setPoseDetector] = useState<any>(null);

  const poses = [
    "Tadasana (Mountain Pose)",
    "Vrikshasana (Tree Pose)",
    "Warrior II",
    "Downward Dog",
  ];

  useEffect(() => {
    loadPoseDetection();
  }, []);

  const loadPoseDetection = async () => {
    try {
      // @ts-ignore
      const { Pose } = await import("@mediapipe/pose");
      // @ts-ignore
      const { Camera } = await import("@mediapipe/camera_utils");

      const pose = new Pose({
        locateFile: (file: string) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
        },
      });

      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      pose.onResults(onPoseResults);
      setPoseDetector(pose);
    } catch (error) {
      console.error("Error loading pose detection:", error);
    }
  };

  const onPoseResults = async (results: any) => {
    if (!results.poseLandmarks || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw landmarks
    drawLandmarks(ctx, results.poseLandmarks);

    // Extract keypoints
    const keypoints = extractKeypoints(results.poseLandmarks);

    // Send to backend for analysis
    try {
      const response = await fetch("/api/yoga/analyze-realtime", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          poseName: selectedPose,
          keypoints,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setFeedback(data);
      }
    } catch (error) {
      console.error("Analysis error:", error);
    }
  };

  const extractKeypoints = (landmarks: any[]) => {
    return {
      nose: landmarks[0],
      leftShoulder: landmarks[11],
      rightShoulder: landmarks[12],
      leftElbow: landmarks[13],
      rightElbow: landmarks[14],
      leftWrist: landmarks[15],
      rightWrist: landmarks[16],
      leftHip: landmarks[23],
      rightHip: landmarks[24],
      leftKnee: landmarks[25],
      rightKnee: landmarks[26],
      leftAnkle: landmarks[27],
      rightAnkle: landmarks[28],
    };
  };

  const drawLandmarks = (ctx: CanvasRenderingContext2D, landmarks: any[]) => {
    landmarks.forEach((landmark) => {
      const x = landmark.x * ctx.canvas.width;
      const y = landmark.y * ctx.canvas.height;

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = "#00ff00";
      ctx.fill();
    });

    // Draw connections
    const connections = [
      [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
      [11, 23], [12, 24], [23, 24], [23, 25], [25, 27],
      [24, 26], [26, 28],
    ];

    ctx.strokeStyle = "#00ff00";
    ctx.lineWidth = 2;

    connections.forEach(([start, end]) => {
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];

      ctx.beginPath();
      ctx.moveTo(startPoint.x * ctx.canvas.width, startPoint.y * ctx.canvas.height);
      ctx.lineTo(endPoint.x * ctx.canvas.width, endPoint.y * ctx.canvas.height);
      ctx.stroke();
    });
  };

  const startDetection = async () => {
    if (!poseDetector || !webcamRef.current?.video) return;

    setIsActive(true);

    // @ts-ignore
    const { Camera } = await import("@mediapipe/camera_utils");

    const camera = new Camera(webcamRef.current.video, {
      onFrame: async () => {
        if (webcamRef.current?.video) {
          await poseDetector.send({ image: webcamRef.current.video });
        }
      },
      width: 640,
      height: 480,
    });

    camera.start();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Live Pose Detection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Webcam
              ref={webcamRef}
              className="w-full rounded-lg"
              mirrored
              screenshotFormat="image/jpeg"
            />
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full"
              width={640}
              height={480}
            />
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium">Select Pose</label>
              <select
                value={selectedPose}
                onChange={(e) => setSelectedPose(e.target.value)}
                className="w-full mt-1 p-2 border rounded-md"
              >
                {poses.map((pose) => (
                  <option key={pose} value={pose}>
                    {pose}
                  </option>
                ))}
              </select>
            </div>

            <Button
              onClick={isActive ? () => setIsActive(false) : startDetection}
              className="w-full"
            >
              {isActive ? (
                <>
                  <CameraOff className="mr-2 h-4 w-4" /> Stop Detection
                </>
              ) : (
                <>
                  <Camera className="mr-2 h-4 w-4" /> Start Detection
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {feedback && (
        <Card>
          <CardHeader>
            <CardTitle>Real-time Feedback</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg">{feedback.poseName}</h3>
              <Badge variant={feedback.accuracy > 80 ? "default" : "secondary"}>
                Accuracy: {feedback.accuracy}%
              </Badge>
            </div>

            <div>
              <h4 className="font-medium mb-2">Alignment Scores</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Shoulders:</span>
                  <span className="font-medium">{feedback.alignmentScore.shoulders}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Hips:</span>
                  <span className="font-medium">{feedback.alignmentScore.hips}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Spine:</span>
                  <span className="font-medium">{feedback.alignmentScore.spine}%</span>
                </div>
              </div>
            </div>

            {feedback.feedback.length > 0 && (
              <div>
                <h4 className="font-medium mb-2 text-green-600">✓ Doing Well</h4>
                <ul className="list-disc list-inside space-y-1">
                  {feedback.feedback.map((item, i) => (
                    <li key={i} className="text-sm">{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {feedback.corrections.length > 0 && (
              <div>
                <h4 className="font-medium mb-2 text-orange-600">⚠ Corrections Needed</h4>
                <ul className="list-disc list-inside space-y-1">
                  {feedback.corrections.map((item, i) => (
                    <li key={i} className="text-sm">{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {feedback.aiFeedback && (
              <div className="p-3 bg-blue-50 rounded-md">
                <p className="text-sm">{feedback.aiFeedback}</p>
              </div>
            )}

            <div className="pt-2 border-t">
              <p className="text-sm font-medium">{feedback.nextStep}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

