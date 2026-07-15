import { CrimeLocation } from '../models/crime-location.model';
import { Location } from '../models/location.model';
import { LocationHistory } from '../models/location-history.model';
import { Suspect } from '../models/suspect.model';

interface RoutePoint {
  readonly latitude: number;
  readonly longitude: number;
  readonly area: string;
  readonly city: string;
}

interface DailyRouteDefinition {
  readonly suspectId: string;
  readonly date: string;
  readonly startHour: number;
  readonly startMinute: number;
  readonly route: readonly RoutePoint[];
}

/** Four active investigation subjects used by dashboard and map modules. */
export const MOCK_SUSPECTS: readonly Suspect[] = [
  {
    id: 'sus-001',
    name: 'Vipin Shukla',
    mobile: '9876543210',
    imageUrl: 'assets/images/suspects/vipin-shukla.jpg',
    status: 'wanted',
    age: 34,
    vehicleNumber: 'MH12AB1234',
    occupation: 'Sales representative'
  },
  {
    id: 'sus-002',
    name: 'Nitin Sharma',
    mobile: '9988776655',
    imageUrl: 'assets/images/suspects/nitin-sharma.jpg',
    status: 'active',
    age: 31,
    vehicleNumber: 'MH14PQ4587',
    occupation: 'Logistics coordinator'
  },
  {
    id: 'sus-003',
    name: 'Ganesh Patil',
    mobile: '9123456780',
    imageUrl: 'assets/images/suspects/ganesh-patil.jpg',
    status: 'active',
    age: 42,
    vehicleNumber: 'MH13RT7412',
    occupation: 'Accounts executive'
  },
  {
    id: 'sus-004',
    name: 'Saurabh Verma',
    mobile: '9876501234',
    imageUrl: 'assets/images/suspects/saurabh-verma.jpg',
    status: 'wanted',
    age: 29,
    vehicleNumber: 'MH12ZX5544',
    occupation: 'Self-employed'
  }
];

/** The active crime zone: a 300 m radius around Axis Bank, Katraj. */
export const MOCK_CRIME_LOCATIONS: readonly CrimeLocation[] = [
  {
    id: 'crime-001',
    title: 'Axis Bank Katraj',
    latitude: 18.4561,
    longitude: 73.8587,
    radius: 300,
    crimeType: 'Burglary',
    severity: 'high',
    crimeTime: '2026-07-12T23:50:00+05:30'
  }
];

const INVESTIGATION_DAYS = [
  '2026-07-09',
  '2026-07-10',
  '2026-07-11',
  '2026-07-12',
  '2026-07-13',
  '2026-07-14',
  '2026-07-15'
] as const;

const VIPIN_NORMAL_ROUTE: readonly RoutePoint[] = [
  point(18.5008, 73.8567, 'Kondhwa', 'Pune'),
  point(18.4938, 73.8612, 'Bibwewadi', 'Pune'),
  point(18.4846, 73.8662, 'Market Yard', 'Pune'),
  point(18.4750, 73.8623, 'Padmavati', 'Pune'),
  point(18.4681, 73.8571, 'Balaji Nagar', 'Pune'),
  point(18.4703, 73.8514, 'Dhankawadi', 'Pune'),
  point(18.4779, 73.8492, 'Sahakar Nagar', 'Pune'),
  point(18.4849, 73.8536, 'Mukund Nagar', 'Pune'),
  point(18.4931, 73.8552, 'Bibwewadi', 'Pune'),
  point(18.5008, 73.8567, 'Kondhwa', 'Pune')
];

// 14 July: Vipin enters and lingers at Axis Bank Katraj around midnight.
const VIPIN_AXIS_BANK_ROUTE: readonly RoutePoint[] = [
  point(18.4779, 73.8492, 'Sahakar Nagar', 'Pune'),
  point(18.4703, 73.8514, 'Dhankawadi', 'Pune'),
  point(18.4639, 73.8555, 'Katraj', 'Pune'),
  point(18.4589, 73.8574, 'Katraj', 'Pune'),
  point(18.4566, 73.8582, 'Katraj', 'Pune'),
  point(18.4561, 73.8587, 'Axis Bank, Katraj', 'Pune'),
  point(18.4561, 73.8587, 'Axis Bank, Katraj', 'Pune'),
  point(18.4563, 73.8585, 'Axis Bank, Katraj', 'Pune'),
  point(18.4591, 73.8572, 'Katraj', 'Pune'),
  point(18.4658, 73.8541, 'Katraj', 'Pune')
];

const NITIN_NORMAL_ROUTE: readonly RoutePoint[] = [
  point(18.5667, 73.7755, 'Aundh', 'Pune'),
  point(18.5708, 73.7778, 'Aundh Road', 'Pune'),
  point(18.5787, 73.7825, 'Khadki', 'Pune'),
  point(18.5857, 73.7894, 'Bopodi', 'Pune'),
  point(18.5921, 73.7960, 'Pune University', 'Pune'),
  point(18.5857, 73.7894, 'Bopodi', 'Pune'),
  point(18.5787, 73.7825, 'Khadki', 'Pune'),
  point(18.5708, 73.7778, 'Aundh Road', 'Pune'),
  point(18.5667, 73.7755, 'Aundh', 'Pune'),
  point(18.5663, 73.7752, 'Aundh', 'Pune')
];

// 12 July: route passes approximately 450 m east of the 250 m crime radius, without entering it.
const NITIN_NEAR_CRIME_ZONE_ROUTE: readonly RoutePoint[] = [
  point(18.4790, 73.8741, 'Bibwewadi', 'Pune'),
  point(18.4722, 73.8713, 'Bibwewadi', 'Pune'),
  point(18.4650, 73.8682, 'Katraj Road', 'Pune'),
  point(18.4597, 73.8642, 'Katraj Road', 'Pune'),
  point(18.4566, 73.8629, 'Katraj Road', 'Pune'),
  point(18.4539, 73.8628, 'Katraj Road', 'Pune'),
  point(18.4562, 73.8630, 'Katraj Road', 'Pune'),
  point(18.4621, 73.8651, 'Katraj Road', 'Pune'),
  point(18.4700, 73.8698, 'Bibwewadi', 'Pune'),
  point(18.4790, 73.8741, 'Bibwewadi', 'Pune')
];

// Ganesh follows a consistent home-to-office and return pattern all week.
const GANESH_OFFICE_ROUTE: readonly RoutePoint[] = [
  point(18.5244, 73.8532, 'Parvati', 'Pune'),
  point(18.5230, 73.8609, 'Swargate', 'Pune'),
  point(18.5201, 73.8664, 'Swargate', 'Pune'),
  point(18.5168, 73.8726, 'Camp', 'Pune'),
  point(18.5121, 73.8777, 'Pune Camp', 'Pune'),
  point(18.5121, 73.8777, 'Pune Camp', 'Pune'),
  point(18.5168, 73.8726, 'Camp', 'Pune'),
  point(18.5201, 73.8664, 'Swargate', 'Pune'),
  point(18.5230, 73.8609, 'Swargate', 'Pune'),
  point(18.5244, 73.8532, 'Parvati', 'Pune')
];

const SAURABH_NORMAL_ROUTE: readonly RoutePoint[] = [
  point(18.5286, 73.8477, 'Parvati', 'Pune'),
  point(18.5207, 73.8495, 'Sahakar Nagar', 'Pune'),
  point(18.5128, 73.8510, 'Mukund Nagar', 'Pune'),
  point(18.5051, 73.8535, 'Bibwewadi', 'Pune'),
  point(18.4981, 73.8562, 'Bibwewadi', 'Pune'),
  point(18.5051, 73.8535, 'Bibwewadi', 'Pune'),
  point(18.5128, 73.8510, 'Mukund Nagar', 'Pune'),
  point(18.5207, 73.8495, 'Sahakar Nagar', 'Pune'),
  point(18.5286, 73.8477, 'Parvati', 'Pune'),
  point(18.5290, 73.8478, 'Parvati', 'Pune')
];

// Saurabh makes repeated, prolonged entries into the crime zone on three evenings.
const SAURABH_SUSPICIOUS_ROUTE: readonly RoutePoint[] = [
  point(18.4770, 73.8497, 'Sahakar Nagar', 'Pune'),
  point(18.4690, 73.8524, 'Dhankawadi', 'Pune'),
  point(18.4614, 73.8559, 'Katraj', 'Pune'),
  point(18.4562, 73.8574, 'Katraj', 'Pune'),
  point(18.4534, 73.8585, 'Katraj Commercial Area', 'Pune'),
  point(18.4531, 73.8586, 'Katraj Commercial Area', 'Pune'),
  point(18.4533, 73.8587, 'Katraj Commercial Area', 'Pune'),
  point(18.4562, 73.8574, 'Katraj', 'Pune'),
  point(18.4614, 73.8559, 'Katraj', 'Pune'),
  point(18.4690, 73.8524, 'Dhankawadi', 'Pune')
];

const DAILY_ROUTES: readonly DailyRouteDefinition[] = INVESTIGATION_DAYS.flatMap((date, index) => [
  {
    suspectId: 'sus-001',
    date,
    startHour: date === '2026-07-14' ? 21 : 8,
    startMinute: date === '2026-07-14' ? 45 : 15,
    route: date === '2026-07-14' ? VIPIN_AXIS_BANK_ROUTE : offsetRoute(VIPIN_NORMAL_ROUTE, index)
  },
  {
    suspectId: 'sus-002',
    date,
    startHour: 8,
    startMinute: 5,
    route: date === '2026-07-12' ? NITIN_NEAR_CRIME_ZONE_ROUTE : offsetRoute(NITIN_NORMAL_ROUTE, index)
  },
  {
    suspectId: 'sus-003',
    date,
    startHour: 8,
    startMinute: 30,
    route: offsetRoute(GANESH_OFFICE_ROUTE, index)
  },
  {
    suspectId: 'sus-004',
    date,
    startHour: [ '2026-07-10', '2026-07-12', '2026-07-14' ].includes(date) ? 21 : 9,
    startMinute: 10,
    route: [ '2026-07-10', '2026-07-12', '2026-07-14' ].includes(date)
      ? SAURABH_SUSPICIOUS_ROUTE
      : offsetRoute(SAURABH_NORMAL_ROUTE, index)
  }
]);

/**
 * Seven days × four suspects × ten points = 280 GPS observations.
 * Individual daily routes intentionally contain 10 points, within the 10–15 point requirement.
 */
export const MOCK_LOCATION_HISTORY: readonly LocationHistory[] = DAILY_ROUTES.flatMap((definition) =>
  definition.route.map((routePoint, index) => ({
    id: `${definition.suspectId}-${definition.date}-${String(index + 1).padStart(2, '0')}`,
    suspectId: definition.suspectId,
    latitude: routePoint.latitude,
    longitude: routePoint.longitude,
    timestamp: toTimestamp(definition.date, definition.startHour, definition.startMinute + index * 20),
    area: routePoint.area,
    city: routePoint.city
  }))
);

/** Compatibility data for the existing location service; map modules should use MOCK_LOCATION_HISTORY. */
export const MOCK_LOCATIONS: readonly Location[] = MOCK_LOCATION_HISTORY.map((location) => ({
  id: location.id,
  suspectId: location.suspectId,
  latitude: location.latitude,
  longitude: location.longitude,
  observedAt: location.timestamp,
  source: 'cctv',
  confidence: 0.9,
  address: `${location.area}, ${location.city}`
}));

function point(latitude: number, longitude: number, area: string, city: string): RoutePoint {
  return { latitude, longitude, area, city };
}

function offsetRoute(route: readonly RoutePoint[], dayIndex: number): readonly RoutePoint[] {
  const offset = dayIndex * 0.00003;
  return route.map((routePoint) => ({
    ...routePoint,
    latitude: Number((routePoint.latitude + offset).toFixed(6)),
    longitude: Number((routePoint.longitude - offset).toFixed(6))
  }));
}

function toTimestamp(date: string, hour: number, minute: number): string {
  const midnightIst = new Date(`${date}T00:00:00+05:30`).getTime();
  return new Date(midnightIst + (hour * 60 + minute) * 60_000).toISOString();
}
