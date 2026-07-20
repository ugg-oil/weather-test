import type { City } from "@/lib/cities";
import {
  formatTimezoneOffset,
  getWeatherEmoji,
} from "@/lib/weather";
import type { WeatherData } from "@/types/weather";
import RefreshButton from "./RefreshButton";

type Props = {
  city: City;
  weather: WeatherData;
};

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatTime(unixSeconds: number, offsetSeconds: number): string {
  const local = new Date(unixSeconds * 1000 + offsetSeconds * 1000);
  return local.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export default function WeatherDisplay({ city, weather }: Props) {
  const { current, daily, timezoneOffset } = weather;
  const emoji = getWeatherEmoji(current.weatherCode, current.isDay);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
      <div className="pointer-events-none absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[32rem] w-[32rem] rounded-full bg-indigo-500/15 blur-3xl" />

      <main className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-10 py-10">
        <header className="mb-10 flex items-end justify-between border-b border-white/10 pb-8 text-white">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300/80">
              Random Weather
            </p>
            <h1 className="mt-3 text-5xl font-bold tracking-tight">{city.name}</h1>
            <p className="mt-2 text-xl text-white/70">{city.country}</p>
          </div>
          <RefreshButton />
        </header>

        <div className="grid flex-1 grid-cols-12 gap-8">
          <section className="col-span-5 rounded-3xl bg-white/10 p-10 text-white shadow-2xl backdrop-blur-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xl text-white/80">{current.description}</p>
                <p className="mt-3 text-[7rem] font-extralight leading-none tracking-tighter">
                  {Math.round(current.temperature)}°
                </p>
                <p className="mt-4 text-base text-white/60">
                  Feels like {Math.round(current.apparentTemperature)}° · Updated at{" "}
                  {formatTime(current.time, timezoneOffset)}
                </p>
              </div>
              <span className="text-8xl" role="img" aria-label={current.description}>
                {emoji}
              </span>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-white/15 pt-8">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/50">
                  Humidity
                </p>
                <p className="mt-2 text-2xl font-medium">{current.humidity}%</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-white/50">
                  Wind
                </p>
                <p className="mt-2 text-2xl font-medium">
                  {current.windSpeed} km/h
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-white/50">
                  Timezone
                </p>
                <p className="mt-2 truncate text-2xl font-medium">
                  {formatTimezoneOffset(timezoneOffset)}
                </p>
              </div>
            </div>
          </section>

          <section className="col-span-7 rounded-3xl bg-white/10 p-8 backdrop-blur-md">
            <h2 className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-white/60">
              5-Day Forecast
            </h2>

            <div className="mb-4 grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 text-xs font-medium uppercase tracking-wider text-white/40">
              <span>Day</span>
              <span className="w-12 text-center">Condition</span>
              <span className="w-20 text-right">Rain</span>
              <span className="w-32 text-right">Low / High</span>
            </div>

            <ul className="space-y-2">
              {daily.map((day) => (
                <li
                  key={day.date}
                  className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 rounded-2xl bg-white/8 px-5 py-4 text-white transition hover:bg-white/12"
                >
                  <span className="text-base font-medium">
                    {formatDate(day.date)}
                  </span>
                  <span className="w-12 text-center text-2xl" aria-hidden>
                    {getWeatherEmoji(day.weatherCode)}
                  </span>
                  <span className="w-20 text-right text-sm text-sky-200/80">
                    {day.precipitationProbability}%
                  </span>
                  <span className="w-32 text-right text-base font-medium">
                    <span className="text-white/60">
                      {Math.round(day.tempMin)}°
                    </span>
                    {" / "}
                    <span>{Math.round(day.tempMax)}°</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="mt-10 text-center text-sm text-white/40">
          Data provided by{" "}
          <a
            href="https://openweathermap.org"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white/70"
          >
            OpenWeatherMap
          </a>
        </footer>
      </main>
    </div>
  );
}
