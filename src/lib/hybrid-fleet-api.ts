import type {
  Driver,
  FleetAlert,
  Geofence,
  Trip,
} from "@/lib/mock-data";

interface SnapshotResponse {
  success: boolean;
  generatedAt?: string;
  tracking?: {
    devices?: Array<Record<string, unknown>>;
    geofences?: Array<Record<string, unknown>>;
    trips?: Array<Record<string, unknown>>;
    events?: Array<Record<string, unknown>>;
  };
  business?: {
    drivers?: Array<Record<string, unknown>>;
  };
}

export interface HybridSnapshot {
  generatedAt: string;
  drivers: Driver[];
  trips: Trip[];
  alerts: FleetAlert[];
  geofences: Geofence[];
}

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

const number = (value: unknown) => {
  const candidate = Number(value);
  return Number.isFinite(candidate) ? candidate : 0;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

const duration = (milliseconds: unknown) => {
  const totalMinutes = Math.max(
    0,
    Math.round(number(milliseconds) / 60_000),
  );
  return `${Math.floor(totalMinutes / 60)}h ${String(
    totalMinutes % 60,
  ).padStart(2, "0")}m`;
};

const eventType = (
  value: unknown,
): FleetAlert["type"] => {
  const aliases: Record<string, FleetAlert["type"]> = {
    deviceoverspeed: "Speeding",
    geofenceenter: "Geofence entry",
    geofenceexit: "Geofence exit",
    devicestopped: "Prolonged idling",
    deviceoffline: "GPS offline",
    maintenance: "Maintenance overdue",
    alarm: "Unauthorized movement",
  };

  return aliases[text(value).toLowerCase()] ?? "Route deviation";
};

export async function fetchHybridSnapshot(
  fallbackDrivers: Driver[],
): Promise<HybridSnapshot> {
  const response = await fetch("/api/fleet-snapshot?hours=24", {
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Fleet snapshot API returned ${response.status}`);
  }

  const data = (await response.json()) as SnapshotResponse;
  if (!data.success || !data.tracking) {
    throw new Error("Fleet snapshot API returned an invalid response");
  }

  const devices = Array.isArray(data.tracking.devices)
    ? data.tracking.devices
    : [];
  const deviceNames = new Map(
    devices.map((device) => [
      text(device.id),
      text(device.name) || `Vehicle ${text(device.id)}`,
    ]),
  );

  const businessDrivers = Array.isArray(data.business?.drivers)
    ? data.business.drivers
    : [];

  const drivers = businessDrivers
    .map((record, index): Driver | null => {
      const name =
        text(record.name) ||
        text(record.fullName) ||
        text(record.driverName);
      if (!name) return null;

      const fallback = fallbackDrivers.find(
        (driver) =>
          driver.id === text(record.id) ||
          driver.name.toLowerCase() === name.toLowerCase(),
      );

      const dutyValue = text(record.duty);
      const duty: Driver["duty"] = [
        "On duty",
        "Off duty",
        "On leave",
        "Resting",
      ].includes(dutyValue)
        ? (dutyValue as Driver["duty"])
        : "Off duty";

      return {
        id: text(record.id) || fallback?.id || `driver-${index}`,
        name,
        initials: text(record.initials) || initials(name),
        phone: text(record.phone) || fallback?.phone || "",
        vehicleId:
          text(record.vehicleId) || fallback?.vehicleId || null,
        duty,
        safetyScore:
          number(record.safetyScore) || fallback?.safetyScore || 0,
        distanceMonth:
          number(record.distanceMonth) || fallback?.distanceMonth || 0,
        incidents:
          number(record.incidents) || fallback?.incidents || 0,
        licenceNo:
          text(record.licenceNo) || fallback?.licenceNo || "—",
        licenceExpiry:
          text(record.licenceExpiry) ||
          fallback?.licenceExpiry ||
          "—",
        lastTrip:
          text(record.lastTrip) || fallback?.lastTrip || "—",
        since: text(record.since) || fallback?.since || "—",
        rating: fallback?.rating ?? {
          speeding: 0,
          harshBraking: 0,
          idling: 0,
          nightDriving: 0,
        },
      };
    })
    .filter((driver): driver is Driver => driver !== null);

  const trips = (data.tracking.trips ?? []).map(
    (trip, index): Trip => ({
      id: `traccar-trip-${text(trip.deviceId)}-${text(
        trip.startTime,
      ) || index}`,
      vehicleId: text(trip.deviceId),
      driverId: text(trip.driverUniqueId),
      origin: text(trip.startAddress) || "Unknown origin",
      destination:
        text(trip.endAddress) || "Unknown destination",
      start: text(trip.startTime),
      end: text(trip.endTime),
      distance:
        Math.round((number(trip.distance) / 1000) * 10) / 10,
      duration: duration(trip.duration),
      maxSpeed: Math.round(number(trip.maxSpeed) * 1.852),
      avgSpeed: Math.round(number(trip.averageSpeed) * 1.852),
      stops: 0,
      status: "Completed",
    }),
  );

  const alerts = (data.tracking.events ?? []).map(
    (event, index): FleetAlert => {
      const deviceId = text(event.deviceId);
      const type = eventType(event.type);
      return {
        id: text(event.id) || `traccar-event-${index}`,
        type,
        severity:
          type === "GPS offline" ||
          type === "Unauthorized movement"
            ? "critical"
            : type === "Speeding" ||
                type === "Maintenance overdue"
              ? "warning"
              : "info",
        vehicleId: deviceId,
        driverId: null,
        detail: `${type} · ${
          deviceNames.get(deviceId) ?? "Unknown vehicle"
        }`,
        location: "See live tracking",
        time: text(event.eventTime),
        acknowledged: false,
      };
    },
  );

  const geofenceEvents = new Map<string, number>();
  (data.tracking.events ?? []).forEach((event) => {
    const id = text(event.geofenceId);
    if (id) geofenceEvents.set(id, (geofenceEvents.get(id) ?? 0) + 1);
  });

  const geofences = (data.tracking.geofences ?? []).map(
    (geofence, index): Geofence => {
      const attributes =
        typeof geofence.attributes === "object" &&
        geofence.attributes !== null
          ? (geofence.attributes as Record<string, unknown>)
          : {};
      const configuredType = text(attributes.type);
      const type: Geofence["type"] = [
        "Depot",
        "Customer site",
        "Restricted",
        "Corridor",
      ].includes(configuredType)
        ? (configuredType as Geofence["type"])
        : "Customer site";
      const id = text(geofence.id);

      return {
        id,
        name: text(geofence.name) || `Geofence ${id}`,
        type,
        area: text(geofence.description) || "Traccar geofence",
        radiusKm: number(attributes.radiusKm),
        vehiclesInside: 0,
        events24h: geofenceEvents.get(id) ?? 0,
        active: attributes.active !== false,
        x: 30 + (index % 4) * 15,
        y: 30 + Math.floor(index / 4) * 15,
        r: 8,
      };
    },
  );

  return {
    generatedAt: data.generatedAt || new Date().toISOString(),
    drivers,
    trips,
    alerts,
    geofences,
  };
}
