import { useState } from "react";
import { MapPin, Clock, Users, ChevronRight, Search, Filter, Mountain, Sparkles, Loader2, Info, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Site-specific images from reliable sources
const siteImages: Record<string, string> = {
  "kedarnath": "https://picsum.photos/seed/kedarnath-temple/800/500",
  "badrinath": "https://picsum.photos/seed/badrinath-temple/800/500",
  "gangotri": "https://picsum.photos/seed/gangotri-temple/800/500",
  "yamunotri": "https://picsum.photos/seed/yamunotri-temple/800/500",
  "haridwar": "https://picsum.photos/seed/haridwar-ganga/800/500",
  "rishikesh": "https://picsum.photos/seed/rishikesh-yoga/800/500",
  "hemkund-sahib": "https://picsum.photos/seed/hemkund-lake/800/500",
  "valley-of-flowers": "https://picsum.photos/seed/valley-flowers/800/500",
  "tungnath": "https://picsum.photos/seed/tungnath-trek/800/500",
  "nainital": "https://picsum.photos/seed/nainital-lake/800/500",
  "jageshwar": "https://picsum.photos/seed/jageshwar-dham/800/500",
  "patal-bhuvaneshwar": "https://picsum.photos/seed/patal-cave/800/500",
  "chopta": "https://picsum.photos/seed/chopta-meadow/800/500",
};

// Fallback images for different categories
const fallbackImages: Record<string, string> = {
  "Temple": "https://picsum.photos/seed/hindu-temple/800/500",
  "Ashram": "https://picsum.photos/seed/yoga-ashram/800/500",
  "Nature": "https://picsum.photos/seed/himalaya-nature/800/500",
  "Hidden Gem": "https://picsum.photos/seed/hidden-gem/800/500",
  "default": "https://picsum.photos/seed/uttarakhand/800/500"
};

// Extended site type with additional fields
interface ExtendedSite {
  id: string;
  name: string;
  nameHindi?: string;
  location: string;
  state: string;
  category: string;
  description: string;
  significance?: string;
  deity?: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
  bestTimeToVisit?: string;
  nearestAirport?: string;
  nearestRailway?: string;
  altitude?: string;
  popularFestivals?: string[];
  rituals?: string[];
  timings?: string;
  entryFee?: string;
  tags?: string[];
  whyVisit?: string;
  crowdLevel?: string;
  youtubeUrl?: string;
  nearbyPlaces?: string[];
}

const categories = [
  { value: "all", label: "All Sites", icon: "🏔️" },
  { value: "Temple", label: "Temples", icon: "🙏" },
  { value: "Ashram", label: "Ashrams", icon: "🕉️" },
  { value: "Nature", label: "Nature", icon: "🌿" },
  { value: "Hidden Gem", label: "Hidden Gems", icon: "💎" },
];

export default function SitesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedSite, setSelectedSite] = useState<ExtendedSite | null>(null);
  const [knowMoreOpen, setKnowMoreOpen] = useState(false);
  const [knowMoreData, setKnowMoreData] = useState<any>(null);
  const [customSearchOpen, setCustomSearchOpen] = useState(false);
  const [customPlaceName, setCustomPlaceName] = useState("");
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Fetch extended sites data
  const { data: sites = [], isLoading } = useQuery<ExtendedSite[]>({
    queryKey: ['/api/sites/extended'],
    queryFn: async () => {
      const res = await fetch('/api/sites/extended');
      if (!res.ok) throw new Error('Failed to fetch sites');
      return res.json();
    }
  });

  // Handle image error - use fallback
  const handleImageError = (siteId: string) => {
    setImageErrors(prev => new Set(prev).add(siteId));
  };

  const getImageUrl = (site: ExtendedSite) => {
    // Priority: 1. Site-specific image 2. Site's own imageUrl 3. Category fallback 4. Default
    if (imageErrors.has(site.id) || !site.imageUrl || site.imageUrl === "") {
      return siteImages[site.id] || fallbackImages[site.category] || fallbackImages.default;
    }
    return site.imageUrl;
  };

  // Custom place search mutation
  const customSearchMutation = useMutation({
    mutationFn: async (placeName: string) => {
      const res = await fetch('/api/sites/know-more', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName: placeName,
          siteId: 'custom',
          location: 'Uttarakhand',
          isCustomSearch: true,
        }),
      });
      if (!res.ok) throw new Error('Failed to fetch details');
      return res.json();
    },
    onSuccess: (data) => {
      setKnowMoreData(data);
      setCustomSearchOpen(false);
      setKnowMoreOpen(true);
      setCustomPlaceName("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to find information about this place. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Know More mutation
  const knowMoreMutation = useMutation({
    mutationFn: async (site: ExtendedSite) => {
      const res = await fetch('/api/sites/know-more', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName: site.name,
          siteId: site.id,
          location: site.location,
        }),
      });
      if (!res.ok) throw new Error('Failed to fetch details');
      return res.json();
    },
    onSuccess: (data) => {
      setKnowMoreData(data);
      setKnowMoreOpen(true);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to fetch site details. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredSites = sites.filter(site => {
    const matchesSearch = site.name.toLowerCase().includes(search.toLowerCase()) ||
      site.location.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || site.category === category;
    return matchesSearch && matchesCategory;
  });

  const getCrowdColor = (level?: string) => {
    switch (level?.toLowerCase()) {
      case "low": return "bg-green-100 text-green-700";
      case "medium": return "bg-yellow-100 text-yellow-700";
      case "high": return "bg-orange-100 text-orange-700";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="flex h-full flex-col lg:flex-row gap-6 p-6 bg-gradient-to-br from-orange-50/30 via-white to-purple-50/30">
      {/* Sidebar */}
      <div className="lg:w-96 shrink-0">
        <div className="mb-6 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-orange-500" />
            <Input
              placeholder="Search temples, cities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-12 border-2 border-orange-200 focus:border-orange-400 bg-white shadow-sm"
              data-testid="input-search-sites"
            />
          </div>

          {/* Category Filter */}
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-12 border-2 border-orange-200 bg-white shadow-sm" data-testid="select-category">
              <Filter className="h-5 w-5 mr-2 text-orange-500" />
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  <span className="flex items-center gap-2">
                    <span>{cat.icon}</span>
                    {cat.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Explore Any Place Button */}
          <Button
            onClick={() => setCustomSearchOpen(true)}
            className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white font-bold shadow-lg"
          >
            <Globe className="h-5 w-5 mr-2" />
            Explore Any Place in Uttarakhand
          </Button>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500 to-orange-400 text-white shadow-lg">
              <p className="text-2xl font-bold">{sites.length}</p>
              <p className="text-xs opacity-90">Curated Sites</p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500 to-purple-400 text-white shadow-lg">
              <p className="text-2xl font-bold">{filteredSites.length}</p>
              <p className="text-xs opacity-90">Showing</p>
            </div>
          </div>
        </div>

        {/* Sites List */}
        <ScrollArea className="h-[calc(100vh-400px)]">
          <div className="space-y-3 pr-3">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="border-2 border-orange-100">
                  <CardContent className="p-4">
                    <Skeleton className="h-32 w-full rounded-lg mb-3" />
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))
            ) : filteredSites.length === 0 ? (
              <Card className="border-2 border-orange-100">
                <CardContent className="p-8 text-center">
                  <MapPin className="h-12 w-12 mx-auto mb-4 text-orange-400" />
                  <p className="text-gray-600">No sites found matching your search.</p>
                </CardContent>
              </Card>
            ) : (
              filteredSites.map((site, index) => (
                <motion.div
                  key={site.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    className={`cursor-pointer transition-all duration-300 border-2 hover:shadow-xl hover:-translate-y-1 ${
                      selectedSite?.id === site.id
                        ? "ring-4 ring-orange-300 border-orange-400 shadow-2xl"
                        : "border-orange-100 hover:border-orange-300"
                    }`}
                    onClick={() => setSelectedSite(site)}
                    data-testid={`card-site-${site.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="relative h-32 mb-3 rounded-lg overflow-hidden bg-gradient-to-br from-orange-100 to-purple-100">
                        <img
                          src={getImageUrl(site)}
                          alt={site.name}
                          className="h-full w-full object-cover"
                          onError={() => handleImageError(site.id)}
                        />
                        <Badge className="absolute top-2 right-2 bg-orange-500 shadow-lg capitalize">
                          {site.category.replace("_", " ")}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-gray-900">{site.name}</h3>
                      {site.nameHindi && (
                        <p className="text-sm text-orange-600 font-medium">{site.nameHindi}</p>
                      )}
                      <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4 text-orange-500" />
                        <span>{site.location}, {site.state}</span>
                      </div>
                      {site.crowdLevel && (
                        <div className={`flex items-center gap-2 mt-2 text-sm font-medium ${getCrowdColor(site.crowdLevel)}`}>
                          <Users className="h-4 w-4" />
                          <span className="capitalize">{site.crowdLevel.replace("_", " ")} crowd</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0">
        {selectedSite ? (
          <motion.div
            key={selectedSite.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="h-full overflow-auto border-2 border-orange-200 shadow-2xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="relative">
                <div className="relative h-72 -mx-6 -mt-6 mb-6 overflow-hidden rounded-t-lg bg-gradient-to-br from-orange-200 to-purple-200">
                  <img
                    src={getImageUrl(selectedSite)}
                    alt={selectedSite.name}
                    className="h-full w-full object-cover"
                    onError={() => handleImageError(selectedSite.id)}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <CardTitle className="text-3xl font-bold drop-shadow-lg">{selectedSite.name}</CardTitle>
                    {selectedSite.nameHindi && (
                      <p className="text-xl text-orange-200 mt-2">{selectedSite.nameHindi}</p>
                    )}
                  </div>
                  <div className="absolute top-4 right-4 text-5xl opacity-20">ॐ</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-orange-500 text-white capitalize text-sm px-3 py-1">
                    {selectedSite.category.replace("_", " ")}
                  </Badge>
                  {selectedSite.deity && (
                    <Badge variant="outline" className="border-orange-300 text-orange-700 text-sm px-3 py-1">
                      🙏 {selectedSite.deity}
                    </Badge>
                  )}
                  {selectedSite.crowdLevel && (
                    <Badge className={`text-sm px-3 py-1 ${getCrowdColor(selectedSite.crowdLevel)}`}>
                      <Users className="h-3 w-3 mr-1" />
                      {selectedSite.crowdLevel} Crowd
                    </Badge>
                  )}
                </div>
                {/* Tags */}
                {selectedSite.tags && selectedSite.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {selectedSite.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs bg-gray-100">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Why Visit */}
                {selectedSite.whyVisit && (
                  <div className="p-5 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
                    <h4 className="font-bold text-lg text-green-800 mb-3 flex items-center gap-2">
                      💚 Why Visit
                    </h4>
                    <p className="text-gray-700 leading-relaxed">{selectedSite.whyVisit}</p>
                  </div>
                )}

                <div className="p-5 rounded-xl bg-gradient-to-br from-orange-50 to-purple-50 border-2 border-orange-100">
                  <h4 className="font-bold text-lg text-orange-900 mb-3 flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    About This Sacred Place
                  </h4>
                  <p className="text-gray-700 leading-relaxed">{selectedSite.description}</p>
                </div>

                {selectedSite.significance && (
                  <div className="p-5 rounded-xl bg-gradient-to-br from-purple-50 to-orange-50 border-2 border-purple-100">
                    <h4 className="font-bold text-lg text-purple-900 mb-3 flex items-center gap-2">
                      <Mountain className="h-5 w-5" />
                      Spiritual Significance
                    </h4>
                    <p className="text-gray-700 leading-relaxed italic">{selectedSite.significance}</p>
                  </div>
                )}

                {/* YouTube Video */}
                {selectedSite.youtubeUrl && (
                  <div className="rounded-xl overflow-hidden border-2 border-orange-200">
                    <div className="aspect-video">
                      <iframe
                        src={selectedSite.youtubeUrl}
                        title={`${selectedSite.name} Video`}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {selectedSite.timings && (
                    <div className="p-4 rounded-xl bg-white border-2 border-orange-100 shadow-sm">
                      <h4 className="text-sm font-bold flex items-center gap-2 mb-2 text-orange-700">
                        <Clock className="h-4 w-4" /> Timings
                      </h4>
                      <p className="text-sm text-gray-700 font-medium">{selectedSite.timings}</p>
                    </div>
                  )}
                  {selectedSite.bestTimeToVisit && (
                    <div className="p-4 rounded-xl bg-white border-2 border-orange-100 shadow-sm">
                      <h4 className="text-sm font-bold mb-2 text-orange-700">Best Time</h4>
                      <p className="text-sm text-gray-700 font-medium">{selectedSite.bestTimeToVisit}</p>
                    </div>
                  )}
                  {selectedSite.entryFee && (
                    <div className="p-4 rounded-xl bg-white border-2 border-orange-100 shadow-sm">
                      <h4 className="text-sm font-bold mb-2 text-orange-700">Entry Fee</h4>
                      <p className="text-sm text-gray-700 font-medium">{selectedSite.entryFee}</p>
                    </div>
                  )}
                  {selectedSite.altitude && (
                    <div className="p-4 rounded-xl bg-white border-2 border-orange-100 shadow-sm">
                      <h4 className="text-sm font-bold mb-2 text-orange-700">⛰️ Altitude</h4>
                      <p className="text-sm text-gray-700 font-medium">{selectedSite.altitude}</p>
                    </div>
                  )}
                </div>

                {selectedSite.popularFestivals && selectedSite.popularFestivals.length > 0 && (
                  <div>
                    <h4 className="font-bold text-lg mb-3 text-orange-900">🎉 Popular Festivals</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedSite.popularFestivals.map((festival) => (
                        <Badge key={festival} variant="outline" className="border-orange-300 text-orange-700 px-3 py-1">
                          {festival}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedSite.rituals && selectedSite.rituals.length > 0 && (
                  <div>
                    <h4 className="font-bold text-lg mb-3 text-orange-900">🪔 Rituals & Ceremonies</h4>
                    <ul className="space-y-2">
                      {selectedSite.rituals.map((ritual) => (
                        <li key={ritual} className="flex items-start gap-3 text-gray-700">
                          <ChevronRight className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
                          <span>{ritual}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 pt-4 border-t-2 border-orange-100">
                  {selectedSite.nearestAirport && (
                    <div>
                      <h4 className="text-sm font-bold mb-1 text-gray-700">✈️ Nearest Airport</h4>
                      <p className="text-sm text-gray-600">{selectedSite.nearestAirport}</p>
                    </div>
                  )}
                  {selectedSite.nearestRailway && (
                    <div>
                      <h4 className="text-sm font-bold mb-1 text-gray-700">🚂 Nearest Railway</h4>
                      <p className="text-sm text-gray-600">{selectedSite.nearestRailway}</p>
                    </div>
                  )}
                </div>

                {/* Nearby Places */}
                {selectedSite.nearbyPlaces && selectedSite.nearbyPlaces.length > 0 && (
                  <div className="p-5 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
                    <h4 className="font-bold text-lg text-blue-800 mb-3">📍 Nearby Places to Explore</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedSite.nearbyPlaces.map((place) => (
                        <Badge key={place} className="bg-blue-100 text-blue-700 px-3 py-1">
                          {place}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-6">
                  {/* Know More Button */}
                  <Button
                    className="flex-1 h-12 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white font-bold shadow-lg"
                    onClick={() => knowMoreMutation.mutate(selectedSite)}
                    disabled={knowMoreMutation.isPending}
                    data-testid="button-know-more"
                  >
                    {knowMoreMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Discovering...
                      </>
                    ) : (
                      <>
                        <Info className="h-4 w-4 mr-2" />
                        Know More (AI)
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 h-12 border-2 border-orange-300 hover:bg-orange-50 font-bold"
                    asChild
                    data-testid="button-view-on-map"
                  >
                    <a
                      href={
                        selectedSite.latitude && selectedSite.longitude
                          ? `https://www.google.com/maps/search/?api=1&query=${selectedSite.latitude},${selectedSite.longitude}&query_place_id=${encodeURIComponent(selectedSite.name)}`
                          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedSite.name + " " + selectedSite.location)}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      Open in Maps
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <Card className="h-full flex items-center justify-center border-2 border-orange-200 bg-gradient-to-br from-orange-50/30 to-purple-50/30">
            <CardContent className="text-center py-16">
              <div className="text-7xl mb-6 animate-pulse-soft">🏔️</div>
              <h3 className="text-2xl font-bold mb-3 text-orange-900">Discover Sacred Sites</h3>
              <p className="text-gray-600 max-w-lg text-lg">
                Select a pilgrimage site from the list to view detailed information,
                timings, rituals, and more about Devbhoomi's spiritual treasures.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Custom Place Search Dialog */}
      <Dialog open={customSearchOpen} onOpenChange={setCustomSearchOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Globe className="h-5 w-5 text-green-500" />
              Explore Any Place
            </DialogTitle>
            <DialogDescription>
              Enter any place name in Uttarakhand to discover its spiritual significance, history, and travel tips.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              placeholder="e.g., Mukteshwar, Chopta, Auli..."
              value={customPlaceName}
              onChange={(e) => setCustomPlaceName(e.target.value)}
              className="h-12 border-2 border-green-200 focus:border-green-400"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customPlaceName.trim()) {
                  customSearchMutation.mutate(customPlaceName.trim());
                }
              }}
            />
            <Button
              onClick={() => customSearchMutation.mutate(customPlaceName.trim())}
              disabled={!customPlaceName.trim() || customSearchMutation.isPending}
              className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white font-bold"
            >
              {customSearchMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Discover This Place
                </>
              )}
            </Button>
            <p className="text-xs text-gray-500 text-center">
              Our AI will search and summarize information about any spiritual, cultural, or natural site in Uttarakhand.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Know More Dialog */}
      <Dialog open={knowMoreOpen} onOpenChange={setKnowMoreOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              {knowMoreData?.siteName || "Site Details"}
            </DialogTitle>
          </DialogHeader>
          {knowMoreData && (
            <div className="space-y-4">
              <div className="prose prose-sm max-w-none">
                <div
                  className="text-gray-700 leading-relaxed whitespace-pre-wrap"
                  dangerouslySetInnerHTML={{ __html: knowMoreData.summary?.replace(/\n/g, '<br/>') || '' }}
                />
              </div>
              {knowMoreData.sources && knowMoreData.sources.length > 0 && (
                <div className="pt-4 border-t">
                  <h4 className="text-sm font-bold text-gray-600 mb-2">📚 Sources</h4>
                  <div className="space-y-1">
                    {knowMoreData.sources.map((source: string, i: number) => (
                      <a
                        key={i}
                        href={source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline block truncate"
                      >
                        {source}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
