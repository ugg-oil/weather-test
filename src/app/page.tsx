import WeatherDisplay from "@/components/WeatherDisplay";
import { getRandomCity } from "@/lib/cities";
import { getWeather } from "@/lib/weather";

export const dynamic = "force-dynamic";

export default async function Home() {
  const city = getRandomCity();
  const weather = await getWeather(city.latitude, city.longitude);

  return <WeatherDisplay city={city} weather={weather} />;
}
