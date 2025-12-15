import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UtensilsCrossed, ExternalLink, MapPin, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

interface FoodCulture {
  id: string;
  name: string;
  nameHindi: string | null;
  category: string;
  region: string;
  description: string;
  ingredients: string | null;
  significance: string | null;
  imageUrl: string | null;
  bestPlace: string | null;
  source: string | null;
  sourceUrl: string | null;
}

export default function FoodCulturePage() {
  const [selectedCategory, setSelectedCategory] = useState("traditional");

  const { data: foods = [], isLoading } = useQuery<FoodCulture[]>({
    queryKey: ['/api/food-culture'],
  });

  const categories = [
    { value: "traditional", label: "Traditional", icon: "🍲" },
    { value: "festival", label: "Festival Foods", icon: "🎉" },
    { value: "seasonal", label: "Seasonal", icon: "🌾" },
    { value: "street_food", label: "Street Food", icon: "🍢" },
  ];

  const filteredFoods = foods.filter(f => f.category === selectedCategory);

  const parseIngredients = (ingredientsJson: string | null): string[] => {
    if (!ingredientsJson) return [];
    try {
      return JSON.parse(ingredientsJson);
    } catch {
      return [];
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-sm">
            <UtensilsCrossed className="h-5 w-5 text-orange-600" />
            <span className="text-sm font-medium text-orange-600">Uttarakhand Cuisine</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Food Culture of Devbhoomi
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover the authentic flavors and spiritual significance of Uttarakhand's traditional cuisine
          </p>
        </div>

        {/* Categories */}
        <div className="flex justify-center">
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full max-w-2xl">
            <TabsList className="grid w-full grid-cols-4">
              {categories.map((cat) => (
                <TabsTrigger key={cat.value} value={cat.value} className="gap-2">
                  <span>{cat.icon}</span>
                  <span className="hidden sm:inline">{cat.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Food Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-6 space-y-2">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </CardContent>
              </Card>
            ))
          ) : filteredFoods.length === 0 ? (
            <div className="col-span-full">
              <Card>
                <CardContent className="p-12 text-center">
                  <UtensilsCrossed className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-semibold mb-2">No Items Found</h3>
                  <p className="text-muted-foreground">
                    Content for this category will be added soon.
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : (
            filteredFoods.map((food, index) => (
              <motion.div
                key={food.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="h-full hover:shadow-xl transition-all duration-300">
                  {food.imageUrl && (
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={food.imageUrl}
                        alt={food.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl">{food.name}</CardTitle>
                    {food.nameHindi && (
                      <CardDescription className="text-base">{food.nameHindi}</CardDescription>
                    )}
                    <Badge className="w-fit bg-orange-100 text-orange-700 hover:bg-orange-200">
                      {food.region}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {food.description}
                    </p>

                    {parseIngredients(food.ingredients).length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Key Ingredients:</h4>
                        <div className="flex flex-wrap gap-1">
                          {parseIngredients(food.ingredients).slice(0, 6).map((ing, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {ing}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {food.significance && (
                      <div className="p-3 rounded-lg bg-orange-50 border border-orange-200">
                        <h4 className="text-sm font-semibold mb-1 text-orange-900">
                          <Sparkles className="h-3 w-3 inline mr-1" />
                          Spiritual Significance
                        </h4>
                        <p className="text-xs text-orange-800 italic">
                          {food.significance}
                        </p>
                      </div>
                    )}

                    {food.bestPlace && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Best at: {food.bestPlace}</span>
                      </div>
                    )}

                    {food.source && food.sourceUrl && (
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="p-0 h-auto text-xs"
                      >
                        <a href={food.sourceUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Source: {food.source}
                        </a>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
