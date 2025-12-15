// Use browser's built-in Speech Recognition API (more reliable than server STT)
export async function recordAndTranscribe(): Promise<string> {
  return new Promise((resolve, reject) => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      reject(new Error("Speech recognition not supported in this browser"));
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      let resolved = false;

      recognition.onresult = (event: any) => {
        if (!resolved) {
          resolved = true;
          const transcript = event.results[0]?.[0]?.transcript || "";
          resolve(transcript);
        }
      };

      recognition.onerror = (event: any) => {
        if (!resolved) {
          resolved = true;
          console.warn("Speech recognition error:", event.error);
          // Return empty string on error instead of rejecting
          resolve("");
        }
      };

      recognition.onend = () => {
        if (!resolved) {
          resolved = true;
          resolve("");
        }
      };

      // Auto-stop after 5 seconds if nothing happens
      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          recognition.stop();
          resolve("");
        }
      }, 5000);

      recognition.start();
    } catch (error) {
      console.error("Failed to start speech recognition:", error);
      reject(error);
    }
  });
}

// Alternative: Server-based STT using microphone recording
export async function recordAndTranscribeServer(): Promise<string> {
  let stream: MediaStream | null = null;

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.start();

    await new Promise(res => setTimeout(res, 4000)); // 4 sec
    recorder.stop();

    await new Promise(res => (recorder.onstop = res));

    const blob = new Blob(chunks, { type: "audio/webm" });
    const buffer = await blob.arrayBuffer();

    const res = await fetch("/api/stt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        audioBase64: btoa(String.fromCharCode(...new Uint8Array(buffer))),
        mimeType: "audio/webm",
      }),
    });

    if (!res.ok) {
      throw new Error("STT request failed");
    }

    const data = await res.json();
    return data.text || "";
  } catch (error) {
    console.error("Server STT error:", error);
    return "";
  } finally {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
    }
  }
}
