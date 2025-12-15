import axios from "axios";

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY?.trim();
const BASE_URL = "https://api.openweathermap.org/data/2.5";

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
  description: string;
  icon: string;
  forecast?: ForecastDay[];
}

export interface ForecastDay {
  date: string;
  high: number;
  low: number;
  condition: string;
  description: string;
  icon: string;
}

export async function getWeatherByLocation(
  location: string
): Promise<WeatherData | null> {
  if (!OPENWEATHER_API_KEY) {
    console.warn("OPENWEATHER_API_KEY not set");
    return null;
  }

  try {
    // Get current weather
    const currentResponse = await axios.get(`${BASE_URL}/weather`, {
      params: {
        q: location,
        appid: OPENWEATHER_API_KEY,
        units: "metric",
      },
    });

    const current = currentResponse.data;

    // Get forecast
    const forecastResponse = await axios.get(`${BASE_URL}/forecast`, {
      params: {
        q: location,
        appid: OPENWEATHER_API_KEY,
        units: "metric",
        cnt: 8, // 24 hours (3-hour intervals)
      },
    });

    const forecast = forecastResponse.data;

    return {
      location: current.name,
      temperature: Math.round(current.main.temp),
      condition: current.weather[0].main,
      humidity: current.main.humidity,
      windSpeed: current.wind.speed,
      feelsLike: Math.round(current.main.feels_like),
      description: current.weather[0].description,
      icon: current.weather[0].icon,
      forecast: parseForecast(forecast.list),
    };
  } catch (error) {
    console.error("Weather API error:", error);
    return null;
  }
}

export async function getWeatherByCoordinates(
  lat: number,
  lon: number
): Promise<WeatherData | null> {
  if (!OPENWEATHER_API_KEY) {
    console.warn("OPENWEATHER_API_KEY not set");
    return null;
  }

  try {
    const currentResponse = await axios.get(`${BASE_URL}/weather`, {
      params: {
        lat,
        lon,
        appid: OPENWEATHER_API_KEY,
        units: "metric",
      },
    });

    const current = currentResponse.data;

    const forecastResponse = await axios.get(`${BASE_URL}/forecast`, {
      params: {
        lat,
        lon,
        appid: OPENWEATHER_API_KEY,
        units: "metric",
        cnt: 8,
      },
    });

    const forecast = forecastResponse.data;

    return {
      location: current.name,
      temperature: Math.round(current.main.temp),
      condition: current.weather[0].main,
      humidity: current.main.humidity,
      windSpeed: current.wind.speed,
      feelsLike: Math.round(current.main.feels_like),
      description: current.weather[0].description,
      icon: current.weather[0].icon,
      forecast: parseForecast(forecast.list),
    };
  } catch (error) {
    console.error("Weather API error:", error);
    return null;
  }
}

function parseForecast(forecastList: any[]): ForecastDay[] {
  const dailyForecasts: Map<string, any> = new Map();

  forecastList.forEach((item) => {
    const date = new Date(item.dt * 1000).toISOString().split("T")[0];

    if (!dailyForecasts.has(date)) {
      dailyForecasts.set(date, {
        date,
        high: item.main.temp_max,
        low: item.main.temp_min,
        condition: item.weather[0].main,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
      });
    } else {
      const existing = dailyForecasts.get(date);
      existing.high = Math.max(existing.high, item.main.temp_max);
      existing.low = Math.min(existing.low, item.main.temp_min);
    }
  });

  return Array.from(dailyForecasts.values()).map((day) => ({
    ...day,
    high: Math.round(day.high),
    low: Math.round(day.low),
  }));
}

export async function getWeatherForPilgrimageSite(
  siteName: string,
  lat?: number,
  lon?: number
): Promise<WeatherData | null> {
  if (lat && lon) {
    return getWeatherByCoordinates(lat, lon);
  }
  return getWeatherByLocation(siteName);
}

