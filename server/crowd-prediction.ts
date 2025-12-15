import { db } from "./db";
import { crowdPredictions, pilgrimageSites } from "@shared/schema";
import { eq } from "drizzle-orm";

interface CrowdFactors {
  isWeekend: boolean;
  isHoliday: boolean;
  isFestival: boolean;
  month: number;
  weatherCondition: string;
  specialEvent?: string;
}

export async function predictCrowdLevel(
  siteId: string,
  date: Date
): Promise<{
  level: string;
  score: number;
  peakHours: string[];
  bestTimeToVisit: string;
  reasoning: string;
}> {
  // Get site information
  const site = await db.query.pilgrimageSites.findFirst({
    where: eq(pilgrimageSites.id, siteId),
  });

  if (!site) {
    throw new Error("Site not found");
  }

  const factors = analyzeDateFactors(date, site);
  const crowdScore = calculateCrowdScore(factors, site);
  const level = getCrowdLevel(crowdScore);
  const peakHours = getPeakHours(factors, site);
  const bestTime = getBestVisitTime(factors, peakHours);

  return {
    level,
    score: crowdScore,
    peakHours,
    bestTimeToVisit: bestTime,
    reasoning: generateReasoning(factors, site, crowdScore),
  };
}

function analyzeDateFactors(date: Date, site: any): CrowdFactors {
  const dayOfWeek = date.getDay();
  const month = date.getMonth() + 1;

  // Check if weekend
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Major Indian holidays (simplified)
  const holidays = [
    { month: 1, day: 26 }, // Republic Day
    { month: 3, day: 8 }, // Maha Shivaratri (varies)
    { month: 8, day: 15 }, // Independence Day
    { month: 10, day: 2 }, // Gandhi Jayanti
    { month: 10, day: 24 }, // Dussehra (varies)
    { month: 11, day: 12 }, // Diwali (varies)
  ];

  const isHoliday = holidays.some(
    (h) => h.month === month && Math.abs(h.day - date.getDate()) <= 2
  );

  // Check if festival season for this site
  const popularFestivals = site.popularFestivals
    ? JSON.parse(site.popularFestivals)
    : [];
  const isFestival = popularFestivals.some((f: string) =>
    f.toLowerCase().includes(getMonthName(month).toLowerCase())
  );

  return {
    isWeekend,
    isHoliday,
    isFestival,
    month,
    weatherCondition: getWeatherForMonth(month, site.state),
  };
}

function calculateCrowdScore(factors: CrowdFactors, site: any): number {
  let score = 50; // Base score

  if (factors.isWeekend) score += 20;
  if (factors.isHoliday) score += 25;
  if (factors.isFestival) score += 30;

  // Peak pilgrimage months (varies by site)
  const peakMonths = getPeakMonths(site.category, site.state);
  if (peakMonths.includes(factors.month)) {
    score += 15;
  }

  // Weather impact
  if (factors.weatherCondition === "favorable") {
    score += 10;
  } else if (factors.weatherCondition === "harsh") {
    score -= 20;
  }

  // Char Dham specific (May-June, Sep-Oct are peak)
  if (site.category === "Char Dham") {
    if ([5, 6, 9, 10].includes(factors.month)) {
      score += 20;
    }
  }

  return Math.max(0, Math.min(100, score));
}

function getCrowdLevel(score: number): string {
  if (score >= 80) return "Very High";
  if (score >= 60) return "High";
  if (score >= 40) return "Moderate";
  if (score >= 20) return "Low";
  return "Very Low";
}

function getPeakHours(factors: CrowdFactors, site: any): string[] {
  // Most temples have peak hours during morning and evening aarti
  const baseHours = ["6:00-8:00 AM", "6:00-8:00 PM"];

  if (factors.isWeekend || factors.isHoliday) {
    return ["5:00-10:00 AM", "4:00-9:00 PM"];
  }

  return baseHours;
}

function getBestVisitTime(factors: CrowdFactors, peakHours: string[]): string {
  if (factors.isWeekend || factors.isHoliday) {
    return "Early morning (4:00-5:00 AM) or late afternoon (2:00-4:00 PM)";
  }
  return "Weekday mornings (8:00-11:00 AM) or afternoons (2:00-5:00 PM)";
}

function generateReasoning(
  factors: CrowdFactors,
  site: any,
  score: number
): string {
  const reasons = [];

  if (factors.isWeekend) reasons.push("Weekend increases visitor traffic");
  if (factors.isHoliday) reasons.push("National/religious holiday attracts more pilgrims");
  if (factors.isFestival) reasons.push("Festival season at this site");
  if (score >= 60) reasons.push("Peak pilgrimage season");

  return reasons.join(". ") + ".";
}

function getPeakMonths(category: string, state: string): number[] {
  // Char Dham: May-June, Sep-Oct
  if (category === "Char Dham") return [5, 6, 9, 10];

  // South Indian temples: Oct-Mar
  if (["Tamil Nadu", "Kerala", "Karnataka", "Andhra Pradesh"].includes(state)) {
    return [10, 11, 12, 1, 2, 3];
  }

  // North Indian temples: Oct-Mar (avoid summer heat)
  return [10, 11, 12, 1, 2, 3];
}

function getWeatherForMonth(month: number, state: string): string {
  // Summer months (Apr-Jun)
  if ([4, 5, 6].includes(month)) {
    if (["Uttarakhand", "Himachal Pradesh", "Jammu and Kashmir"].includes(state)) {
      return "favorable"; // Pleasant in mountains
    }
    return "harsh"; // Hot in plains
  }

  // Monsoon (Jul-Sep)
  if ([7, 8, 9].includes(month)) return "challenging";

  // Winter (Oct-Mar)
  return "favorable";
}

function getMonthName(month: number): string {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return months[month - 1] || "";
}

