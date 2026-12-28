export interface City {
  name: string;
  lat: number;
  lon: number;
}

export const cityList: City[] = [
  { name: 'Tokyo', lat: 35.6764, lon: 139.65 },
  { name: 'Paris', lat: 48.8566, lon: 2.3522 },
  { name: 'New York', lat: 40.7128, lon: -74.006 },
  { name: 'Istanbul', lat: 41.0082, lon: 28.9784 },
  { name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729 },
  { name: 'Moscow', lat: 55.7558, lon: 37.6173 },
  { name: 'Beijing', lat: 39.9042, lon: 116.4074 },
  { name: 'London', lat: 51.5074, lon: -0.1278 },
  { name: 'Cape Town', lat: -33.9249, lon: 18.4241 },
  { name: 'Nairobi', lat: -1.2921, lon: 36.8219 },
  { name: 'Dubai', lat: 25.2048, lon: 55.2708 },
  { name: 'Mumbai', lat: 19.076, lon: 72.8777 },
  { name: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { name: 'Sydney', lat: -33.8688, lon: 151.2093 },
  { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
  { name: 'Mexico City', lat: 19.4326, lon: -99.1332 },
  { name: 'Lima', lat: -12.0464, lon: -77.0428 },
  { name: 'Reykjavík', lat: 64.1466, lon: -21.9426 },
  { name: 'Dakar', lat: 14.7167, lon: -17.4677 },
  { name: 'Madrid', lat: 40.4168, lon: -3.7038 },
];

export function sameStation(a: City, b: City) {
  return a.lat === b.lat && a.lon === b.lon;
}
