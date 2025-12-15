import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, MapPin, Clock, Sparkles, ExternalLink, Loader2, ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

interface Festival {
  id: string;
  name: string;
  nameHindi: string | null;
  nameLocal: string | null;
  category: string;
  location: string;
  dateType: string;
  monthOccurs: string | null;
  duration: string | null;
  description: string;
  significance: string | null;
  rituals: string | null;
  attractions: string | null;
  imageUrl: string | null;
  youtubeVideoId: string | null;
  source: string | null;
  sourceUrl: string | null;
}

// Get YouTube embed URL - only works with direct video ID
const getYouTubeEmbedUrl = (videoId: string) => {
  return `https://www.youtube.com/embed/${videoId}?autoplay=0&mute=1`;
};

export default function FestivalsPage() {
  const { toast } = useToast();
  const [aiInfo, setAiInfo] = useState<any>(null);
  const [aiResponses, setAiResponses] = useState<Record<string, any>>({});
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  const { data: festivals = [], isLoading } = useQuery<Festival[]>({
    queryKey: ['/api/festivals'],
    queryFn: async () => {
      const res = await fetch('/api/festivals');
      if (!res.ok) {
        throw new Error('Failed to fetch festivals');
      }
      return res.json();
    },
  });

  const parseArray = (jsonString: string | null): string[] => {
    if (!jsonString) return [];
    try {
      return JSON.parse(jsonString);
    } catch {
      return [];
    }
  };

  const categoryColors: Record<string, string> = {
    religious: "bg-orange-100 text-orange-700",
    cultural: "bg-purple-100 text-purple-700",
    harvest: "bg-green-100 text-green-700",
    regional: "bg-blue-100 text-blue-700",
  };

  const fetchKnowMore = async (festival: Festival) => {
    const festivalId = festival.id;
    setLoadingStates(prev => ({ ...prev, [festivalId]: true }));

    try {
      const res = await fetch("/api/festivals/know-more", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          festivalName: festival.name,
          location: festival.location,
        }),
      });

      if (!res.ok) throw new Error('Failed to fetch');
      
      const data = await res.json();
      setAiResponses(prev => ({ ...prev, [festivalId]: data }));
    } catch (error) {
      console.error("Festival AI search error:", error);
      toast({
        title: "Error",
        description: "Failed to fetch festival details",
        variant: "destructive",
      });
    } finally {
      setLoadingStates(prev => ({ ...prev, [festivalId]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-sm">
            <Calendar className="h-5 w-5 text-purple-600" />
            <span className="text-sm font-medium text-purple-600">Celebrations of Devbhoomi</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-purple-600 bg-clip-text text-transparent">
            Uttarakhand Festivals
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Experience the vibrant cultural and spiritual celebrations of the Himalayas
          </p>
        </div>

        {/* Festivals Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="aspect-video w-full" />
                <CardContent className="p-6 space-y-2">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </CardContent>
              </Card>
            ))
          ) : festivals.length === 0 ? (
            <div className="col-span-full">
              <Card>
                <CardContent className="p-12 text-center">
                  <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-semibold mb-2">No Festivals Found</h3>
                  <p className="text-muted-foreground">
                    Festival data will be added soon.
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : (
            festivals.map((festival, index) => (
              <motion.div
                key={festival.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="h-full hover:shadow-xl transition-all duration-300 overflow-hidden">
                  {festival.imageUrl && (
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={festival.imageUrl}
                        alt={festival.name}
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-xl">{festival.name}</CardTitle>
                        {festival.nameHindi && (
                          <CardDescription className="text-base mt-1">
                            {festival.nameHindi}
                          </CardDescription>
                        )}
                        {festival.nameLocal && festival.nameLocal !== festival.nameHindi && (
                          <CardDescription className="text-sm italic">
                            {festival.nameLocal}
                          </CardDescription>
                        )}
                      </div>
                      <Badge className={categoryColors[festival.category] || "bg-gray-100"}>
                        {festival.category}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* YouTube Video Embed or Festival Image */}
                    <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                      {festival.youtubeVideoId ? (
                        <iframe
                          src={getYouTubeEmbedUrl(festival.youtubeVideoId)}
                          title={`${festival.name} celebrations`}
                          className="w-full h-full"
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : festival.imageUrl ? (
                        <img
                          src={festival.imageUrl}
                          alt={festival.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <span>No video available</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Button
                        onClick={() => fetchKnowMore(festival)}
                        disabled={loadingStates[festival.id]}
                        className="w-full"
                        variant="outline"
                      >
                        {loadingStates[festival.id] ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-2 h-4 w-4" />
                            Know More
                          </>
                        )}
                      </Button>

                      {aiResponses[festival.id] && (
                        <Collapsible>
                          <CollapsibleTrigger className="flex items-center gap-2 text-sm font-medium">
                            <ChevronDown className="h-4 w-4" />
                            AI Insights
                          </CollapsibleTrigger>
                          <CollapsibleContent className="mt-2 p-3 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground mb-2">
                              {aiResponses[festival.id].summary}
                            </p>
                            {aiResponses[festival.id].sources?.length > 0 && (
                              <div className="text-xs">
                                <span className="font-medium">Sources:</span>
                                {aiResponses[festival.id].sources.slice(0, 2).map((source: string, idx: number) => (
                                  <a key={idx} href={source} target="_blank" rel="noopener noreferrer" 
                                     className="ml-1 text-blue-600 hover:underline">
                                    [{idx + 1}]
                                  </a>
                                ))}
                              </div>
                            )}
                          </CollapsibleContent>
                        </Collapsible>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>

        {aiInfo && (
          <Card className="fixed bottom-4 right-4 w-[420px] shadow-xl z-50">
            <CardHeader>
              <CardTitle>{aiInfo.festival}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>{aiInfo.summary}</p>

              {aiInfo.sources?.length > 0 && (
                <div className="space-y-1">
                  <p className="font-semibold text-xs">Sources:</p>
                  {aiInfo.sources.map((s: string, i: number) => (
                    <a
                      key={i}
                      href={s}
                      target="_blank"
                      className="text-xs text-blue-600 underline block"
                    >
                      {s}
                    </a>
                  ))}
                </div>
              )}

              <Button size="sm" variant="ghost" onClick={() => setAiInfo(null)}>
                Close
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
