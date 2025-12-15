// Global mute state
let isMuted = false;

export function setMuted(muted: boolean) {
  isMuted = muted;
  if (muted && 'speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
}

export function getMuted(): boolean {
  return isMuted;
}

export function startListening(
  onResult: (text: string) => void,
  onEnd: () => void
) {
  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.warn("Speech recognition not supported in this browser");
    onEnd();
    return null;
  }

  try {
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (e: any) => {
      const text = e.results[0]?.[0]?.transcript || "";
      onResult(text);
    };

    recognition.onerror = (e: any) => {
      console.warn("Speech recognition error:", e.error);
      onEnd();
    };

    recognition.onend = onEnd;

    recognition.start();
    return recognition;
  } catch (error) {
    console.error("Failed to start speech recognition:", error);
    onEnd();
    return null;
  }
}

export async function speak(text: string, lang: string): Promise<void> {
  if (!text || text.trim().length === 0) return;
  if (isMuted) return;

  // Use browser's built-in speech synthesis directly (most reliable)
  return speakWithBrowser(text, lang);
}

// Browser-based TTS (reliable fallback)
function speakWithBrowser(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      console.warn("Browser speech synthesis not supported");
      resolve();
      return;
    }

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text.slice(0, 500));
    utterance.lang = lang === "hi" ? "hi-IN" : lang === "sa" ? "hi-IN" : "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onend = () => resolve();
    utterance.onerror = (e) => {
      console.warn("Browser TTS error:", e);
      resolve();
    };

    speechSynthesis.speak(utterance);
  });
}

// Stop any ongoing speech
export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
}
