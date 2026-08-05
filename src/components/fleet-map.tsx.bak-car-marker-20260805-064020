import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  LayerGroup,
  Map as LeafletMapInstance,
} from "leaflet";

import "leaflet/dist/leaflet.css";

import { cn } from "@/lib/utils";
import type { Vehicle } from "@/lib/mock-data";

type LeafletModule = typeof import("leaflet");

interface FleetMapProps {
  vehicles: Vehicle[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
  showTrail?: boolean;
  overlay?: ReactNode;
  alertIds?: string[];
}

const DEFAULT_CENTER: [number, number] = [
  -1.286389,
  36.817223,
];

const DEFAULT_ZOOM = 9;

function vehicleColour(vehicle: Vehicle): string {
  switch (vehicle.status) {
    case "moving":
      return "#059669";

    case "parked":
      return "#f59e0b";

    case "idling":
      return "#0891b2";

    case "offline":
    default:
      return "#64748b";
  }
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function markerHtml(
  vehicle: Vehicle,
  selected: boolean,
): string {
  const colour = vehicleColour(vehicle);
  const heading = Number.isFinite(vehicle.heading)
    ? vehicle.heading
    : 0;

  const ring = selected
    ? `
      box-shadow:
        0 0 0 4px rgba(37, 99, 235, 0.28),
        0 4px 12px rgba(15, 23, 42, 0.30);
      transform: scale(1.18);
    `
    : `
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.25);
    `;

  return `
    <div
      aria-label="${escapeHtml(vehicle.registration)}"
      style="
        position: relative;
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.96);
        border: 2px solid ${colour};
        ${ring}
        transition:
          transform 150ms ease,
          box-shadow 150ms ease;
      "
    >
      <div
        style="
          width: 0;
          height: 0;
          border-left: 7px solid transparent;
          border-right: 7px solid transparent;
          border-bottom: 17px solid ${colour};
          transform: rotate(${heading}deg);
          transform-origin: center;
        "
      ></div>

      ${
        vehicle.status === "moving"
          ? `
            <span
              style="
                position: absolute;
                inset: -7px;
                border-radius: 999px;
                border: 2px solid ${colour};
                opacity: 0.22;
              "
            ></span>
          `
          : ""
      }
    </div>
  `;
}

function popupHtml(vehicle: Vehicle): string {
  const speed =
    vehicle.status === "offline"
      ? "Offline"
      : `${Math.round(vehicle.speed)} km/h`;

  return `
    <div style="min-width: 185px; font-family: system-ui, sans-serif;">
      <div
        style="
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 3px;
        "
      >
        ${escapeHtml(vehicle.registration)}
      </div>

      <div
        style="
          color: #64748b;
          font-size: 11px;
          margin-bottom: 9px;
        "
      >
        ${escapeHtml(vehicle.name)}
      </div>

      <div
        style="
          display: flex;
          justify-content: space-between;
          gap: 14px;
          font-size: 12px;
          margin-bottom: 4px;
        "
      >
        <span>Status</span>
        <strong style="text-transform: capitalize;">
          ${escapeHtml(vehicle.status)}
        </strong>
      </div>

      <div
        style="
          display: flex;
          justify-content: space-between;
          gap: 14px;
          font-size: 12px;
          margin-bottom: 4px;
        "
      >
        <span>Speed</span>
        <strong>${escapeHtml(speed)}</strong>
      </div>

      <div
        style="
          color: #64748b;
          font-size: 11px;
          margin-top: 8px;
        "
      >
        ${escapeHtml(vehicle.location)}
      </div>
    </div>
  `;
}

export function FleetMap({
  vehicles,
  selectedId,
  onSelect,
  className,
  overlay,
}: FleetMapProps) {
  const containerRef =
    useRef<HTMLDivElement | null>(null);

  const mapRef =
    useRef<LeafletMapInstance | null>(null);

  const markerLayerRef =
    useRef<LayerGroup | null>(null);

  const leafletRef =
    useRef<LeafletModule | null>(null);

  const hasFittedBoundsRef =
    useRef(false);

  const onSelectRef =
    useRef(onSelect);

  const [ready, setReady] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  /*
   * Initialise Leaflet only in the browser.
   *
   * Dynamic import prevents Leaflet from being evaluated
   * during TanStack server-side rendering.
   */
  useEffect(() => {
    let cancelled = false;

    async function initialiseMap() {
      if (
        !containerRef.current ||
        mapRef.current
      ) {
        return;
      }

      try {
        const L = await import("leaflet");

        if (
          cancelled ||
          !containerRef.current
        ) {
          return;
        }

        leafletRef.current = L;

        const map = L.map(
          containerRef.current,
          {
            center: DEFAULT_CENTER,
            zoom: DEFAULT_ZOOM,
            zoomControl: false,
            preferCanvas: true,
          },
        );

        L.control
          .zoom({
            position: "topright",
          })
          .addTo(map);

        L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            maxZoom: 19,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        ).addTo(map);

        const markerLayer =
          L.layerGroup().addTo(map);

        mapRef.current = map;
        markerLayerRef.current =
          markerLayer;

        window.setTimeout(() => {
          map.invalidateSize();
        }, 100);

        setReady(true);
      } catch (mapError) {
        console.error(
          "Leaflet map initialization failed",
          mapError,
        );

        setError(
          "The live map could not be loaded.",
        );
      }
    }

    void initialiseMap();

    return () => {
      cancelled = true;

      markerLayerRef.current?.clearLayers();
      markerLayerRef.current = null;

      mapRef.current?.remove();
      mapRef.current = null;

      leafletRef.current = null;
    };
  }, []);

  /*
   * Render or refresh live vehicle markers.
   */
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const markerLayer =
      markerLayerRef.current;

    if (
      !ready ||
      !L ||
      !map ||
      !markerLayer
    ) {
      return;
    }

    markerLayer.clearLayers();

    const validVehicles =
      vehicles.filter((vehicle) => {
        return (
          Number.isFinite(vehicle.lat) &&
          Number.isFinite(vehicle.lng) &&
          vehicle.lat >= -90 &&
          vehicle.lat <= 90 &&
          vehicle.lng >= -180 &&
          vehicle.lng <= 180
        );
      });

    const bounds: Array<
      [number, number]
    > = [];

    validVehicles.forEach((vehicle) => {
      const selected =
        selectedId === vehicle.id;

      const icon = L.divIcon({
        className:
          "fleet-leaflet-vehicle-marker",
        html: markerHtml(
          vehicle,
          selected,
        ),
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -20],
      });

      const marker = L.marker(
        [vehicle.lat, vehicle.lng],
        {
          icon,
          title: vehicle.registration,
          riseOnHover: true,
          riseOffset: 500,
        },
      );

      marker.bindPopup(
        popupHtml(vehicle),
        {
          closeButton: true,
          autoPan: true,
        },
      );

      marker.on("click", () => {
        onSelectRef.current?.(
          vehicle.id,
        );
      });

      marker.addTo(markerLayer);

      bounds.push([
        vehicle.lat,
        vehicle.lng,
      ]);
    });

    /*
     * Fit all vehicles only on the initial successful load.
     * Later polling updates will not interrupt manual map use.
     */
    if (
      !hasFittedBoundsRef.current &&
      bounds.length > 0
    ) {
      if (bounds.length === 1) {
        map.setView(
          bounds[0],
          14,
          {
            animate: false,
          },
        );
      } else {
        map.fitBounds(
          L.latLngBounds(bounds),
          {
            padding: [45, 45],
            maxZoom: 13,
            animate: false,
          },
        );
      }

      hasFittedBoundsRef.current =
        true;
    }
  }, [
    vehicles,
    selectedId,
    ready,
  ]);

  /*
   * Centre the map when a vehicle is selected.
   */
  useEffect(() => {
    const map = mapRef.current;

    if (
      !map ||
      !selectedId
    ) {
      return;
    }

    const selectedVehicle =
      vehicles.find(
        (vehicle) =>
          vehicle.id === selectedId,
      );

    if (
      !selectedVehicle ||
      !Number.isFinite(
        selectedVehicle.lat,
      ) ||
      !Number.isFinite(
        selectedVehicle.lng,
      )
    ) {
      return;
    }

    map.flyTo(
      [
        selectedVehicle.lat,
        selectedVehicle.lng,
      ],
      Math.max(
        map.getZoom(),
        12,
      ),
      {
        animate: true,
        duration: 0.65,
      },
    );
  }, [
    selectedId,
    vehicles,
  ]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-secondary",
        className,
      )}
    >
      <div
        ref={containerRef}
        className="absolute inset-0 z-0"
        aria-label="Live fleet map"
      />

      {!ready && !error ? (
        <div className="absolute inset-0 z-10 grid place-items-center bg-card/85 backdrop-blur-sm">
          <div className="text-center">
            <span className="mx-auto block size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />

            <p className="mt-3 text-sm font-medium">
              Loading live map…
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Preparing current vehicle positions.
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="absolute inset-0 z-10 grid place-items-center bg-card">
          <div className="max-w-sm px-6 text-center">
            <p className="text-sm font-semibold text-critical">
              Map unavailable
            </p>

            <p className="mt-2 text-xs text-muted-foreground">
              {error}
            </p>
          </div>
        </div>
      ) : null}

      {ready && vehicles.length === 0 ? (
        <div className="pointer-events-none absolute top-4 left-1/2 z-[500] -translate-x-1/2 rounded-md border border-border bg-card/95 px-4 py-2 text-xs shadow-raised backdrop-blur">
          No live vehicle positions available.
        </div>
      ) : null}

      <div className="pointer-events-none absolute right-3 bottom-3 z-[500] rounded border border-border bg-card/90 px-2 py-1 text-[10px] text-muted-foreground shadow-sm backdrop-blur">
        LIVE GPS · {vehicles.length} UNITS
      </div>

      {overlay}
    </div>
  );
}
