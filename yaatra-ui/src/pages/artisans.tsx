import { useState } from "react";
import {
  ShoppingBag,
  MapPin,
  Award,
  Leaf,
  Phone,
  Star,
  Search,
  Filter,
  Heart,
  Truck,
  Palette,
  Sparkles,
  Loader2,
  ExternalLink
} from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
interface Artisan {
  id: string;
  name: string;
  craft: string;
  state: string;
  location: string;
  description: string;
  imageUrl: string;
  giTag: boolean;
  sustainable: boolean;
  products: string[];
  priceRange: string;
  contactPhone: string;
  workshopAvailable: boolean;
  shippingAvailable: boolean;
  yearsOfExperience: number;
  awards: string[];
  story: string;
}

export default function ArtisansPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [craftFilter, setCraftFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [selectedArtisan, setSelectedArtisan] = useState<Artisan | null>(null);
  const [aiArtisanInfo, setAiArtisanInfo] = useState<any>(null);
  const [loadingArtisanAI, setLoadingArtisanAI] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const isMockArtisan = (artisan: any) => {
    return !artisan.id || artisan.source || artisan.isMock;
  };

  const { data: artisans = [], isLoading } = useQuery<Artisan[]>({
    queryKey: ["/api/artisans"],
    queryFn: async (): Promise<Artisan[]> => {
      const res = await fetch("/api/artisans");
      return res.json();
    }
  });

  const { data: aiResults } = useQuery({
    queryKey: ["artisan-ai", search],
    enabled: search.length > 2,
    queryFn: async () => {
      const res = await fetch(`/api/artisans/search/ai?q=${encodeURIComponent(search)}`);
      return res.json();
    },
  });

  // Separate real artisans and AI results for better control
  const realArtisans = artisans;
  const aiArtisans = aiResults || [];

  // Filter real artisans normally
  const filteredRealArtisans = realArtisans.filter(a => {
    const matchesSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.craft.toLowerCase().includes(search.toLowerCase()) ||
      a.location.toLowerCase().includes(search.toLowerCase());
    const matchesCraft = craftFilter === "all" || a.craft === craftFilter;
    const matchesState = stateFilter === "all" || a.state === stateFilter;
    return matchesSearch && matchesCraft && matchesState;
  });

  // Show AI results when search is active (regardless of filters)
  const showAiResults = search.length > 2 && aiArtisans.length > 0;

  // Combine for display - AI results first for visibility
  const allArtisans = showAiResults ? [...aiArtisans, ...filteredRealArtisans] : filteredRealArtisans;

  const crafts = ["all", ...new Set(allArtisans.map(a => a.craft || "Unknown"))];
  const states = ["all", ...new Set(allArtisans.map(a => a.state || "Uttarakhand"))];

  const toggleFavorite = (id: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
  };

  const fetchArtisanKnowMore = async (artisan: Artisan) => {
    setLoadingArtisanAI(true);
    setAiArtisanInfo(null);

    try {
      const query = `${artisan.craft} Uttarakhand traditional art history techniques`;
      const res = await fetch(`/api/artisans/search/ai?q=${encodeURIComponent(query)}`);
      
      if (!res.ok) throw new Error('Failed to fetch');
      
      const data = await res.json();
      setAiArtisanInfo({
        craft: artisan.craft,
        insights: data[0]?.description || "Traditional craft with rich cultural heritage.",
        source: data[0]?.source || ""
      });
    } catch (error) {
      console.error("Artisan AI search error:", error);
      toast({
        title: "Error", 
        description: "Failed to fetch craft details",
        variant: "destructive",
      });
    } finally {
      setLoadingArtisanAI(false);
    }
  };

  const handleArtisanClick = (artisan: Artisan) => {
    setSelectedArtisan(artisan);
    setAiArtisanInfo(null);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Artisan Marketplace</h1>
          <p className="text-muted-foreground">
            Support local craftspeople and preserve traditional arts
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search artisans, crafts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-artisans"
          />
        </div>
        <Select value={craftFilter} onValueChange={setCraftFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-craft-filter">
            <Palette className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Craft type" />
          </SelectTrigger>
          <SelectContent>
            {crafts.map((craft) => (
              <SelectItem key={craft} value={craft} className="capitalize">
                {craft}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={stateFilter} onValueChange={setStateFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-state-filter">
            <MapPin className="h-4 w-4 mr-2" />
            <SelectValue placeholder="State" />
          </SelectTrigger>
          <SelectContent>
            {states.map((state) => (
              <SelectItem key={state} value={state}>
                {state === "all" ? "All States" : state}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-0">
                <Skeleton className="h-48 w-full rounded-t-lg" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : allArtisans.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-8 text-center">
              <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No artisans found matching your criteria.</p>
            </CardContent>
          </Card>
        ) : (
          allArtisans.map((artisan, index) => (
            <motion.div
              key={artisan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className={`overflow-hidden ${
                  isMockArtisan(artisan)
                    ? "cursor-not-allowed opacity-90"
                    : "cursor-pointer hover-elevate"
                }`}
                onClick={() => {
                  if (isMockArtisan(artisan)) {
                    toast({
                      title: "Info only",
                      description: "Detailed artisan profile coming soon 🙏",
                    });
                    return;
                  }
                  handleArtisanClick(artisan);
                }}
                data-testid={`card-artisan-${artisan.id}`}
              >
                <div className="relative h-48">
                  {artisan.imageUrl ? (
                    <img
                      src={artisan.imageUrl}
                      alt={artisan.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <Palette className="h-16 w-16 text-primary/40" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-2">
                    {artisan.giTag && (
                      <Badge className="bg-amber-500">GI Tag</Badge>
                    )}
                    {artisan.sustainable && (
                      <Badge className="bg-green-500">
                        <Leaf className="h-3 w-3 mr-1" />
                        Eco
                      </Badge>
                    )}
                  </div>
                  {isMockArtisan(artisan) && (
                    <Badge className="absolute top-2 left-2 bg-blue-500">
                      Info
                    </Badge>
                  )}
                  {isMockArtisan(artisan) && (
                    <Badge variant="outline" className="absolute bottom-2 right-2">
                      Web Source
                    </Badge>
                  )}
                  {!isMockArtisan(artisan) && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 left-2 bg-white/80 hover:bg-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(artisan.id);
                      }}
                      data-testid={`button-favorite-artisan-${artisan.id}`}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          favorites.has(artisan.id) ? "fill-red-500 text-red-500" : ""
                        }`}
                      />
                    </Button>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg">{artisan.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <Palette className="h-3.5 w-3.5" />
                    <span>{artisan.craft}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{artisan.location}, {artisan.state}</span>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                    {artisan.description}
                  </p>

                  {isMockArtisan(artisan) && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Source: Web / AI enriched
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-3 border-t">
                    <div className="flex items-center gap-2">
                      {artisan.yearsOfExperience && (
                        <Badge variant="outline">
                          {artisan.yearsOfExperience}+ years
                        </Badge>
                      )}
                      {artisan.workshopAvailable && (
                        <Badge variant="secondary">Workshop</Badge>
                      )}
                    </div>
                    {artisan.priceRange && (
                      <span className="text-sm font-medium">{artisan.priceRange}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      <Sheet
        open={!!selectedArtisan && !isMockArtisan(selectedArtisan)}
        onOpenChange={() => setSelectedArtisan(null)}
      >
        <SheetContent className="w-full sm:max-w-lg overflow-auto">
          {selectedArtisan && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedArtisan.name}</SheetTitle>
                <SheetDescription className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  {selectedArtisan.craft} Artist
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-6 mt-6">
                {selectedArtisan.imageUrl && (
                  <div className="relative h-48 rounded-lg overflow-hidden">
                    <img
                      src={selectedArtisan.imageUrl}
                      alt={selectedArtisan.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {selectedArtisan.giTag && (
                    <Badge className="bg-amber-500">
                      <Award className="h-3 w-3 mr-1" />
                      GI Tag Certified
                    </Badge>
                  )}
                  {selectedArtisan.sustainable && (
                    <Badge className="bg-green-500">
                      <Leaf className="h-3 w-3 mr-1" />
                      Sustainable Practices
                    </Badge>
                  )}
                  {selectedArtisan.shippingAvailable && (
                    <Badge variant="outline">
                      <Truck className="h-3 w-3 mr-1" />
                      Shipping Available
                    </Badge>
                  )}
                </div>

                <div>
                  <h4 className="font-semibold mb-2">About the Artisan</h4>
                  <p className="text-muted-foreground">{selectedArtisan.description}</p>
                </div>

                {selectedArtisan.story && (
                  <div>
                    <h4 className="font-semibold mb-2">Their Story</h4>
                    <p className="text-muted-foreground">{selectedArtisan.story}</p>
                  </div>
                )}

                {selectedArtisan.products && selectedArtisan.products.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Products</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedArtisan.products.map((product) => (
                        <Badge key={product} variant="secondary">
                          {product}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedArtisan.awards && selectedArtisan.awards.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Awards & Recognition</h4>
                    <ul className="space-y-1">
                      {selectedArtisan.awards.map((award) => (
                        <li key={award} className="flex items-center gap-2 text-sm">
                          <Award className="h-4 w-4 text-amber-500" />
                          <span>{award}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium mb-1">Location</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {selectedArtisan.location}, {selectedArtisan.state}
                    </p>
                  </div>
                  {selectedArtisan.yearsOfExperience && (
                    <div>
                      <h4 className="text-sm font-medium mb-1">Experience</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedArtisan.yearsOfExperience}+ years
                      </p>
                    </div>
                  )}
                  {selectedArtisan.priceRange && (
                    <div>
                      <h4 className="text-sm font-medium mb-1">Price Range</h4>
                      <p className="text-sm text-muted-foreground">{selectedArtisan.priceRange}</p>
                    </div>
                  )}
                </div>

                {/* Know More About Craft Button */}
                <div className="pt-4 border-t">
                  <Button
                    onClick={() => fetchArtisanKnowMore(selectedArtisan)}
                    disabled={loadingArtisanAI}
                    className="w-full"
                    variant="outline"
                  >
                    {loadingArtisanAI ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Know More About This Craft
                      </>
                    )}
                  </Button>

                  {/* AI Response Display */}
                  {aiArtisanInfo && (
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-purple-500" />
                        AI Insights: {aiArtisanInfo.craft}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {aiArtisanInfo.insights}
                      </p>
                      {aiArtisanInfo.source && (
                        <a
                          href={aiArtisanInfo.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-2"
                        >
                          <ExternalLink className="h-3 w-3" />
                          View Source
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-4">
                  {selectedArtisan.contactPhone && (
                    <Button className="flex-1" asChild data-testid="button-contact-artisan">
                      <a href={`tel:${selectedArtisan.contactPhone}`}>
                        <Phone className="h-4 w-4 mr-2" />
                        Contact
                      </a>
                    </Button>
                  )}
                  {selectedArtisan.workshopAvailable && (
                    <Button variant="outline" className="flex-1" data-testid="button-book-workshop">
                      Book Workshop
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}





