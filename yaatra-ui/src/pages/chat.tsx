import { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Loader2, Upload, FileText, X, Sparkles, Mountain, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { RoleSelector } from "@/components/role-selector";
import { LanguageSelector } from "@/components/language-selector";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { speak, setMuted, getMuted, stopSpeaking } from "@/lib/speech";
import { recordAndTranscribe } from "@/lib/stt";
import type { AIRole, ChatMessage } from "@shared/schema";

const suggestedQueries = [
  "Plan my Char Dham Yatra",
  "Tell me about Kedarnath Temple",
  "Best time to visit Ayodhya",
  "Meditation practices for pilgrims",
  "Eco-friendly travel tips",
  "Local artisans near Varanasi",
];

export default function ChatPage() {
  const [message, setMessage] = useState("");
  const [role, setRole] = useState<AIRole>("travel_companion");
  const [language, setLanguage] = useState("en");
  const [isListening, setIsListening] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState<File[]>([]);
  const [currentSpeakingText, setCurrentSpeakingText] = useState<string | null>(null);
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Toggle speaker on/off
  const toggleSpeaker = () => {
    const newState = !isSpeakerOn;
    setIsSpeakerOn(newState);
    setMuted(!newState);
    if (!newState) {
      stopSpeaking();
    }
    toast({
      title: newState ? "🔊 Speaker On" : "🔇 Speaker Off",
      description: newState ? "AI will speak responses" : "AI responses will be silent",
    });
  };

  const { data: messages = [] } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/messages", sessionId],
    queryFn: async () => {
      const res = await fetch(`/api/chat/messages/${sessionId}`, {
        credentials: "include",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch chat messages");
      }

      return res.json();
    },
  });

  const chatMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", "/api/chat", {
        message: content,
        sessionId,
        language,
        aiRole: role,
      });
      const data = await response.json();
      return data as { userMessage: ChatMessage; assistantMessage: ChatMessage };
    },
    onSuccess: async (data) => {
      // Refresh messages in UI
      queryClient.invalidateQueries({ queryKey: ['/api/chat/messages', sessionId] });
      // Auto-speak assistant reply in parallel with text (only the LLM response content)
      if (language === "en" && data?.assistantMessage?.content) {
        setCurrentSpeakingText(data.assistantMessage.content);
        await speak(data.assistantMessage.content, language);
        setCurrentSpeakingText(null);
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!message.trim()) return;
    chatMutation.mutate(message);
    setMessage("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleVoiceInput = async () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      setIsListening(true);
      const text = await recordAndTranscribe();
      if (text && text.trim()) {
        setMessage(text);
        toast({ title: "🎙️ Got it!", description: text.slice(0, 50) + "..." });
      } else {
        toast({ title: "No speech detected", description: "Try speaking again", variant: "destructive" });
      }
    } catch (error) {
      console.error("Voice input error:", error);
      toast({ title: "Mic failed", description: "Check microphone permissions", variant: "destructive" });
    } finally {
      setIsListening(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex h-full flex-col gap-4 p-6 bg-gradient-to-br from-orange-50/30 via-white to-purple-50/30 pattern-mandala">
      <div className="flex-1 flex flex-col min-h-0">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-gradient-to-r from-orange-100 to-purple-100 border-2 border-orange-200 shadow-sm">
              <div className={`w-2.5 h-2.5 rounded-full ${chatMutation.isPending ? 'bg-orange-500 animate-pulse' : 'bg-green-500'} shadow-lg`}></div>
              <Mountain className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-semibold text-orange-900">
                {chatMutation.isPending ? 'Yaatra Saarthi is thinking...' : 'Ready to guide your journey'}
              </span>
            </div>
            <LanguageSelector value={language} onValueChange={setLanguage} />
            {/* Speaker Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleSpeaker}
              className={`h-9 px-3 ${isSpeakerOn ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-gray-50'}`}
              title={isSpeakerOn ? "Turn off AI voice" : "Turn on AI voice"}
            >
              {isSpeakerOn ? (
                <Volume2 className="h-4 w-4 text-green-600" />
              ) : (
                <VolumeX className="h-4 w-4 text-gray-500" />
              )}
            </Button>
          </div>
        </div>

        {/* Chat Card */}
        <Card className="flex-1 flex flex-col min-h-0 overflow-hidden border-2 border-orange-100 shadow-xl bg-white/80 backdrop-blur-sm">
          <ScrollArea className="flex-1 p-6" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-16">
                <div className="mb-6 relative">
                  <div className="text-8xl animate-pulse-soft">🏔️</div>
                  <div className="absolute -top-4 -right-4 text-4xl opacity-50">ॐ</div>
                </div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-purple-600 bg-clip-text text-transparent mb-3">
                  Namaste, Yatri!
                </h2>
                <p className="text-gray-600 mb-8 max-w-lg text-lg">
                  I'm your spiritual travel companion for Devbhoomi Uttarakhand.
                  Ask me about sacred sites, cultural traditions, or plan your perfect pilgrimage.
                </p>
                <div className="flex flex-wrap gap-3 justify-center max-w-2xl">
                  {suggestedQueries.map((query) => (
                    <Button
                      key={query}
                      variant="outline"
                      size="sm"
                      onClick={() => setMessage(query)}
                      className="border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300 text-orange-700 font-medium transition-all duration-300 hover:shadow-md"
                      data-testid={`button-suggestion-${query.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {query}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <AnimatePresence>
                  {messages.map((msg, index) => (
                    <motion.div
                      key={msg.id || index}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.3 }}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-5 py-4 shadow-md ${
                          msg.role === "user"
                            ? "bg-gradient-to-br from-orange-500 to-orange-400 text-white"
                            : "bg-white border-2 border-orange-100"
                        }`}
                        data-testid={`chat-message-${msg.role}-${index}`}
                      >
                        {msg.role === "assistant" && (
                          <div className="flex items-center gap-2 mb-3 text-sm font-medium text-orange-600">
                            <Mountain className="h-4 w-4" />
                            Yaatra Saarthi
                          </div>
                        )}
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        {msg.sentiment && (
                          <Badge variant="outline" className="mt-3 text-xs border-orange-200">
                            {msg.sentiment}
                          </Badge>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {chatMutation.isPending && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-gradient-to-br from-orange-100 to-purple-100 border-2 border-orange-200 rounded-2xl px-5 py-4 max-w-sm shadow-lg">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Loader2 className="h-5 w-5 animate-spin text-orange-600" />
                          <div className="absolute inset-0 rounded-full bg-orange-600/20 animate-ping"></div>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-orange-900">Consulting sacred wisdom…</span>
                          <span className="text-xs text-orange-700 mt-1">Drawing from ancient texts & verified knowledge</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Input Section */}
          <div className="border-t-2 border-orange-100 p-6 bg-gradient-to-r from-orange-50/50 to-purple-50/50">
            {uploadedDocuments.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {uploadedDocuments.map((doc, index) => (
                  <div key={index} className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-orange-200 shadow-sm">
                    <FileText className="h-4 w-4 text-orange-500" />
                    <span className="text-sm text-gray-700">{doc.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setUploadedDocuments(prev => prev.filter((_, i) => i !== index))}
                      className="h-6 w-6 p-0 hover:bg-red-100 hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about temples, yatras, traditions..."
                  className="min-h-[52px] max-h-32 resize-none border-2 border-orange-200 focus:border-orange-400 focus:ring-orange-400 bg-white"
                  data-testid="input-chat-message"
                />
                {isListening && (
                  <p className="text-xs text-orange-600 mt-2 flex items-center gap-1 font-medium">
                    🎙️ Listening… speak now
                  </p>
                )}
                {language !== "en" && (
                  <p className="text-xs text-gray-500 mt-2">
                    🔇 Voice available only in English
                  </p>
                )}
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = '.pdf,.txt,.doc,.docx';
                  input.multiple = true;
                  input.onchange = (e) => {
                    const files = (e.target as HTMLInputElement).files;
                    if (files) {
                      const newFiles = Array.from(files);
                      setUploadedDocuments(prev => [...prev, ...newFiles]);
                      toast({
                        title: "Documents Uploaded",
                        description: `${newFiles.length} document(s) added to context`,
                      });
                    }
                  };
                  input.click();
                }}
                title="Upload documents for RAG analysis"
                className="h-12 w-12 border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300"
              >
                <Upload className="h-5 w-5 text-orange-600" />
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={toggleVoiceInput}
                className={`h-12 w-12 border-2 ${isListening ? 'border-red-300 bg-red-50' : 'border-orange-200 hover:bg-orange-50 hover:border-orange-300'}`}
                data-testid="button-voice-input"
              >
                {isListening ?
                  <MicOff className="h-5 w-5 text-red-600" /> :
                  <Mic className="h-5 w-5 text-orange-600" />
                }
              </Button>

              <Button
                onClick={handleSend}
                disabled={!message.trim() || chatMutation.isPending}
                className="h-12 px-6 bg-gradient-to-r from-orange-500 to-orange-400 hover:from-orange-600 hover:to-orange-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                data-testid="button-send-message"
              >
                <Send className="h-5 w-5 mr-2" />
                Send
              </Button>
            </div>
          </div>
        </Card>

        <div className="lg:hidden mt-4">
          <p className="text-sm font-medium mb-2 text-orange-900">Select Guide Persona</p>
          <RoleSelector value={role} onValueChange={setRole} />
        </div>
      </div>
    </div>
  );
}
