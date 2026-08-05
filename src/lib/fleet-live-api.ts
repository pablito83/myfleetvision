import type {
  Vehicle,
  VehicleStatus,
} from "@/lib/mock-data";

type VehicleCategory = Vehicle["category"];
type GpsSignal = Vehicle["gpsSignal"];

interface FleetLiveVehicle {
  id: string;
  registration: string;
  name: string;

  make?: string;
  model?: string;
  year?: number;
  category?: string;

  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverSafetyScore?: number;

  status: VehicleStatus;
  speed: number;
  heading: number;
  ignition: boolean;
  motion?: boolean;
  gpsSignal?: string;

  lat: number;
  lng: number;
  location: string;
  area?: string;

  fuelLevel?: number;
  fuelVolume?: number;
  tankCapacity?: number;
  odometerKm?: number;
  engineHours?: number;

  todayDistance?: number;
  tripDistance?: number;
  tripDuration?: number;

  batteryLevel?: number | null;
  powerVoltage?: number | null;
  rpm?: number | null;
  coolantTemperature?: number | null;
  satellites?: number | null;
  hdop?: number | null;
  accuracy?: number | null;

  lastUpdate?: string | null;
  lastUpdateSec: number;
}

interface FleetLiveResponse {
  success: boolean;
  vehicles: FleetLiveVehicle[];
}

const allowedCategories = new Set<VehicleCategory>([
  "Truck",
  "Pickup",
  "Van",
  "Bus",
  "Saloon",
  "Tanker",
  "Plant",
]);

function normaliseCategory(
  value: string | undefined,
): VehicleCategory {
  const candidate = String(value ?? "").trim();

  if (
    allowedCategories.has(
      candidate as VehicleCategory,
    )
  ) {
    return candidate as VehicleCategory;
  }

  const lower = candidate.toLowerCase();

  const aliases: Record<string, VehicleCategory> = {
    truck: "Truck",
    lorry: "Truck",
    pickup: "Pickup",
    van: "Van",
    minibus: "Bus",
    bus: "Bus",
    saloon: "Saloon",
    sedan: "Saloon",
    car: "Saloon",
    tanker: "Tanker",
    plant: "Plant",
    equipment: "Plant",
  };

  return aliases[lower] ?? "Truck";
}

function normaliseGpsSignal(
  value: string | undefined,
  status: VehicleStatus,
): GpsSignal {
  if (status === "offline") {
    return "weak";
  }

  const normalised =
    String(value ?? "").toLowerCase();

  if (
    normalised === "strong" ||
    normalised === "fair" ||
    normalised === "weak"
  ) {
    return normalised;
  }

  return "fair";
}

function secondsToDuration(
  seconds: number | undefined,
): string {
  const value = Number(seconds ?? 0);

  if (!Number.isFinite(value) || value <= 0) {
    return "0h 00m";
  }

  const totalMinutes = Math.floor(value / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

function buildTrail() {
  return [];
}

export async function fetchLiveVehicles(): Promise<Vehicle[]> {
  const response = await fetch("/api/fleet-live", {
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Fleet API returned ${response.status}`,
    );
  }

  const data =
    (await response.json()) as FleetLiveResponse;

  if (!data.success) {
    throw new Error(
      "Fleet API returned an unsuccessful response",
    );
  }

  if (!Array.isArray(data.vehicles)) {
    throw new Error(
      "Fleet API response did not contain vehicles",
    );
  }

  return data.vehicles.map((vehicle, index) => ({
    id: String(vehicle.id),

    registration:
      vehicle.registration ||
      `Vehicle ${vehicle.id}`,

    name:
      vehicle.name ||
      vehicle.registration ||
      `Vehicle ${vehicle.id}`,

    make:
      vehicle.make?.trim() ||
      "Unknown make",

    model:
      vehicle.model?.trim() ||
      "Unknown model",

    year:
      Number.isFinite(Number(vehicle.year)) &&
      Number(vehicle.year) > 1900
        ? Number(vehicle.year)
        : new Date().getFullYear(),

    category:
      normaliseCategory(vehicle.category),

    driverId:
      vehicle.driverId?.trim() ||
      null,

    driverName:
      vehicle.driverName?.trim() ||
      undefined,

    driverPhone:
      vehicle.driverPhone?.trim() ||
      undefined,

    driverSafetyScore:
      Number.isFinite(
        Number(vehicle.driverSafetyScore),
      )
        ? Number(vehicle.driverSafetyScore)
        : undefined,

    status: vehicle.status,

    speed:
      Math.max(
        0,
        Math.round(Number(vehicle.speed) || 0),
      ),

    heading:
      Math.round(
        Number(vehicle.heading) || 0,
      ) % 360,

    ignition:
      Boolean(vehicle.ignition),

    gpsSignal:
      normaliseGpsSignal(
        vehicle.gpsSignal,
        vehicle.status,
      ),

    location:
      vehicle.location?.trim() ||
      `${Number(vehicle.lat).toFixed(5)}, ${Number(
        vehicle.lng,
      ).toFixed(5)}`,

    area:
      vehicle.area?.trim() ||
      "",

    lat:
      Number(vehicle.lat),

    lng:
      Number(vehicle.lng),

    /*
     * x/y remain only for compatibility with older
     * mock components. Leaflet uses lat/lng.
     */
    x: 40 + (index % 5) * 8,
    y: 30 + Math.floor(index / 5) * 10,

    odometer:
      Math.max(
        0,
        Math.round(
          Number(vehicle.odometerKm) || 0,
        ),
      ),

    fuelLevel:
      Math.max(
        0,
        Math.min(
          100,
          Math.round(
            Number(vehicle.fuelLevel) || 0,
          ),
        ),
      ),

    tankSize:
      Math.max(
        0,
        Math.round(
          Number(vehicle.tankCapacity) || 0,
        ),
      ),

    todayDistance:
      Math.max(
        0,
        Math.round(
          (Number(vehicle.todayDistance) || 0) * 10,
        ) / 10,
      ),

    tripDuration:
      secondsToDuration(
        vehicle.tripDuration,
      ),

    lastUpdateSec:
      Math.max(
        0,
        Math.round(
          Number(vehicle.lastUpdateSec) || 0,
        ),
      ),

    nextServiceKm: 0,
    nextServiceDate: "",

    operational:
      vehicle.status === "offline"
        ? "Standby"
        : "Active",

    insuranceExpiry: "",
    inspectionExpiry: "",

    trail: buildTrail(),
  }));
}
