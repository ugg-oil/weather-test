export type CurrentWeather = {
  time: number;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
  isDay: boolean;
};

export type DailyForecast = {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number;
};

export type WeatherData = {
  timezoneOffset: number;
  current: CurrentWeather;
  daily: DailyForecast[];
};
