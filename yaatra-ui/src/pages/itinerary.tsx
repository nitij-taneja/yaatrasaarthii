import { useState } from "react";
import {
  Calendar,
  MapPin,
  Clock,
  Plus,
  GripVertical,
  Trash2,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Download,
  Mountain,
  AlertTriangle,
  Sun,
  Loader2,
  Route
} from "lucide-react";
import { motion, Reorder } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PilgrimageSite } from "@shared/schema";

// Pre-built spiritual journeys
const spiritualJourneys = [
  {
    id: "char-dham",
    name: "Char Dham Yatra",
    nameHindi: "चार धाम यात्रा",
    duration: "10-12 days",
    description: "Complete pilgrimage to all four sacred dhams - Yamunotri, Gangotri, Kedarnath, and Badrinath",
    difficulty: "Challenging",
    bestSeason: "May-June, Sep-Oct",
    highlights: ["4 Sacred Dhams", "Spiritual Purification", "Himalayan Trek"],
    route: ["Haridwar", "Yamunotri", "Gangotri", "Kedarnath", "Badrinath"],
  },
  {
    id: "do-dham",
    name: "Do Dham Yatra",
    nameHindi: "दो धाम यात्रा",
    duration: "5-6 days",
    description: "Visit Kedarnath and Badrinath - the most popular pilgrimage combination",
    difficulty: "Moderate",
    bestSeason: "May-June, Sep-Oct",
    highlights: ["Kedarnath Trek", "Badrinath Darshan", "Scenic Drive"],
    route: ["Haridwar", "Guptkashi", "Kedarnath", "Badrinath"],
  },
  {
    id: "panch-kedar",
    name: "Panch Kedar Yatra",
    nameHindi: "पंच केदार यात्रा",
    duration: "14-16 days",
    description: "Trek to all five Kedar temples - Kedarnath, Tungnath, Rudranath, Madhyamaheshwar, Kalpeshwar",
    difficulty: "Very Challenging",
    bestSeason: "May-June, Sep-Oct",
    highlights: ["5 Sacred Kedars", "High Altitude Trek", "Spiritual Journey"],
    route: ["Rishikesh", "Kedarnath", "Tungnath", "Rudranath", "Madhyamaheshwar", "Kalpeshwar"],
  },
  {
    id: "valley-hemkund",
    name: "Valley of Flowers & Hemkund Sahib",
    nameHindi: "फूलों की घाटी",
    duration: "4-5 days",
    description: "Nature and spirituality - UNESCO heritage Valley of Flowers and sacred Hemkund Sahib",
    difficulty: "Moderate",
    bestSeason: "July-September",
    highlights: ["UNESCO Site", "Sikh Pilgrimage", "Alpine Flowers"],
    route: ["Rishikesh", "Joshimath", "Govindghat", "Ghangaria", "Valley of Flowers", "Hemkund Sahib"],
  },
  {
    id: "haridwar-rishikesh",
    name: "Haridwar-Rishikesh Spiritual Retreat",
    nameHindi: "हरिद्वार-ऋषिकेश यात्रा",
    duration: "3-4 days",
    description: "Gateway to Devbhoomi - Ganga Aarti, Yoga, and Meditation",
    difficulty: "Easy",
    bestSeason: "Year-round",
    highlights: ["Ganga Aarti", "Yoga Capital", "Ashram Stay"],
    route: ["Haridwar", "Rishikesh"],
  },
];

// Travel time constraints (for validation)
const travelRules = {
  maxDrivingHoursPerDay: 8,
  mountainSpeedKmh: 30,
  restDayAfterTrek: true,
  maxSitesPerDay: 2,
  trekDayIsFull: ["Kedarnath", "Tungnath", "Hemkund Sahib", "Valley of Flowers"],
};

interface DayPlan {
  id: string;
  day: number;
  sites: PilgrimageSite[];
  notes?: string;
  startLocation?: string;
  endLocation?: string;
  travelTime?: string;
  warnings?: string[];
  spiritualNote?: string;
}

export default function ItineraryPage() {
  const [days, setDays] = useState<DayPlan[]>([
    { id: "day-1", day: 1, sites: [], spiritualNote: "Begin your sacred journey with proper rest" },
  ]);
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set(["day-1"]));
  const [selectedJourney, setSelectedJourney] = useState<typeof spiritualJourneys[0] | null>(null);
  const [journeyDialogOpen, setJourneyDialogOpen] = useState(false);
  const [aiPlanDialogOpen, setAiPlanDialogOpen] = useState(false);
  const [tripDetails, setTripDetails] = useState({ startCity: "Haridwar", daysAvailable: "5", interests: "" });
  const { toast } = useToast();

  // Fetch sites from extended API (real Uttarakhand sites data)
  const { data: sites = [], isLoading: sitesLoading } = useQuery<PilgrimageSite[]>({
    queryKey: ['/api/sites/extended'],
  });

  // AI Itinerary generation mutation
  const aiPlanMutation = useMutation({
    mutationFn: async (details: typeof tripDetails) => {
      const res = await fetch('/api/itinerary/ai-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      });
      if (!res.ok) throw new Error('Failed to generate itinerary');
      return res.json();
    },
    onSuccess: (data) => {
      if (data.itinerary) {
        // Convert site name strings to full site objects
        const convertedItinerary = data.itinerary.map((day: any) => {
          const convertedSites = (day.sites || []).map((siteName: string | PilgrimageSite) => {
            if (typeof siteName === 'string') {
              // Find matching site from available sites
              const found = sites.find(s =>
                s.name.toLowerCase().includes(siteName.toLowerCase()) ||
                siteName.toLowerCase().includes(s.name.toLowerCase()) ||
                s.id.toLowerCase() === siteName.toLowerCase()
              );
              return found || {
                id: siteName.toLowerCase().replace(/\s+/g, '-'),
                name: siteName,
                location: 'Uttarakhand',
                category: 'Temple',
                description: '',
                latitude: 0,
                longitude: 0
              };
            }
            return siteName;
          });
          return { ...day, sites: convertedSites };
        });
        setDays(convertedItinerary);
        setExpandedDays(new Set(convertedItinerary.map((d: DayPlan) => d.id)));
      }
      setAiPlanDialogOpen(false);
      toast({
        title: "🙏 Itinerary Generated",
        description: data.message || "Your spiritual journey has been planned.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate itinerary. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Validate day plan for travel feasibility
  const validateDayPlan = (day: DayPlan): string[] => {
    const warnings: string[] = [];

    // Check if trek day has other activities
    day.sites.forEach(site => {
      if (travelRules.trekDayIsFull.some(trek => site.name.includes(trek))) {
        if (day.sites.length > 1) {
          warnings.push(`⚠️ ${site.name} requires a full day - remove other sites`);
        }
      }
    });

    // Check if too many sites in a day
    if (day.sites.length > travelRules.maxSitesPerDay) {
      warnings.push(`⚠️ Too many sites for one day - consider splitting across days`);
    }

    return warnings;
  };

  const addDay = () => {
    const newDay: DayPlan = {
      id: `day-${days.length + 1}`,
      day: days.length + 1,
      sites: [],
    };
    setDays([...days, newDay]);
    setExpandedDays(new Set([...expandedDays, newDay.id]));
  };

  const removeDay = (dayId: string) => {
    setDays(days.filter(d => d.id !== dayId).map((d, i) => ({ ...d, day: i + 1 })));
    expandedDays.delete(dayId);
    setExpandedDays(new Set(expandedDays));
  };

  const toggleDay = (dayId: string) => {
    const newExpanded = new Set(expandedDays);
    if (newExpanded.has(dayId)) {
      newExpanded.delete(dayId);
    } else {
      newExpanded.add(dayId);
    }
    setExpandedDays(newExpanded);
  };

  const addSiteToDay = (dayId: string, site: PilgrimageSite) => {
    setDays(days.map(d => {
      if (d.id === dayId) {
        const updatedDay = { ...d, sites: [...d.sites, site] };
        updatedDay.warnings = validateDayPlan(updatedDay);
        return updatedDay;
      }
      return d;
    }));
  };

  const removeSiteFromDay = (dayId: string, siteId: string) => {
    setDays(days.map(d => {
      if (d.id === dayId) {
        const updatedDay = { ...d, sites: d.sites.filter(s => s.id !== siteId) };
        updatedDay.warnings = validateDayPlan(updatedDay);
        return updatedDay;
      }
      return d;
    }));
  };

  const loadJourneyTemplate = (journey: typeof spiritualJourneys[0]) => {
    // Create days based on journey
    const newDays: DayPlan[] = journey.route.map((location, idx) => ({
      id: `day-${idx + 1}`,
      day: idx + 1,
      sites: [],
      startLocation: idx > 0 ? journey.route[idx - 1] : "Start",
      endLocation: location,
      spiritualNote: idx === 0 ? "Begin with prayers and preparation" :
                     idx === journey.route.length - 1 ? "Complete your spiritual journey with gratitude" : undefined,
    }));
    setDays(newDays);
    setExpandedDays(new Set(newDays.map(d => d.id)));
    setJourneyDialogOpen(false);
    toast({
      title: `🙏 ${journey.name} Loaded`,
      description: `${journey.duration} journey template ready. Add sites to each day.`,
    });
  };

  const totalSites = days.reduce((sum, d) => sum + d.sites.length, 0);

  return (
    <div className="flex h-full flex-col lg:flex-row gap-6 p-6 bg-gradient-to-br from-orange-50/30 via-white to-purple-50/30">
      {/* Sidebar */}
      <div className="lg:w-80 shrink-0 space-y-4">
        {/* AI Plan Button */}
        <Button
          onClick={() => setAiPlanDialogOpen(true)}
          className="w-full bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-700 hover:to-orange-600 text-white font-bold shadow-lg"
        >
          <Sparkles className="h-4 w-4 mr-2" />
          AI Trip Planner
        </Button>

        {/* Pre-built Spiritual Journeys */}
        <Card className="border-2 border-orange-100 shadow-lg">
          <CardHeader className="pb-3 bg-gradient-to-br from-orange-50 to-purple-50">
            <CardTitle className="text-lg flex items-center gap-2">
              <Route className="h-5 w-5 text-orange-500" />
              Spiritual Journeys
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {spiritualJourneys.map((journey) => (
                  <Card
                    key={journey.id}
                    className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-2 border-orange-100"
                    onClick={() => { setSelectedJourney(journey); setJourneyDialogOpen(true); }}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-sm text-gray-900">{journey.name}</h4>
                          <p className="text-xs text-orange-600">{journey.nameHindi}</p>
                        </div>
                        <Badge className={`text-xs ${
                          journey.difficulty === "Easy" ? "bg-green-500" :
                          journey.difficulty === "Moderate" ? "bg-yellow-500" :
                          journey.difficulty === "Challenging" ? "bg-orange-500" : "bg-red-500"
                        } text-white`}>
                          {journey.difficulty}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-600">
                        <Calendar className="h-3 w-3 text-orange-500" />
                        <span>{journey.duration}</span>
                        <Sun className="h-3 w-3 text-yellow-500 ml-2" />
                        <span className="truncate">{journey.bestSeason}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {journey.highlights.slice(0, 2).map((h, i) => (
                          <Badge key={i} variant="outline" className="text-[10px] px-1.5 py-0">
                            {h}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Available Sites */}
        <Card className="border-2 border-orange-100 shadow-lg">
          <CardHeader className="pb-3 bg-gradient-to-br from-purple-50 to-orange-50">
            <CardTitle className="text-lg flex items-center gap-2">
              <Mountain className="h-5 w-5 text-purple-500" />
              Available Sites
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ScrollArea className="h-64">
              {sitesLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {sites.map((site) => (
                    <div
                      key={site.id}
                      className="flex items-center justify-between p-3 rounded-lg border-2 border-orange-100 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                      data-testid={`draggable-site-${site.id}`}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <GripVertical className="h-4 w-4 text-gray-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{site.name}</p>
                          <p className="text-xs text-gray-500 truncate">{site.location}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 hover:bg-orange-100"
                        onClick={() => {
                          const lastDay = days[days.length - 1];
                          if (lastDay) addSiteToDay(lastDay.id, site);
                        }}
                        data-testid={`button-add-site-${site.id}`}
                      >
                        <Plus className="h-4 w-4 text-orange-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Main Itinerary */}
      <div className="flex-1 min-h-0">
        <Card className="h-full flex flex-col border-2 border-orange-200 shadow-2xl">
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 pb-4 border-b-2 border-orange-100 bg-gradient-to-r from-orange-50 to-purple-50">
            <div>
              <CardTitle className="text-2xl font-bold text-orange-900">Your Yatra Plan</CardTitle>
              <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                <span className="px-2 py-1 rounded-full bg-orange-500 text-white text-xs font-bold">
                  {days.length} days
                </span>
                <span className="px-2 py-1 rounded-full bg-purple-500 text-white text-xs font-bold">
                  {totalSites} sites
                </span>
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-2 border-orange-300 hover:bg-orange-50"
                data-testid="button-download-itinerary"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button
                onClick={addDay}
                size="sm"
                className="bg-gradient-to-r from-orange-500 to-orange-400 hover:from-orange-600 hover:to-orange-500 text-white font-bold shadow-lg"
                data-testid="button-add-day"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Day
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-auto pt-6">
            <Reorder.Group axis="y" values={days} onReorder={setDays} className="space-y-4">
              {days.map((day) => (
                <Reorder.Item key={day.id} value={day}>
                  <Collapsible
                    open={expandedDays.has(day.id)}
                    onOpenChange={() => toggleDay(day.id)}
                  >
                    <Card className="border-l-4 border-l-orange-500 shadow-lg hover:shadow-xl transition-shadow duration-300">
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-orange-50/50 py-4 transition-colors duration-200">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <GripVertical className="h-5 w-5 text-gray-400 cursor-grab active:cursor-grabbing" />
                              {expandedDays.has(day.id) ? (
                                <ChevronDown className="h-5 w-5 text-orange-500" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-orange-500" />
                              )}
                              <div>
                                <h3 className="text-lg font-bold text-orange-900">Day {day.day}</h3>
                                <p className="text-xs text-gray-600 flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {day.sites.length} sites planned
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 hover:bg-red-100 hover:text-red-600"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeDay(day.id);
                              }}
                              disabled={days.length === 1}
                              data-testid={`button-remove-day-${day.day}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <CardContent className="pt-0 pb-4">
                          {day.sites.length === 0 ? (
                            <div className="border-2 border-dashed border-orange-200 rounded-xl p-8 text-center bg-orange-50/30">
                              <MapPin className="h-10 w-10 mx-auto mb-3 text-orange-400" />
                              <p className="text-sm text-gray-600 font-medium">
                                Add sites from the panel or drag and drop here
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {/* Warnings */}
                              {day.warnings && day.warnings.length > 0 && (
                                <div className="p-3 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
                                  {day.warnings.map((w, i) => (
                                    <p key={i} className="text-xs text-yellow-800 flex items-center gap-2">
                                      <AlertTriangle className="h-3 w-3" />
                                      {w}
                                    </p>
                                  ))}
                                </div>
                              )}
                              {/* Spiritual Note */}
                              {day.spiritualNote && (
                                <p className="text-xs text-purple-600 italic px-2">🙏 {day.spiritualNote}</p>
                              )}
                              {day.sites.map((site, index) => (
                                <motion.div
                                  key={`${site.id}-${index}`}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-orange-50 to-purple-50 border-2 border-orange-100 hover:shadow-md transition-shadow duration-200"
                                >
                                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-400 text-white text-sm font-bold shadow-lg">
                                    {index + 1}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-bold text-gray-900">{site.name}</p>
                                    <div className="flex items-center gap-3 text-xs text-gray-600 mt-1">
                                      <span className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3 text-orange-500" />
                                        {site.location}
                                      </span>
                                      {site.timings && (
                                        <span className="flex items-center gap-1">
                                          <Clock className="h-3 w-3 text-purple-500" />
                                          {site.timings}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 hover:bg-red-100 hover:text-red-600 shrink-0"
                                    onClick={() => removeSiteFromDay(day.id, site.id)}
                                    data-testid={`button-remove-site-${site.id}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </CardContent>
        </Card>
      </div>

      {/* Journey Details Dialog */}
      <Dialog open={journeyDialogOpen} onOpenChange={setJourneyDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mountain className="h-5 w-5 text-orange-500" />
              {selectedJourney?.name}
            </DialogTitle>
            <DialogDescription className="text-orange-600">
              {selectedJourney?.nameHindi}
            </DialogDescription>
          </DialogHeader>
          {selectedJourney && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">{selectedJourney.description}</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-orange-500" />
                  <span>{selectedJourney.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-yellow-500" />
                  <span>{selectedJourney.bestSeason}</span>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-700 mb-2">Route:</p>
                <div className="flex flex-wrap gap-1">
                  {selectedJourney.route.map((loc, i) => (
                    <span key={i} className="flex items-center">
                      <Badge variant="outline" className="text-xs">{loc}</Badge>
                      {i < selectedJourney.route.length - 1 && (
                        <ChevronRight className="h-3 w-3 text-gray-400" />
                      )}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedJourney.highlights.map((h, i) => (
                  <Badge key={i} className="bg-orange-100 text-orange-700">{h}</Badge>
                ))}
              </div>
              <Button
                className="w-full bg-gradient-to-r from-orange-500 to-purple-500"
                onClick={() => loadJourneyTemplate(selectedJourney)}
              >
                <Route className="h-4 w-4 mr-2" />
                Load This Journey
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* AI Plan Dialog */}
      <Dialog open={aiPlanDialogOpen} onOpenChange={setAiPlanDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              AI Trip Planner
            </DialogTitle>
            <DialogDescription>
              Let AI create a realistic, spiritually meaningful itinerary for you
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Starting City</label>
              <Select
                value={tripDetails.startCity}
                onValueChange={(v) => setTripDetails({ ...tripDetails, startCity: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Haridwar">Haridwar</SelectItem>
                  <SelectItem value="Rishikesh">Rishikesh</SelectItem>
                  <SelectItem value="Dehradun">Dehradun</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Days Available</label>
              <Input
                type="number"
                min="2"
                max="15"
                value={tripDetails.daysAvailable}
                onChange={(e) => setTripDetails({ ...tripDetails, daysAvailable: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Interests / Special Requests</label>
              <Textarea
                placeholder="E.g., Want to visit Kedarnath, prefer less crowded places, interested in yoga..."
                value={tripDetails.interests}
                onChange={(e) => setTripDetails({ ...tripDetails, interests: e.target.value })}
                rows={3}
              />
            </div>
            <Button
              className="w-full bg-gradient-to-r from-purple-600 to-orange-500"
              onClick={() => aiPlanMutation.mutate(tripDetails)}
              disabled={aiPlanMutation.isPending}
            >
              {aiPlanMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Planning...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Itinerary
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
