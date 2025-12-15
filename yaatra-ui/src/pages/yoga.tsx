import { useState } from "react";
import { 
  Activity, 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  Heart, 
  Wind,
  Sun,
  Moon,
  Flame,
  Droplets,
  Mountain
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import type { YogaPose } from "@shared/schema";
import { YogaTrainer } from "@/components/yoga-trainer";
import { RealtimeYogaTrainer } from "@/components/realtime-yoga-trainer";

const chakraIcons: Record<string, React.ReactNode> = {
  root: <Mountain className="h-4 w-4" />,
  sacral: <Droplets className="h-4 w-4" />,
  solar: <Sun className="h-4 w-4" />,
  heart: <Heart className="h-4 w-4" />,
  throat: <Wind className="h-4 w-4" />,
  third_eye: <Moon className="h-4 w-4" />,
  crown: <Flame className="h-4 w-4" />,
};

const difficultyColors: Record<string, string> = {
  beginner: "bg-green-500",
  intermediate: "bg-yellow-500",
  advanced: "bg-orange-500",
  expert: "bg-red-500",
};

export default function YogaPage() {
  const [selectedPose, setSelectedPose] = useState<YogaPose | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timer, setTimer] = useState(0);
  const [category, setCategory] = useState("all");

  const { data: poses = [], isLoading } = useQuery<YogaPose[]>({
    queryKey: ['/api/yoga-poses'],
  });

  const categories = ["all", ...Array.from(new Set(poses.map(p => p.category)))];
  
  const filteredPoses = category === "all" 
    ? poses 
    : poses.filter(p => p.category === category);

  const startTimer = (duration: string) => {
    const minutes = parseInt(duration) || 5;
    setTimer(minutes * 60);
    setIsPlaying(true);
  };

  const resetTimer = () => {
    setTimer(0);
    setIsPlaying(false);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Yoga & Meditation</h1>
          <p className="text-muted-foreground">
            Traditional practices for spiritual wellness on your pilgrimage
          </p>
        </div>
      </div>

      <Tabs defaultValue="poses" className="w-full">
        <TabsList>
          <TabsTrigger value="poses" data-testid="tab-poses">
            <Activity className="h-4 w-4 mr-2" />
            Asanas
          </TabsTrigger>
          <TabsTrigger value="realtime" data-testid="tab-realtime">
            <Activity className="h-4 w-4 mr-2" />
            Live Trainer
          </TabsTrigger>
          <TabsTrigger value="meditation" data-testid="tab-meditation">
            <Moon className="h-4 w-4 mr-2" />
            Meditation
          </TabsTrigger>
          <TabsTrigger value="pranayama" data-testid="tab-pranayama">
            <Wind className="h-4 w-4 mr-2" />
            Pranayama
          </TabsTrigger>
        </TabsList>

        <TabsContent value="realtime" className="mt-4">
          <RealtimeYogaTrainer />
        </TabsContent>

        <TabsContent value="poses" className="mt-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="lg:w-96 shrink-0 space-y-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <Button
                    key={cat}
                    variant={category === cat ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCategory(cat)}
                    className="capitalize"
                    data-testid={`button-category-${cat}`}
                  >
                    {cat}
                  </Button>
                ))}
              </div>

              <div className="grid gap-3">
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-20 w-full" />
                      </CardContent>
                    </Card>
                  ))
                ) : filteredPoses.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Activity className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No poses found in this category.</p>
                    </CardContent>
                  </Card>
                ) : (
                  filteredPoses.map((pose, index) => (
                    <motion.div
                      key={pose.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card
                        className={`cursor-pointer hover-elevate ${
                          selectedPose?.id === pose.id ? "ring-2 ring-primary" : ""
                        }`}
                        onClick={() => setSelectedPose(pose)}
                        data-testid={`card-pose-${pose.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            {pose.imageUrl ? (
                              <div className="h-16 w-16 rounded-lg overflow-hidden bg-muted shrink-0">
                                <img
                                  src={pose.imageUrl}
                                  alt={pose.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="h-16 w-16 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                <Activity className="h-8 w-8 text-muted-foreground" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate">{pose.name}</h3>
                              {pose.namesSanskrit && (
                                <p className="text-sm text-muted-foreground">{pose.namesSanskrit}</p>
                              )}
                              <div className="flex items-center gap-2 mt-2">
                                <Badge
                                  variant="secondary"
                                  className={difficultyColors[pose.difficulty]}
                                >
                                  {pose.difficulty}
                                </Badge>
                                {pose.duration && (
                                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {pose.duration}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <AnimatePresence mode="wait">
                {selectedPose ? (
                  <motion.div
                    key={selectedPose.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <CardTitle className="text-2xl">{selectedPose.name}</CardTitle>
                            {selectedPose.namesSanskrit && (
                              <CardDescription className="text-lg">
                                {selectedPose.namesSanskrit}
                              </CardDescription>
                            )}
                          </div>
                          <Badge className={difficultyColors[selectedPose.difficulty]}>
                            {selectedPose.difficulty}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {selectedPose.imageUrl && (
                          <div className="relative h-64 rounded-lg overflow-hidden bg-muted">
                            <img
                              src={selectedPose.imageUrl}
                              alt={selectedPose.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}

                        <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
                          <div className="flex-1">
                            <p className="text-sm text-muted-foreground">Practice Timer</p>
                            <p className="text-2xl font-bold">
                              {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                            </p>
                            {timer > 0 && (
                              <Progress 
                                value={(timer / (parseInt(selectedPose.duration || "5") * 60)) * 100} 
                                className="mt-2"
                              />
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => startTimer(selectedPose.duration || "5")}
                              data-testid="button-start-timer"
                            >
                              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={resetTimer}
                              data-testid="button-reset-timer"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-2">Description</h4>
                          <p className="text-muted-foreground">{selectedPose.description}</p>
                        </div>

                        {selectedPose.benefits && (() => {
                          try {
                            const benefitsArray = typeof selectedPose.benefits === 'string'
                              ? JSON.parse(selectedPose.benefits)
                              : selectedPose.benefits;
                            return benefitsArray && benefitsArray.length > 0 && (
                              <div>
                                <h4 className="font-semibold mb-2">Benefits</h4>
                                <ul className="grid gap-2 sm:grid-cols-2">
                                  {benefitsArray.map((benefit: string, i: number) => (
                                    <li key={i} className="flex items-start gap-2 text-sm">
                                      <Heart className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                                      <span>{benefit}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            );
                          } catch {
                            return null;
                          }
                        })()}

                        {selectedPose.instructions && (() => {
                          try {
                            const instructionsArray = typeof selectedPose.instructions === 'string'
                              ? JSON.parse(selectedPose.instructions)
                              : selectedPose.instructions;
                            return instructionsArray && instructionsArray.length > 0 && (
                              <div>
                                <h4 className="font-semibold mb-2">Instructions</h4>
                                <ol className="space-y-2">
                                  {instructionsArray.map((step: string, i: number) => (
                                    <li key={i} className="flex gap-3 text-sm">
                                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium shrink-0">
                                        {i + 1}
                                      </span>
                                      <span className="text-muted-foreground pt-0.5">{step}</span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            );
                          } catch {
                            return null;
                          }
                        })()}

                        {selectedPose.breathingPattern && (
                          <div className="p-4 rounded-lg border bg-accent/50">
                            <div className="flex items-center gap-2 mb-2">
                              <Wind className="h-5 w-5 text-primary" />
                              <h4 className="font-semibold">Breathing Pattern</h4>
                            </div>
                            <p className="text-muted-foreground">{selectedPose.breathingPattern}</p>
                          </div>
                        )}

                        {selectedPose.chakraAssociation && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">Chakra:</span>
                            <Badge variant="outline">
                              {chakraIcons[selectedPose.chakraAssociation.toLowerCase()] || <Flame className="h-4 w-4" />}
                              <span className="ml-1 capitalize">{selectedPose.chakraAssociation}</span>
                            </Badge>
                          </div>
                        )}

                        {selectedPose.contraindications && (() => {
                          try {
                            const contraindicationsArray = typeof selectedPose.contraindications === 'string'
                              ? JSON.parse(selectedPose.contraindications)
                              : selectedPose.contraindications;
                            return contraindicationsArray && contraindicationsArray.length > 0 && (
                              <div className="p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                                <h4 className="font-semibold text-destructive mb-2">Cautions</h4>
                                <ul className="space-y-1">
                                  {contraindicationsArray.map((c: string, i: number) => (
                                    <li key={i} className="text-sm text-muted-foreground">{c}</li>
                                  ))}
                                </ul>
                              </div>
                            );
                          } catch {
                            return null;
                          }
                        })()}

                        {selectedPose.spiritualSignificance && (
                          <div>
                            <h4 className="font-semibold mb-2">Spiritual Significance</h4>
                            <p className="text-muted-foreground italic">
                              {selectedPose.spiritualSignificance}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ) : (
                  <Card className="h-full min-h-[400px] flex items-center justify-center">
                    <CardContent className="text-center">
                      <Activity className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-xl font-semibold mb-2">Select an Asana</h3>
                      <p className="text-muted-foreground max-w-md">
                        Choose a yoga pose from the list to view detailed instructions,
                        benefits, and spiritual significance.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </AnimatePresence>

              {/* AI Posture Coach */}
              <YogaTrainer selectedPose={selectedPose} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="meditation" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Morning Meditation", duration: "15 min", description: "Start your day with clarity and intention" },
              { name: "Temple Preparation", duration: "10 min", description: "Center yourself before darshan" },
              { name: "Gratitude Practice", duration: "10 min", description: "Cultivate thankfulness on your journey" },
              { name: "Evening Reflection", duration: "20 min", description: "Process your spiritual experiences" },
              { name: "Walking Meditation", duration: "15 min", description: "Mindful movement during parikrama" },
              { name: "Sleep Meditation", duration: "25 min", description: "Peaceful rest after a day of yatra" },
            ].map((meditation, index) => (
              <Card key={index} className="hover-elevate cursor-pointer" data-testid={`card-meditation-${index}`}>
                <CardContent className="p-6">
                  <Moon className="h-8 w-8 text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-1">{meditation.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{meditation.description}</p>
                  <Badge variant="secondary">
                    <Clock className="h-3 w-3 mr-1" />
                    {meditation.duration}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pranayama" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Anulom Vilom", sanskrit: "Alternate Nostril", description: "Balance your energy channels" },
              { name: "Kapalbhati", sanskrit: "Skull Shining", description: "Energizing breath for vitality" },
              { name: "Bhramari", sanskrit: "Bee Breath", description: "Calming breath for peace of mind" },
              { name: "Ujjayi", sanskrit: "Ocean Breath", description: "Build internal heat and focus" },
              { name: "Sheetali", sanskrit: "Cooling Breath", description: "Cool the body and calm emotions" },
              { name: "Bhastrika", sanskrit: "Bellows Breath", description: "Increase energy and alertness" },
            ].map((pranayama, index) => (
              <Card key={index} className="hover-elevate cursor-pointer" data-testid={`card-pranayama-${index}`}>
                <CardContent className="p-6">
                  <Wind className="h-8 w-8 text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-1">{pranayama.name}</h3>
                  <p className="text-sm text-primary/80 mb-2">{pranayama.sanskrit}</p>
                  <p className="text-sm text-muted-foreground">{pranayama.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
