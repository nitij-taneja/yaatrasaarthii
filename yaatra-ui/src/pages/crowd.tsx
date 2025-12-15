import { useState, useEffect } from "react";
import { Users, TrendingUp, Clock, Calendar, AlertTriangle, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { scanBluetoothDevices } from "@/hooks/useBluetoothScan";
import { getUserLocation } from "@/hooks/useLocation";
import { CrowdBreakdown } from "@/components/crowd/CrowdBreakdown";
import type { CrowdPrediction, PilgrimageSite } from "@shared/schema";

const getCrowdInfo = (level: string) => {
  switch (level) {
    case "low":
      return { color: "bg-green-500", textColor: "text-green-500", label: "Low", score: 25 };
    case "moderate":
      return { color: "bg-yellow-500", textColor: "text-yellow-500", label: "Moderate", score: 50 };
    case "high":
      return { color: "bg-orange-500", textColor: "text-orange-500", label: "High", score: 75 };
    case "very_high":
      return { color: "bg-red-500", textColor: "text-red-500", label: "Very High", score: 95 };
    default:
      return { color: "bg-gray-500", textColor: "text-gray-500", label: "Unknown", score: 0 };
  }
};

export default function CrowdPage() {
  const [selectedSite, setSelectedSite] = useState<string>("all");
  const [bluetoothCount, setBluetoothCount] = useState(0);
  const [appUserCount, setAppUserCount] = useState(0);
  const [crowdResult, setCrowdResult] = useState<any>(null);
  const [timeWindow, setTimeWindow] = useState<string>("3");
  const [radius, setRadius] = useState<string>("5");
  const [timeGridResult, setTimeGridResult] = useState<any>(null);

  // Automatically ping app location on page load
  useEffect(() => {
    getUserLocation().then(loc => {
      fetch("/api/crowd/app-ping", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(loc),
      }).catch(err => console.warn("App ping failed", err));
    });
  }, []);

  const { data: sites = [], isLoading: sitesLoading } = useQuery<PilgrimageSite[]>({
    queryKey: ['/api/sites'],
  });

  const { data: predictions = [], isLoading: predictionsLoading } = useQuery<CrowdPrediction[]>({
    queryKey: ['/api/crowd-predictions'],
  });

  const handleBluetoothScan = async () => {
    try {
      const loc = await getUserLocation();
      const deviceCount = await scanBluetoothDevices();

      await fetch("/api/crowd/detect/bluetooth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: "user-area",
          coordinates: { lat: loc.lat, lng: loc.lng },
          devices: Array(deviceCount).fill("device"),
          radius: 50,
        }),
      });

      setBluetoothCount(deviceCount);
      alert(`Detected ${deviceCount} nearby devices`);
    } catch (err) {
      alert("Bluetooth scan failed or permission denied");
    }
  };

  const calculateCrowd = async () => {
    const loc = await getUserLocation();

    const res = await fetch("/api/crowd/combined", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        latitude: loc.lat,
        longitude: loc.lng,
        radiusKm: 5,
        hours: 3,
      }),
    });

    const data = await res.json();
    setCrowdResult(data);
  };

  const queryTimeGrid = async () => {
    try {
      const loc = await getUserLocation();
      const res = await fetch("/api/crowd/time-grid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: loc.lat,
          longitude: loc.lng,
          radiusKm: Number(radius),
          hours: Number(timeWindow),
        }),
      });

      const data = await res.json();
      setTimeGridResult(data);
    } catch (err) {
      console.error("Time grid query failed:", err);
    }
  };

  const getCrowdLevelFromTotal = (total: number) => {
    if (total < 30) return "Low";
    if (total <= 100) return "Moderate";
    if (total <= 250) return "High";
    return "Very High";
  };

  const filteredPredictions = selectedSite === "all" 
    ? predictions 
    : predictions.filter(p => p.siteId === selectedSite);

  const getSiteById = (id: string) => sites.find(s => s.id === id);

  const today = new Date().toISOString().split('T')[0];
  const todayPredictions = filteredPredictions.filter(p => p.date === today);
  const upcomingPredictions = filteredPredictions.filter(p => p.date > today);

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Crowd Insights</h1>
          <p className="text-muted-foreground">
            Real-time and predicted crowd levels at pilgrimage sites
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedSite} onValueChange={setSelectedSite}>
            <SelectTrigger className="w-[200px]" data-testid="select-site-filter">
              <SelectValue placeholder="Filter by site" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sites</SelectItem>
              {sites.map((site) => (
                <SelectItem key={site.id} value={site.id}>
                  {site.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Low Crowd Sites", level: "low", icon: CheckCircle },
          { label: "Moderate Crowd", level: "moderate", icon: Users },
          { label: "High Crowd", level: "high", icon: TrendingUp },
          { label: "Very High Crowd", level: "very_high", icon: AlertTriangle },
        ].map(({ label, level, icon: Icon }) => {
          const count = todayPredictions.filter(p => p.predictedCrowdLevel === level).length;
          const info = getCrowdInfo(level);
          
          return (
            <Card key={level} data-testid={`card-crowd-stat-${level}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
                <CardTitle className="text-sm font-medium">{label}</CardTitle>
                <div className={`rounded-full p-2 ${info.color}/10`}>
                  <Icon className={`h-4 w-4 ${info.textColor}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{count}</div>
                <p className="text-xs text-muted-foreground">sites today</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              🟣 Predicted Crowd
            </CardTitle>
            <CardDescription>Festival + season + weekday logic from /api/crowd-predictions</CardDescription>
          </CardHeader>
          <CardContent>
            {predictionsLoading || sitesLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : todayPredictions.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No predictions available for today.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todayPredictions.map((prediction, index) => {
                  const site = getSiteById(prediction.siteId);
                  const info = getCrowdInfo(prediction.predictedCrowdLevel);
                  
                  return (
                    <motion.div
                      key={prediction.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 rounded-lg border bg-card"
                      data-testid={`card-prediction-${prediction.id}`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div>
                          <h4 className="font-semibold">{site?.name || prediction.siteId}</h4>
                          <p className="text-sm text-muted-foreground">{site?.location}</p>
                        </div>
                        <Badge className={info.color}>{info.label}</Badge>
                      </div>
                      <Progress value={info.score} className="h-2 mb-2" />
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        {prediction.bestTimeToVisit && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            Best: {prediction.bestTimeToVisit}
                          </div>
                        )}
                        {prediction.peakHours && (
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-3.5 w-3.5" />
                            Peak: {Array.isArray(prediction.peakHours)
                              ? prediction.peakHours.join(", ")
                              : prediction.peakHours}
                          </div>
                        )}
                      </div>
                      {prediction.specialEvent && (
                        <div className="mt-2">
                          <Badge variant="outline">
                            {prediction.specialEvent}
                          </Badge>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Upcoming Week
            </CardTitle>
            <CardDescription>Predicted crowd levels for the week ahead</CardDescription>
          </CardHeader>
          <CardContent>
            {predictionsLoading || sitesLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : upcomingPredictions.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No upcoming predictions available.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingPredictions.slice(0, 7).map((prediction, index) => {
                  const site = getSiteById(prediction.siteId);
                  const info = getCrowdInfo(prediction.predictedCrowdLevel);
                  const date = new Date(prediction.date);
                  
                  return (
                    <motion.div
                      key={prediction.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center justify-between gap-3 p-3 rounded-lg border"
                      data-testid={`card-upcoming-${prediction.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-center min-w-[40px]">
                          <p className="text-xs text-muted-foreground">
                            {date.toLocaleDateString('en', { weekday: 'short' })}
                          </p>
                          <p className="font-semibold">{date.getDate()}</p>
                        </div>
                        <div>
                          <p className="font-medium text-sm">{site?.name}</p>
                          {prediction.specialEvent && (
                            <p className="text-xs text-muted-foreground">{prediction.specialEvent}</p>
                          )}
                        </div>
                      </div>
                      <Badge variant="outline" className={info.textColor}>
                        {info.label}
                      </Badge>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>🔵 Real-time Crowd Analysis</CardTitle>
            <CardDescription>
              Live Bluetooth + App users data from user_locations events
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Time:</span>
                <Select value={timeWindow} onValueChange={setTimeWindow}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 Hours</SelectItem>
                    <SelectItem value="6">6 Hours</SelectItem>
                    <SelectItem value="12">12 Hours</SelectItem>
                    <SelectItem value="24">24 Hours</SelectItem>
                    <SelectItem value="72">3 Days</SelectItem>
                    <SelectItem value="168">7 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Radius:</span>
                <Select value={radius} onValueChange={setRadius}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 km</SelectItem>
                    <SelectItem value="5">5 km</SelectItem>
                    <SelectItem value="10">10 km</SelectItem>
                    <SelectItem value="20">20 km</SelectItem>
                    <SelectItem value="50">50 km</SelectItem>
                    <SelectItem value="100">100 km</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={queryTimeGrid}>
                Query Crowd Data
              </Button>
            </div>

            {timeGridResult && (
              <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Time Window: {timeGridResult.hours} hours</p>
                    <p className="font-medium">Radius: {timeGridResult.radiusKm} km</p>
                  </div>
                  <div>
                    <p>📱 App Users: {timeGridResult.appUsers}</p>
                    <p>📡 Bluetooth Devices: {timeGridResult.bluetoothDevices}</p>
                    <p>👥 Total: {timeGridResult.total}</p>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <p className="font-semibold text-lg text-orange-600">
                    Crowd Level: {getCrowdLevelFromTotal(timeGridResult.total)}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🔵 Live Crowd Calculator</CardTitle>
            <CardDescription>
              Total Crowd = (App Users × 1.0) + (Bluetooth Devices × 0.6)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Button onClick={calculateCrowd}>
                Calculate Total Crowd
              </Button>
            </div>

            {crowdResult?.calculation && (
              <CrowdBreakdown
                appUsers={appUserCount}
                bluetoothDevices={bluetoothCount}
                result={crowdResult}
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Planning Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Early Morning Visits",
                description: "Most temples are less crowded between 5-7 AM. Consider waking early for a peaceful darshan.",
                icon: "sunrise",
              },
              {
                title: "Avoid Peak Festivals",
                description: "Major festivals see 3-5x regular crowds. Plan alternative dates or expect long waits.",
                icon: "calendar",
              },
              {
                title: "Weekday Advantage",
                description: "Weekdays typically have 40% fewer visitors compared to weekends at most sites.",
                icon: "trend",
              },
            ].map((tip, index) => (
              <div key={index} className="p-4 rounded-lg bg-muted/50">
                <h4 className="font-semibold mb-2">{tip.title}</h4>
                <p className="text-sm text-muted-foreground">{tip.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
