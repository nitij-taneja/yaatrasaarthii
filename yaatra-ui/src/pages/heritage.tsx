import { useState, useRef } from "react";
import {
  BookOpen,
  Volume2,
  VolumeX,
  Sparkles,
  Star,
  Search,
  Copy,
  Check,
  MessageCircle,
  Loader2,
  MapPin,
  Send,
  StopCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import type { Shloka } from "@shared/schema";

interface HeritageSite {
  id: string;
  name: string;
  mythology: Array<{
    title: string;
    story: string;
    source: string;
    reference_chapter: string;
    authenticity: string;
    category: string;
  }>;
  shlokas: Array<{
    sanskrit: string;
    transliteration: string;
    translation: string;
    source: string;
    chapter: string;
    category: string;
    deity: string;
    occasion: string;
    meaning: string;
    context: string;
  }>;
  deities: Array<{
    name: string;
    form: string;
    significance: string;
    offerings: string[];
    mantra: string;
    importance: string;
  }>;
  festivals: Array<{
    name: string;
    dates: string;
    significance: string;
    rituals: string[];
    crowds: string;
  }>;
  localBeliefs: string[];
  culturalEtiquette: {
    dressCode: string;
    photography: string;
    donations: string;
    food: string;
    behavior: string;
    specialNotes: string;
  };
}

export default function HeritagePage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentSpeakingId, setCurrentSpeakingId] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const { toast } = useToast();

  // Toggle speaker on/off
  const toggleSpeaker = () => {
    const newState = !isSpeakerOn;
    setIsSpeakerOn(newState);
    if (!newState) {
      stopSpeaking();
    }
    toast({
      title: newState ? "🔊 Speaker On" : "🔇 Speaker Off",
      description: newState ? "Audio narration enabled" : "Audio narration disabled",
    });
  };

  // Stop any ongoing speech
  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setCurrentSpeakingId(null);
  };

  // Fetch heritage sites from authentic mythology data
  const { data: heritageSites = [], isLoading: sitesLoading } = useQuery<HeritageSite[]>({
    queryKey: ['/api/heritage/sites'],
    queryFn: async () => {
      const res = await fetch('/api/heritage/sites');
      if (!res.ok) throw new Error('Failed to fetch heritage sites');
      return res.json();
    },
  });

  const { data: shlokas = [], isLoading } = useQuery<Shloka[]>({
    queryKey: ['/api/shlokas'],
    queryFn: async () => {
      const res = await fetch('/api/shlokas');
      if (!res.ok) return [];
      return res.json();
    },
  });

  // AI Chat mutation for Bhagavad Gita questions
  const askAIMutation = useMutation({
    mutationFn: async (question: string) => {
      const res = await fetch('/api/heritage/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error('Failed to get AI response');
      return res.json();
    },
    onSuccess: (data) => {
      setAiAnswer(data.answer);
    },
    onError: () => {
      toast({
        title: "AI Error",
        description: "Failed to get spiritual guidance. Please try again.",
        variant: "destructive",
      });
    },
  });

  const categories = ["all", ...new Set(shlokas.map(s => s.category).filter(Boolean))];

  const filteredShlokas = shlokas.filter(s => {
    const matchesSearch =
      s.textSanskrit.toLowerCase().includes(search.toLowerCase()) ||
      s.translation.toLowerCase().includes(search.toLowerCase()) ||
      (s.transliteration && s.transliteration.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || s.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const currentSite = selectedSite ? heritageSites.find(s => s.id === selectedSite) : null;

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast({
        title: "Copied to clipboard",
        description: "Shloka text has been copied.",
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  // Enhanced speak function with tracking
  const speakText = (text: string, id: string, lang: string = 'hi-IN') => {
    if (!isSpeakerOn) {
      toast({
        title: "🔇 Speaker is off",
        description: "Turn on speaker to hear audio",
      });
      return;
    }

    if (!('speechSynthesis' in window)) {
      toast({
        title: "Speech not supported",
        description: "Your browser doesn't support text-to-speech.",
        variant: "destructive",
      });
      return;
    }

    // Stop any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.8;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentSpeakingId(id);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentSpeakingId(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setCurrentSpeakingId(null);
    };

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);
  };

  // Speak shloka in Sanskrit/Hindi
  const speakShloka = (text: string, id: string) => {
    speakText(text, id, 'hi-IN');
  };

  // Speak Hindi meaning
  const speakHindiMeaning = (text: string, id: string) => {
    speakText(text, `${id}-hindi`, 'hi-IN');
  };

  // Speak English translation
  const speakEnglish = (text: string, id: string) => {
    speakText(text, `${id}-en`, 'en-IN');
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Cultural Heritage</h1>
          <p className="text-muted-foreground">
            Sacred shlokas, mantras, and spiritual wisdom
          </p>
        </div>
        {/* Speaker Toggle */}
        <div className="flex items-center gap-2">
          {isSpeaking && (
            <Button
              variant="outline"
              size="sm"
              onClick={stopSpeaking}
              className="h-9 px-3 border-red-300 bg-red-50"
              title="Stop speaking"
            >
              <StopCircle className="h-4 w-4 text-red-600 mr-1" />
              Stop
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={toggleSpeaker}
            className={`h-9 px-3 ${isSpeakerOn ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-gray-50'}`}
            title={isSpeakerOn ? "Turn off audio" : "Turn on audio"}
          >
            {isSpeakerOn ? (
              <Volume2 className="h-4 w-4 text-green-600" />
            ) : (
              <VolumeX className="h-4 w-4 text-gray-500" />
            )}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="shlokas" className="w-full">
        <TabsList className="flex-wrap">
          <TabsTrigger value="shlokas" data-testid="tab-shlokas">
            <BookOpen className="h-4 w-4 mr-2" />
            Shlokas
          </TabsTrigger>
          <TabsTrigger value="stories" data-testid="tab-stories">
            <Sparkles className="h-4 w-4 mr-2" />
            Mythology
          </TabsTrigger>
          <TabsTrigger value="traditions" data-testid="tab-traditions">
            <Star className="h-4 w-4 mr-2" />
            Traditions
          </TabsTrigger>
          <TabsTrigger value="ai-guide" data-testid="tab-ai-guide">
            <MessageCircle className="h-4 w-4 mr-2" />
            AI Spiritual Guide
          </TabsTrigger>
        </TabsList>

        <TabsContent value="shlokas" className="mt-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search shlokas..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                data-testid="input-search-shlokas"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                  className="capitalize"
                  data-testid={`button-category-${cat}`}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-24 w-full mb-4" />
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
              ))
            ) : filteredShlokas.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No shlokas found matching your search.</p>
                </CardContent>
              </Card>
            ) : (
              filteredShlokas.map((shloka, index) => (
                <motion.div
                  key={shloka.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="overflow-hidden" data-testid={`card-shloka-${shloka.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <CardTitle className="text-base flex items-center gap-2">
                            {shloka.source}
                            {shloka.chapter && shloka.verse && (
                              <span className="text-sm font-normal text-muted-foreground">
                                Chapter {shloka.chapter}, Verse {shloka.verse}
                              </span>
                            )}
                          </CardTitle>
                          {shloka.category && (
                            <Badge variant="secondary" size="sm" className="mt-1">
                              {shloka.category}
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => speakShloka(shloka.textSanskrit, shloka.id)}
                            disabled={currentSpeakingId === shloka.id}
                            data-testid={`button-speak-${shloka.id}`}
                          >
                            {currentSpeakingId === shloka.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyToClipboard(shloka.textSanskrit, shloka.id)}
                            data-testid={`button-copy-${shloka.id}`}
                          >
                            {copiedId === shloka.id ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-4 rounded-lg bg-accent/50 border border-accent-border">
                        <p className="text-lg font-medium leading-relaxed text-center" style={{ fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                          {shloka.textSanskrit}
                        </p>
                      </div>

                      <Accordion type="single" collapsible className="w-full">
                        {shloka.transliteration && (
                          <AccordionItem value="transliteration">
                            <AccordionTrigger className="text-sm">
                              Transliteration
                            </AccordionTrigger>
                            <AccordionContent>
                              <p className="text-muted-foreground italic">
                                {shloka.transliteration}
                              </p>
                            </AccordionContent>
                          </AccordionItem>
                        )}
                        
                        <AccordionItem value="translation">
                          <AccordionTrigger className="text-sm">
                            Translation
                          </AccordionTrigger>
                          <AccordionContent>
                            <p className="text-muted-foreground">
                              {shloka.translation}
                            </p>
                          </AccordionContent>
                        </AccordionItem>

                        {shloka.meaning && (
                          <AccordionItem value="meaning">
                            <AccordionTrigger className="text-sm">
                              Deeper Meaning
                            </AccordionTrigger>
                            <AccordionContent>
                              <p className="text-muted-foreground">
                                {shloka.meaning}
                              </p>
                            </AccordionContent>
                          </AccordionItem>
                        )}

                        {shloka.context && (
                          <AccordionItem value="context">
                            <AccordionTrigger className="text-sm">
                              Context
                            </AccordionTrigger>
                            <AccordionContent>
                              <p className="text-muted-foreground">
                                {shloka.context}
                              </p>
                            </AccordionContent>
                          </AccordionItem>
                        )}
                      </Accordion>

                      {shloka.deity && (
                        <div className="flex items-center gap-2 pt-2 border-t">
                          <Star className="h-4 w-4 text-primary" />
                          <span className="text-sm">Associated deity: <strong>{shloka.deity}</strong></span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="stories" className="mt-4">
          {/* Site selector */}
          <div className="flex flex-wrap gap-2 mb-6">
            {sitesLoading ? (
              <Skeleton className="h-10 w-32" />
            ) : (
              heritageSites.map((site) => (
                <Button
                  key={site.id}
                  variant={selectedSite === site.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSite(selectedSite === site.id ? null : site.id)}
                  className="capitalize"
                >
                  <MapPin className="h-4 w-4 mr-1" />
                  {site.name}
                </Button>
              ))
            )}
          </div>

          {/* Display mythology stories from selected site or all sites */}
          <div className="grid gap-4 md:grid-cols-2">
            {sitesLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-24 w-full" />
                  </CardContent>
                </Card>
              ))
            ) : (
              (currentSite ? [currentSite] : heritageSites).flatMap((site) =>
                site.mythology.map((story, index) => (
                  <Card key={`${site.id}-${index}`} className="hover-elevate" data-testid={`card-story-${site.id}-${index}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Sparkles className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg">{story.title}</h3>
                            <Badge variant="secondary" size="sm">{site.name}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-3">{story.story}</p>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline" size="sm">{story.source}</Badge>
                            <Badge variant="outline" size="sm">{story.category}</Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )
            )}
          </div>
        </TabsContent>

        <TabsContent value="traditions" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Aarti Rituals", description: "The sacred practice of offering light to deities" },
              { title: "Parikrama", description: "Circumambulating sacred sites as an act of devotion" },
              { title: "Prasad Distribution", description: "Sharing blessed food offerings with devotees" },
              { title: "Abhishek", description: "The ritual bathing of deities with sacred substances" },
              { title: "Sandhya Vandana", description: "Daily prayers performed at dawn, noon, and dusk" },
              { title: "Teerth Yatra", description: "The spiritual significance of pilgrimage in Hindu tradition" },
            ].map((tradition, index) => (
              <Card key={index} className="hover-elevate cursor-pointer" data-testid={`card-tradition-${index}`}>
                <CardContent className="p-6">
                  <Star className="h-8 w-8 text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-2">{tradition.title}</h3>
                  <p className="text-sm text-muted-foreground">{tradition.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="ai-guide" className="mt-4">
          <Card className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-orange-600" />
                Ask the Spiritual Guide
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Ask questions about the Bhagavad Gita, Hindu philosophy, or spiritual guidance.
                Our AI is trained on authentic scriptures.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask about karma, dharma, meditation, or any spiritual topic..."
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && aiQuestion.trim()) {
                      askAIMutation.mutate(aiQuestion);
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  onClick={() => aiQuestion.trim() && askAIMutation.mutate(aiQuestion)}
                  disabled={askAIMutation.isPending || !aiQuestion.trim()}
                >
                  {askAIMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* Suggested questions */}
              <div className="flex flex-wrap gap-2">
                {[
                  "What is the meaning of karma?",
                  "How to find inner peace?",
                  "What does the Gita say about duty?",
                  "Explain the concept of dharma",
                ].map((q) => (
                  <Button
                    key={q}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAiQuestion(q);
                      askAIMutation.mutate(q);
                    }}
                    disabled={askAIMutation.isPending}
                  >
                    {q}
                  </Button>
                ))}
              </div>

              {/* AI Response */}
              {aiAnswer && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-lg bg-white dark:bg-gray-900 border"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center shrink-0">
                      <Sparkles className="h-4 w-4 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-orange-600 mb-2">Spiritual Guidance</p>
                      <p className="text-sm whitespace-pre-wrap">{aiAnswer}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
