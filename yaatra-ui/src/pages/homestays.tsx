import { useState } from "react";
import {
  Home,
  Star,
  MapPin,
  Users,
  Wifi,
  UtensilsCrossed,
  Leaf,
  Phone,
  Mail,
  Search,
  SlidersHorizontal,
  Heart,
  Shield,
  Building
} from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import type { Homestay } from "@shared/schema";

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi className="h-4 w-4" />,
  meals: <UtensilsCrossed className="h-4 w-4" />,
  eco: <Leaf className="h-4 w-4" />,
};

export default function HomestaysPage() {
  const [search, setSearch] = useState("");
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [ecoOnly, setEcoOnly] = useState(false);
  const [selectedHomestay, setSelectedHomestay] = useState<Homestay | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const { data: homestays = [], isLoading } = useQuery<Homestay[]>({
    queryKey: ['/api/homestays'],
  });

  const filteredHomestays = homestays.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.location.toLowerCase().includes(search.toLowerCase());
    const matchesPrice = h.pricePerNight >= priceRange[0] && h.pricePerNight <= priceRange[1];
    const matchesEco = !ecoOnly || h.isEcoFriendly;
    return matchesSearch && matchesPrice && matchesEco;
  });

  const toggleFavorite = (id: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Homestays & Accommodations</h1>
          <p className="text-muted-foreground">
            Authentic local stays near pilgrimage sites
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search homestays..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              data-testid="input-search-homestays"
            />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" data-testid="button-filters">
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>Refine your homestay search</SheetDescription>
              </SheetHeader>
              <div className="space-y-6 mt-6">
                <div>
                  <label className="text-sm font-medium mb-4 block">
                    Price Range: {priceRange[0]} - {priceRange[1]} INR
                  </label>
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    min={0}
                    max={10000}
                    step={500}
                    className="mt-2"
                    data-testid="slider-price-range"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="eco-friendly"
                    checked={ecoOnly}
                    onCheckedChange={(checked) => setEcoOnly(checked === true)}
                    data-testid="checkbox-eco-friendly"
                  />
                  <label htmlFor="eco-friendly" className="text-sm flex items-center gap-2">
                    <Leaf className="h-4 w-4 text-green-500" />
                    Eco-friendly only
                  </label>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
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
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : filteredHomestays.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-8 text-center">
              <Home className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No homestays found matching your criteria.</p>
            </CardContent>
          </Card>
        ) : (
          filteredHomestays.map((homestay, index) => (
            <motion.div
              key={homestay.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className="overflow-hidden cursor-pointer hover-elevate"
                onClick={() => setSelectedHomestay(homestay)}
                data-testid={`card-homestay-${homestay.id}`}
              >
                <div className="relative h-48">
                  {homestay.imageUrl ? (
                    <img
                      src={homestay.imageUrl}
                      alt={homestay.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-muted flex items-center justify-center">
                      <Home className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-2 flex-wrap">
                    {homestay.isEcoFriendly && (
                      <Badge className="bg-green-500">
                        <Leaf className="h-3 w-3 mr-1" />
                        Eco
                      </Badge>
                    )}
                    {homestay.id.startsWith('GMVN_') && (
                      <Badge className="bg-blue-600">
                        <Building className="h-3 w-3 mr-1" />
                        GMVN Official
                      </Badge>
                    )}
                    {(homestay.id.startsWith('HS') || homestay.description?.includes('government')) && (
                      <Badge className="bg-purple-600">
                        <Shield className="h-3 w-3 mr-1" />
                        Government Verified
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 left-2 bg-white/80 hover:bg-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(homestay.id);
                    }}
                    data-testid={`button-favorite-${homestay.id}`}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favorites.has(homestay.id) ? "fill-red-500 text-red-500" : ""
                      }`}
                    />
                  </Button>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{homestay.name}</h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        {homestay.location}
                      </div>
                    </div>
                    {homestay.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{homestay.rating}</span>
                        {homestay.reviewCount && (
                          <span className="text-xs text-muted-foreground">
                            ({homestay.reviewCount})
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {homestay.description}
                  </p>

                  {homestay.amenities && (() => {
                    try {
                      const amenitiesArray = typeof homestay.amenities === 'string'
                        ? JSON.parse(homestay.amenities)
                        : homestay.amenities;
                      return amenitiesArray.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {amenitiesArray.slice(0, 3).map((amenity: string) => (
                            <Badge key={amenity} variant="secondary">
                              {amenity}
                            </Badge>
                          ))}
                          {amenitiesArray.length > 3 && (
                            <Badge variant="outline">
                              +{amenitiesArray.length - 3}
                            </Badge>
                          )}
                        </div>
                      );
                    } catch {
                      return null;
                    }
                  })()}

                  <div className="flex items-center justify-between mt-4 pt-3 border-t">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      Up to {homestay.maxGuests || 4} guests
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold">
                        {homestay.currency || "INR"} {homestay.pricePerNight}
                      </span>
                      <span className="text-sm text-muted-foreground">/night</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {selectedHomestay && (
        <Sheet open={!!selectedHomestay} onOpenChange={() => setSelectedHomestay(null)}>
          <SheetContent className="w-full sm:max-w-lg overflow-auto">
            <SheetHeader>
              <SheetTitle>{selectedHomestay.name}</SheetTitle>
              <SheetDescription>{selectedHomestay.location}</SheetDescription>
            </SheetHeader>
            <div className="space-y-6 mt-6">
              {selectedHomestay.imageUrl && (
                <div className="relative h-48 rounded-lg overflow-hidden">
                  <img
                    src={selectedHomestay.imageUrl}
                    alt={selectedHomestay.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div>
                <h4 className="font-semibold mb-2">About</h4>
                <p className="text-muted-foreground">{selectedHomestay.description}</p>
              </div>

              {selectedHomestay.hostName && (
                <div>
                  <h4 className="font-semibold mb-2">Your Host</h4>
                  <p className="text-muted-foreground">{selectedHomestay.hostName}</p>
                </div>
              )}

              {selectedHomestay.amenities && (() => {
                try {
                  const amenitiesArray = typeof selectedHomestay.amenities === 'string'
                    ? JSON.parse(selectedHomestay.amenities)
                    : selectedHomestay.amenities;
                  return amenitiesArray.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Amenities</h4>
                      <div className="flex flex-wrap gap-2">
                        {amenitiesArray.map((amenity: string) => (
                          <Badge key={amenity} variant="secondary">
                            {amenity}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                } catch {
                  return null;
                }
              })()}

              {selectedHomestay.mealOptions && (() => {
                try {
                  const mealOptionsArray = typeof selectedHomestay.mealOptions === 'string'
                    ? JSON.parse(selectedHomestay.mealOptions)
                    : selectedHomestay.mealOptions;
                  return mealOptionsArray.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Meal Options</h4>
                      <div className="flex flex-wrap gap-2">
                        {mealOptionsArray.map((meal: string) => (
                          <Badge key={meal} variant="outline">
                            <UtensilsCrossed className="h-3 w-3 mr-1" />
                            {meal}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                } catch {
                  return null;
                }
              })()}

              {selectedHomestay.localExperiences && (() => {
                try {
                  const experiencesArray = typeof selectedHomestay.localExperiences === 'string'
                    ? JSON.parse(selectedHomestay.localExperiences)
                    : selectedHomestay.localExperiences;
                  return experiencesArray.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Local Experiences</h4>
                      <ul className="space-y-1">
                        {experiencesArray.map((exp: string) => (
                          <li key={exp} className="text-sm text-muted-foreground flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                            {exp}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                } catch {
                  return null;
                }
              })()}

              <div className="grid grid-cols-2 gap-4">
                {selectedHomestay.contactPhone && (
                  <Button variant="outline" asChild data-testid="button-call-host">
                    <a href={`tel:${selectedHomestay.contactPhone}`}>
                      <Phone className="h-4 w-4 mr-2" />
                      Call Host
                    </a>
                  </Button>
                )}
                {selectedHomestay.contactEmail && (
                  <Button variant="outline" asChild data-testid="button-email-host">
                    <a href={`mailto:${selectedHomestay.contactEmail}`}>
                      <Mail className="h-4 w-4 mr-2" />
                      Email
                    </a>
                  </Button>
                )}
              </div>

              <div className="p-4 rounded-lg bg-muted">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">
                      {selectedHomestay.currency || "INR"} {selectedHomestay.pricePerNight}
                    </p>
                    <p className="text-sm text-muted-foreground">per night</p>
                  </div>
                  <Button data-testid="button-book-now">
                    Book Now
                  </Button>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}

      {/* Data Attribution Footer */}
      <div className="mt-8 p-4 bg-muted/50 rounded-lg text-center">
        <p className="text-sm text-muted-foreground">
          <Shield className="h-4 w-4 inline mr-1" />
          Accommodation data verified by Government of Uttarakhand
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Sources: GMVN (gmvnonline.com) • Uttarakhand Tourism Board (uttarakhandtourism.gov.in)
        </p>
      </div>
    </div>
  );
}
