import { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Volume2, VolumeX, Play, Pause, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";

interface VoiceInteractionControlsProps {
  onTranscript?: (text: string) => void;
  language?: string;
  autoPlayResponse?: boolean;
}

export function VoiceInteractionControls({
  onTranscript,
  language = "en",
  autoPlayResponse = true,
}: VoiceInteractionControlsProps) {
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState([0.7]);
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = language === "hi" ? "hi-IN" : "en-US";

        recognitionRef.current.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0])
            .map((result: any) => result.transcript)
            .join("");

          if (event.results[0].isFinal && onTranscript) {
            onTranscript(transcript);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          if (isListening) {
            // Auto-restart if still in listening mode
            try {
              recognitionRef.current.start();
            } catch (e) {
              setIsListening(false);
            }
          }
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [language, isListening, onTranscript]);

  // Audio controls
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume[0];
    }
  }, [volume, isMuted]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition not supported in this browser. Please use Chrome/Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error("Failed to start recognition:", error);
      }
    }
  };

  const playTTS = async (text: string) => {
    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
      });

      if (!response.ok) throw new Error("TTS failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      audioRef.current = new Audio(url);
      audioRef.current.volume = isMuted ? 0 : volume[0];
      
      audioRef.current.onplay = () => setIsPlaying(true);
      audioRef.current.onpause = () => {
        setIsPlaying(false);
        setIsPaused(true);
      };
      audioRef.current.onended = () => {
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentAudioUrl(null);
      };
      
      await audioRef.current.play();
      setCurrentAudioUrl(url);
      setIsPaused(false);
    } catch (error) {
      console.error("TTS playback error:", error);
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const resumeAudio = () => {
    if (audioRef.current) {
      audioRef.current.play();
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentAudioUrl(null);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <Card className="p-4">
      <div className="space-y-4">
        {/* STT Controls */}
        <div className="flex items-center gap-3">
          <Button
            onClick={toggleListening}
            variant={isListening ? "destructive" : "default"}
            size="lg"
            className="relative"
          >
            {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            {isListening && (
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
            )}
          </Button>
          <span className="text-sm text-muted-foreground">
            {isListening ? "Listening... (click to stop)" : "Click to speak"}
          </span>
        </div>

        {/* TTS Controls */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {!isPlaying && !isPaused && (
              <Button
                onClick={() => playTTS("Test audio playback")}
                variant="outline"
                size="sm"
                disabled={isPlaying}
              >
                <Play className="h-4 w-4 mr-2" />
                Test Audio
              </Button>
            )}
            
            {isPlaying && (
              <Button onClick={pauseAudio} variant="outline" size="sm">
                <Pause className="h-4 w-4 mr-2" />
                Pause
              </Button>
            )}
            
            {isPaused && (
              <Button onClick={resumeAudio} variant="outline" size="sm">
                <Play className="h-4 w-4 mr-2" />
                Resume
              </Button>
            )}
            
            {(isPlaying || isPaused) && (
              <Button onClick={stopAudio} variant="outline" size="sm">
                <Square className="h-4 w-4 mr-2" />
                Stop
              </Button>
            )}

            <Button onClick={toggleMute} variant="ghost" size="sm">
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
          </div>

          {/* Volume Slider */}
          <div className="flex items-center gap-3">
            <Volume2 className="h-4 w-4 text-muted-foreground" />
            <Slider
              value={volume}
              onValueChange={setVolume}
              max={1}
              step={0.1}
              className="w-32"
              disabled={isMuted}
            />
            <span className="text-xs text-muted-foreground w-12">
              {isMuted ? "Muted" : `${Math.round(volume[0] * 100)}%`}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Export play function for external use
export async function playTextToSpeech(text: string, language: string = "en"): Promise<HTMLAudioElement | null> {
  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language }),
    });

    if (!response.ok) throw new Error("TTS failed");

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    
    return audio;
  } catch (error) {
    console.error("TTS error:", error);
    return null;
  }
}
