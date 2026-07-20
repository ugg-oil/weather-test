export type City = {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
};

export const cities: City[] = [
  { name: "Beijing", country: "China", latitude: 39.9042, longitude: 116.4074 },
  { name: "Shanghai", country: "China", latitude: 31.2304, longitude: 121.4737 },
  { name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503 },
  { name: "Seoul", country: "South Korea", latitude: 37.5665, longitude: 126.978 },
  { name: "Singapore", country: "Singapore", latitude: 1.3521, longitude: 103.8198 },
  { name: "Sydney", country: "Australia", latitude: -33.8688, longitude: 151.2093 },
  { name: "Paris", country: "France", latitude: 48.8566, longitude: 2.3522 },
  { name: "London", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278 },
  { name: "Berlin", country: "Germany", latitude: 52.52, longitude: 13.405 },
  { name: "Rome", country: "Italy", latitude: 41.9028, longitude: 12.4964 },
  { name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 },
  { name: "Los Angeles", country: "United States", latitude: 34.0522, longitude: -118.2437 },
  { name: "San Francisco", country: "United States", latitude: 37.7749, longitude: -122.4194 },
  { name: "Toronto", country: "Canada", latitude: 43.6532, longitude: -79.3832 },
  { name: "Mexico City", country: "Mexico", latitude: 19.4326, longitude: -99.1332 },
  { name: "São Paulo", country: "Brazil", latitude: -23.5505, longitude: -46.6333 },
  { name: "Buenos Aires", country: "Argentina", latitude: -34.6037, longitude: -58.3816 },
  { name: "Cairo", country: "Egypt", latitude: 30.0444, longitude: 31.2357 },
  { name: "Cape Town", country: "South Africa", latitude: -33.9249, longitude: 18.4241 },
  { name: "Dubai", country: "United Arab Emirates", latitude: 25.2048, longitude: 55.2708 },
  { name: "Istanbul", country: "Turkey", latitude: 41.0082, longitude: 28.9784 },
  { name: "Moscow", country: "Russia", latitude: 55.7558, longitude: 37.6173 },
  { name: "Bangkok", country: "Thailand", latitude: 13.7563, longitude: 100.5018 },
  { name: "Hanoi", country: "Vietnam", latitude: 21.0278, longitude: 105.8342 },
  { name: "Jakarta", country: "Indonesia", latitude: -6.2088, longitude: 106.8456 },
  { name: "Kuala Lumpur", country: "Malaysia", latitude: 3.139, longitude: 101.6869 },
  { name: "Mumbai", country: "India", latitude: 19.076, longitude: 72.8777 },
  { name: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.209 },
  { name: "Reykjavik", country: "Iceland", latitude: 64.1466, longitude: -21.9426 },
  { name: "Auckland", country: "New Zealand", latitude: -36.8485, longitude: 174.7633 },
];

export function getRandomCity(): City {
  return cities[Math.floor(Math.random() * cities.length)];
}
