import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { fetchLiveVehicles } from "@/lib/fleet-live-api";
import { fetchHybridSnapshot } from "@/lib/hybrid-fleet-api";

import {
  alerts as seedAlerts,
  drivers as seedDrivers,
  fuelEntries as seedFuel,
  geofences as seedGeofences,
  maintenance as seedMaintenance,
  organisations,
  trips as seedTrips,
  vehicles as seedVehicles,
  type Driver,
  type FleetAlert,
  type FuelEntry,
  type Geofence,
  type MaintenanceRecord,
  type Trip,
  type Vehicle,
} from "@/lib/mock-data";

export type AlertStatus = "Open" | "Acknowledged" | "Assigned" | "Resolved";

export interface StoreAlert extends FleetAlert {
  status: AlertStatus;
  assignee: string | null;
  notes: string[];
}

interface FleetState {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  alerts: StoreAlert[];
  fuel: FuelEntry[];
  maintenance: MaintenanceRecord[];
  geofences: Geofence[];
  organisationId: string;
  dataStatus: "loading" | "live" | "partial" | "stale" | "mock";
  lastSyncedAt: string | null;
  dataError: string | null;
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

const initialState = (): FleetState => ({
  vehicles: clone(seedVehicles),
  drivers: clone(seedDrivers),
  trips: clone(seedTrips),
  alerts: clone(seedAlerts).map((a) => ({
    ...a,
    status: (a.acknowledged ? "Acknowledged" : "Open") as AlertStatus,
    assignee: null,
    notes: [] as string[],
  })),
  fuel: clone(seedFuel),
  maintenance: clone(seedMaintenance),
  geofences: clone(seedGeofences),
  organisationId: organisations[0].id,
  dataStatus: "loading",
  lastSyncedAt: null,
  dataError: null,
});

interface FleetActions {
  addVehicle: (v: Partial<Vehicle> & { registration: string }) => Vehicle;
  addDriver: (d: Partial<Driver> & { name: string }) => Driver;
  assignDriver: (vehicleId: string, driverId: string | null) => void;
  setVehicleOperational: (vehicleId: string, state: Vehicle["operational"]) => void;
  addFuelEntry: (f: Omit<FuelEntry, "id">) => FuelEntry;
  scheduleService: (m: Omit<MaintenanceRecord, "id">) => MaintenanceRecord;
  setMaintenanceStatus: (id: string, status: MaintenanceRecord["status"]) => void;
  addGeofence: (g: Omit<Geofence, "id">) => Geofence;
  toggleGeofence: (id: string) => void;
  deleteGeofence: (id: string) => void;
  setAlertStatus: (id: string, status: AlertStatus, assignee?: string | null) => void;
  addAlertNote: (id: string, note: string) => void;
  setOrganisation: (id: string) => void;
  refreshHybridData: () => Promise<void>;
  reset: () => void;
}

type FleetContextValue = FleetState & FleetActions;

const FleetContext = createContext<FleetContextValue | null>(null);

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;

export function FleetProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FleetState>(initialState);

  const refreshHybridData = useCallback(async () => {
    const results = await Promise.allSettled([
      fetchLiveVehicles(),
      fetchHybridSnapshot(seedDrivers),
    ]);

    setState((current) => {
      const liveVehicles =
        results[0].status === "fulfilled"
          ? results[0].value
          : null;
      const snapshot =
        results[1].status === "fulfilled"
          ? results[1].value
          : null;

      if (!liveVehicles && !snapshot) {
        return {
          ...current,
          dataStatus:
            current.lastSyncedAt === null ? "mock" : "stale",
          dataError:
            "Live fleet data is temporarily unavailable.",
        };
      }

      const vehicles = liveVehicles
        ? liveVehicles.map((vehicle) => {
            const previous = current.vehicles.find(
              (item) =>
                item.id === vehicle.id ||
                item.registration === vehicle.registration,
            );
            return previous
              ? {
                  ...previous,
                  ...vehicle,
                  nextServiceKm: previous.nextServiceKm,
                  nextServiceDate: previous.nextServiceDate,
                  operational: previous.operational,
                  insuranceExpiry: previous.insuranceExpiry,
                  inspectionExpiry: previous.inspectionExpiry,
                }
              : vehicle;
          })
        : current.vehicles;

      return {
        ...current,
        vehicles,
        drivers:
          snapshot && snapshot.drivers.length > 0
            ? snapshot.drivers
            : current.drivers,
        trips: snapshot ? snapshot.trips : current.trips,
        alerts: snapshot
          ? snapshot.alerts.map((alert) => {
              const previous = current.alerts.find(
                (item) => item.id === alert.id,
              );
              return {
                ...alert,
                status: previous?.status ?? "Open",
                assignee: previous?.assignee ?? null,
                notes: previous?.notes ?? [],
                acknowledged: previous?.acknowledged ?? false,
              };
            })
          : current.alerts,
        geofences: snapshot
          ? snapshot.geofences
          : current.geofences,
        dataStatus:
          liveVehicles && snapshot ? "live" : "partial",
        lastSyncedAt:
          snapshot?.generatedAt ?? new Date().toISOString(),
        dataError:
          liveVehicles && snapshot
            ? null
            : "Some fleet sources are temporarily unavailable.",
      };
    });
  }, []);

  useEffect(() => {
    void refreshHybridData();
    const timer = window.setInterval(
      () => void refreshHybridData(),
      30_000,
    );
    return () => window.clearInterval(timer);
  }, [refreshHybridData]);

  const value = useMemo<FleetContextValue>(() => {
    const patch = (fn: (s: FleetState) => FleetState) => setState((s) => fn(s));

    return {
      ...state,
      refreshHybridData,
      reset: () => setState(initialState()),
      setOrganisation: (organisationId) => patch((s) => ({ ...s, organisationId })),
      addVehicle: (input) => {
        const v: Vehicle = {
          id: uid("v"),
          registration: input.registration,
          name: input.name ?? `${input.make ?? "Unit"} ${input.model ?? ""}`.trim(),
          make: input.make ?? "Isuzu",
          model: input.model ?? "FRR",
          year: input.year ?? 2021,
          category: input.category ?? "Truck",
          driverId: input.driverId ?? null,
          status: "parked",
          speed: 0,
          heading: 0,
          ignition: false,
          gpsSignal: "strong",
          location: input.location ?? "Industrial Area Depot",
          area: input.area ?? "Industrial Area",
          lat: -1.3082,
          lng: 36.8534,
          x: 52,
          y: 58,
          odometer: input.odometer ?? 0,
          fuelLevel: input.fuelLevel ?? 100,
          tankSize: input.tankSize ?? 200,
          todayDistance: 0,
          tripDuration: "0h 00m",
          lastUpdateSec: 12,
          nextServiceKm: input.nextServiceKm ?? 10000,
          nextServiceDate: input.nextServiceDate ?? "—",
          operational: "Standby",
          insuranceExpiry: input.insuranceExpiry ?? "—",
          inspectionExpiry: input.inspectionExpiry ?? "—",
          trail: [],
        };
        patch((s) => ({ ...s, vehicles: [v, ...s.vehicles] }));
        return v;
      },
      addDriver: (input) => {
        const d: Driver = {
          id: uid("d"),
          name: input.name,
          initials: input.name
            .split(" ")
            .map((p) => p[0])
            .slice(0, 2)
            .join("")
            .toUpperCase(),
          phone: input.phone ?? "+254 700 000 000",
          vehicleId: input.vehicleId ?? null,
          duty: input.duty ?? "Off duty",
          safetyScore: 80,
          distanceMonth: 0,
          incidents: 0,
          licenceNo: input.licenceNo ?? "DL-NEW-0000",
          licenceExpiry: input.licenceExpiry ?? "—",
          lastTrip: "—",
          since: "2026",
          rating: { speeding: 0, harshBraking: 0, idling: 0, nightDriving: 0 },
        };
        patch((s) => ({ ...s, drivers: [d, ...s.drivers] }));
        return d;
      },
      assignDriver: (vehicleId, driverId) =>
        patch((s) => ({
          ...s,
          vehicles: s.vehicles.map((v) => (v.id === vehicleId ? { ...v, driverId } : v)),
          drivers: s.drivers.map((d) =>
            d.id === driverId
              ? { ...d, vehicleId }
              : d.vehicleId === vehicleId
                ? { ...d, vehicleId: null }
                : d,
          ),
        })),
      setVehicleOperational: (vehicleId, operational) =>
        patch((s) => ({
          ...s,
          vehicles: s.vehicles.map((v) => (v.id === vehicleId ? { ...v, operational } : v)),
        })),
      addFuelEntry: (input) => {
        const f: FuelEntry = { ...input, id: uid("f") };
        patch((s) => ({ ...s, fuel: [f, ...s.fuel] }));
        return f;
      },
      scheduleService: (input) => {
        const m: MaintenanceRecord = { ...input, id: uid("m") };
        patch((s) => ({ ...s, maintenance: [m, ...s.maintenance] }));
        return m;
      },
      setMaintenanceStatus: (id, status) =>
        patch((s) => ({
          ...s,
          maintenance: s.maintenance.map((m) => (m.id === id ? { ...m, status } : m)),
        })),
      addGeofence: (input) => {
        const g: Geofence = { ...input, id: uid("g") };
        patch((s) => ({ ...s, geofences: [g, ...s.geofences] }));
        return g;
      },
      toggleGeofence: (id) =>
        patch((s) => ({
          ...s,
          geofences: s.geofences.map((g) => (g.id === id ? { ...g, active: !g.active } : g)),
        })),
      deleteGeofence: (id) =>
        patch((s) => ({ ...s, geofences: s.geofences.filter((g) => g.id !== id) })),
      setAlertStatus: (id, status, assignee) =>
        patch((s) => ({
          ...s,
          alerts: s.alerts.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status,
                  acknowledged: status !== "Open",
                  assignee: assignee !== undefined ? assignee : a.assignee,
                }
              : a,
          ),
        })),
      addAlertNote: (id, note) =>
        patch((s) => ({
          ...s,
          alerts: s.alerts.map((a) => (a.id === id ? { ...a, notes: [...a.notes, note] } : a)),
        })),
    };
  }, [state, refreshHybridData]);

  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>;
}

export function useFleet() {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error("useFleet must be used inside FleetProvider");
  return ctx;
}

/** Nairobi-time formatting helpers shared across the prototype. */
export const nairobiTime = (d: Date = new Date()) =>
  d.toLocaleTimeString("en-KE", {
    timeZone: "Africa/Nairobi",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

export const nairobiDate = (d: Date = new Date()) =>
  d.toLocaleDateString("en-KE", {
    timeZone: "Africa/Nairobi",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
