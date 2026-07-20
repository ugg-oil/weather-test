import type { DailyForecast, WeatherData } from "@/types/weather";

type OWMCurrentResponse = {
  weather: { id: number; description: string }[];
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  wind: { speed: number };
  dt: number;
  timezone: number;
  sys: { sunrise: number; sunset: number };
};

type OWMForecastItem = {
  dt: number;
  main: { temp_min: number; temp_max: number };
  weather: { id: number }[];
  pop: number;
};

type OWMForecastResponse = {
  list: OWMForecastItem[];
};

type DayAccumulator = {
  tempMins: number[];
  tempMaxs: number[];
  pops: number[];
  weatherId: number;
  middayDistance: number;
};

const NETWORK_ERROR_CODES = new Set([
  "UND_ERR_CONNECT_TIMEOUT",
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "ENETUNREACH",
]);

export type WeatherErrorKind = "network" | "api" | "config";

const WEATHER_ERROR_PREFIX = "WEATHER_ERROR:";

export class WeatherError extends Error {
  readonly kind: WeatherErrorKind;

  constructor(message: string, kind: WeatherErrorKind) {
    super(`${WEATHER_ERROR_PREFIX}${kind}:${message}`);
    this.name = "WeatherError";
    this.kind = kind;
  }
}

export function parseWeatherError(error: Error): {
  kind: WeatherErrorKind | null;
  message: string;
} {
  const match = error.message.match(
    /^WEATHER_ERROR:(network|api|config):([\s\S]*)$/,
  );

  if (!match) {
    return { kind: null, message: error.message };
  }

  return {
    kind: match[1] as WeatherErrorKind,
    message: match[2],
  };
}

function getApiKey(): string {
  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
  if (!apiKey) {
    throw new WeatherError(
      "未配置 OPENWEATHER_API_KEY，请在 .env 文件中添加。",
      "config",
    );
  }
  return apiKey;
}

function isNetworkError(error: unknown): boolean {
  if (!(error instanceof TypeError) || error.message !== "fetch failed") {
    return false;
  }

  const cause = (error as Error & { cause?: { code?: string } }).cause;
  if (!cause?.code) {
    return true;
  }

  return NETWORK_ERROR_CODES.has(cause.code);
}

async function fetchWeather(
  url: string,
  options: RequestInit,
): Promise<Response> {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (isNetworkError(error)) {
      throw new WeatherError(
        "网络连接失败，无法访问天气服务。请检查网络连接后重试。",
        "network",
      );
    }

    throw new WeatherError(
      "获取天气数据时发生未知错误，请稍后重试。",
      "api",
    );
  }
}

function getLocalDateKey(unixSeconds: number, offsetSeconds: number): string {
  const local = new Date(unixSeconds * 1000 + offsetSeconds * 1000);
  const year = local.getUTCFullYear();
  const month = String(local.getUTCMonth() + 1).padStart(2, "0");
  const day = String(local.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function aggregateDailyForecast(
  list: OWMForecastItem[],
  offsetSeconds: number,
): DailyForecast[] {
  const days = new Map<string, DayAccumulator>();

  for (const item of list) {
    const dateKey = getLocalDateKey(item.dt, offsetSeconds);
    const localHour = new Date(item.dt * 1000 + offsetSeconds * 1000).getUTCHours();
    const middayDistance = Math.abs(localHour - 12);

    const existing = days.get(dateKey);
    if (!existing) {
      days.set(dateKey, {
        tempMins: [item.main.temp_min],
        tempMaxs: [item.main.temp_max],
        pops: [item.pop],
        weatherId: item.weather[0].id,
        middayDistance,
      });
      continue;
    }

    existing.tempMins.push(item.main.temp_min);
    existing.tempMaxs.push(item.main.temp_max);
    existing.pops.push(item.pop);

    if (middayDistance < existing.middayDistance) {
      existing.weatherId = item.weather[0].id;
      existing.middayDistance = middayDistance;
    }
  }

  return Array.from(days.entries()).map(([date, data]) => ({
    date,
    weatherCode: data.weatherId,
    tempMin: Math.min(...data.tempMins),
    tempMax: Math.max(...data.tempMaxs),
    precipitationProbability: Math.round(Math.max(...data.pops) * 100),
  }));
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export async function getWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherData> {
  const apiKey = getApiKey();
  const query = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    appid: apiKey,
    units: "metric",
  });

  const baseUrl = "https://api.openweathermap.org/data/2.5";
  const fetchOptions = { cache: "no-store" as const };

  const [currentRes, forecastRes] = await Promise.all([
    fetchWeather(`${baseUrl}/weather?${query}`, fetchOptions),
    fetchWeather(`${baseUrl}/forecast?${query}`, fetchOptions),
  ]);

  if (!currentRes.ok || !forecastRes.ok) {
    if (currentRes.status === 401 || forecastRes.status === 401) {
      throw new WeatherError(
        "API Key 无效，请检查 .env 中的 OPENWEATHER_API_KEY。",
        "config",
      );
    }

    throw new WeatherError(
      "天气服务暂时不可用，请稍后重试。",
      "api",
    );
  }

  const current: OWMCurrentResponse = await currentRes.json();
  const forecast: OWMForecastResponse = await forecastRes.json();
  const offset = current.timezone;
  const isDay =
    current.dt >= current.sys.sunrise && current.dt < current.sys.sunset;

  return {
    timezoneOffset: offset,
    current: {
      time: current.dt,
      temperature: current.main.temp,
      apparentTemperature: current.main.feels_like,
      humidity: current.main.humidity,
      windSpeed: Math.round(current.wind.speed * 3.6),
      weatherCode: current.weather[0].id,
      description: capitalize(current.weather[0].description),
      isDay,
    },
    daily: aggregateDailyForecast(forecast.list, offset),
  };
}

export function formatTimezoneOffset(offsetSeconds: number): string {
  const totalMinutes = Math.abs(offsetSeconds) / 60;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const sign = offsetSeconds >= 0 ? "+" : "-";

  if (minutes === 0) {
    return `UTC${sign}${hours}`;
  }

  return `UTC${sign}${hours}:${String(minutes).padStart(2, "0")}`;
}

export function getWeatherDescription(code: number): string {
  if (code >= 200 && code < 300) return "Thunderstorm";
  if (code >= 300 && code < 400) return "Drizzle";
  if (code >= 500 && code < 600) return "Rain";
  if (code >= 600 && code < 700) return "Snow";
  if (code === 701) return "Mist";
  if (code === 711) return "Smoke";
  if (code === 721) return "Haze";
  if (code === 731) return "Dust";
  if (code === 741) return "Fog";
  if (code === 751) return "Sand";
  if (code === 761) return "Dust";
  if (code === 762) return "Ash";
  if (code === 771) return "Squall";
  if (code === 781) return "Tornado";
  if (code === 800) return "Clear sky";
  if (code === 801) return "Few clouds";
  if (code === 802) return "Scattered clouds";
  if (code === 803) return "Broken clouds";
  if (code === 804) return "Overcast clouds";
  return "Unknown";
}

export function getWeatherEmoji(code: number, isDay = true): string {
  if (code >= 200 && code < 300) return "⛈️";
  if (code >= 300 && code < 400) return "🌧️";
  if (code >= 500 && code < 600) return "🌧️";
  if (code >= 600 && code < 700) return "❄️";
  if (code >= 700 && code < 800) return "🌫️";
  if (code === 800) return isDay ? "☀️" : "🌙";
  if (code === 801) return isDay ? "🌤️" : "☁️";
  if (code <= 804) return "☁️";
  return "🌤️";
}
