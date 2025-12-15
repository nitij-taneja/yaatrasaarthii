import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, CheckCircle2, PauseCircle, PlayCircle, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { YogaPose } from "@shared/schema";

interface YogaTrainerProps {
  selectedPose: YogaPose | null;
}

export function YogaTrainer({ selectedPose }: YogaTrainerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    if (isCameraActive) {
      stopCamera();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
    } catch (err) {
      console.error(err);
      toast({
        title: "Camera error",
        description: "Could not access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const analyzeCurrentFrame = async () => {
    if (!selectedPose) {
      toast({
        title: "Select a pose",
        description: "Choose an asana on the left to get pose feedback.",
      });
      return;
    }
    if (!isCameraActive || !videoRef.current || !canvasRef.current) {
      toast({
        title: "Camera required",
        description: "Start the camera before analyzing your posture.",
      });
      return;
    }

    setIsAnalyzing(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setIsAnalyzing(false);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // NOTE: This is where TFJS MoveNet/BlazePose analysis will be plugged in.
    // For now, we simulate a score and simple feedback based on the selected pose
    // so the UI is fully functional while you wire the actual model.

    // Placeholder basic scoring logic (to be replaced with real pose estimation)
    const score = Math.floor(70 + Math.random() * 30); // 70-99
    const feedback =
      score > 90
        ? "Excellent alignment. Maintain your breath and stay for a few more breaths."
        : score > 80
        ? "Good pose. Slightly adjust your spine and ensure even weight on both feet."
        : "Focus on grounding your feet and lengthening your spine. Keep your joints soft, not locked.";

    setLastScore(score);
    setLastFeedback(feedback);
    setIsAnalyzing(false);
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Please upload a file under 10 MB.", variant: "destructive" });
      return;
    }

    // TODO: send file to a dedicated pose-analysis endpoint when backend is ready.
    // For now, we just set a generic feedback message so the flow is end-to-end.
    setIsAnalyzing(true);
    setTimeout(() => {
      setLastScore(85);
      setLastFeedback(
        "Analyzed your uploaded pose. Overall alignment is good. Pay attention to knee tracking and hip stability.",
      );
      setIsAnalyzing(false);
    }, 1200);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span>AI Posture Coach</span>
          {selectedPose && <span className="text-xs text-muted-foreground">for {selectedPose.name}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="relative bg-black/80 rounded-lg overflow-hidden aspect-video">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className={`w-full h-full object-cover ${isCameraActive ? "" : "opacity-40"}`}
          />
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
          {!isCameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground text-sm">
              <Camera className="w-8 h-8 mb-2" />
              <p>Camera is off. Start it to see live feedback.</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={startCamera}
            variant={isCameraActive ? "destructive" : "default"}
            size="sm"
            className="flex-1 min-w-[120px]"
          >
            {isCameraActive ? (
              <>
                <PauseCircle className="w-4 h-4 mr-2" /> Stop Camera
              </>
            ) : (
              <>
                <Camera className="w-4 h-4 mr-2" /> Start Camera
              </>
            )}
          </Button>

          <Button
            onClick={analyzeCurrentFrame}
            disabled={isAnalyzing || !isCameraActive || !selectedPose}
            size="sm"
            className="flex-1 min-w-[120px]"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" /> Check Pose
              </>
            )}
          </Button>

          <Button asChild variant="outline" size="sm" className="min-w-[120px]">
            <label className="flex items-center cursor-pointer">
              <Upload className="w-4 h-4 mr-2" /> Upload Photo/Video
              <input
                type="file"
                accept="image/jpeg,image/png,video/mp4,video/webm"
                className="hidden"
                onChange={handleUpload}
              />
            </label>
          </Button>
        </div>

        <div className="p-3 rounded-lg border bg-muted space-y-1 min-h-[80px]">
          {isAnalyzing && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing your alignment...
            </div>
          )}
          {!isAnalyzing && lastScore != null && (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Pose score</span>
                <span className="font-semibold">{lastScore}/100</span>
              </div>
              {lastFeedback && <p className="text-xs text-muted-foreground mt-1">{lastFeedback}</p>}
            </>
          )}
          {!isAnalyzing && lastScore == null && (
            <p className="text-xs text-muted-foreground">
              Start the camera or upload a short clip to receive posture feedback for the selected asana.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
