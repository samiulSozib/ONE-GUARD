"use client";

import { useEffect, useRef, useState } from "react";

export interface MobilePatrolMapPoint {
  latitude: number;
  longitude: number;
  label: string;
  title: string;
  color?: string;
}

let mapsPromise: Promise<any> | null = null;

function loadGoogleMaps(): Promise<any> {
  const w = window as any;
  if (w.google?.maps?.Map) return Promise.resolve(w.google);
  if (mapsPromise) return mapsPromise;

  mapsPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[src*="maps.googleapis.com/maps/api/js"]'
    ) as HTMLScriptElement | null;
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!existing && !apiKey) {
      mapsPromise = null;
      reject(new Error("Google Maps API key is not configured."));
      return;
    }

    let finished = false;
    const fail = (message: string) => {
      if (finished) return;
      finished = true;
      window.clearInterval(timer);
      mapsPromise = null;
      reject(new Error(message));
    };
    const started = Date.now();
    const timer = window.setInterval(() => {
      if (w.google?.maps?.Map) {
        finished = true;
        window.clearInterval(timer);
        resolve(w.google);
      } else if (Date.now() - started > 15000) {
        fail("Google Maps could not be loaded.");
      }
    }, 150);

    if (!existing) {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        script.remove();
        fail("Google Maps could not be loaded.");
      };
      document.head.appendChild(script);
    }
  });
  return mapsPromise;
}

export function decodePolyline(encoded: string): { lat: number; lng: number }[] {
  const points: { lat: number; lng: number }[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    result = 0;
    shift = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lng += result & 1 ? ~(result >> 1) : result >> 1;
    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
}

export interface MobilePatrolDrivingRoute {
  distanceMeters: number;
  durationSeconds: number;
  waypointOrder: number[];
  legs: { distance_meters: number; duration_seconds: number }[];
  /** Identifies the stop order these legs were calculated for. */
  routeKey: string;
}

export const drivingRouteKey = (points: { latitude: number; longitude: number }[]) =>
  points.map((p) => `${p.latitude},${p.longitude}`).join(";");

// Live refreshes redraw markers often, so reuse directions already fetched.
const directionsCache = new Map<string, any>();

export default function MobilePatrolMap({
  points,
  polylines = [],
  routePoints,
  drawDrivingRoute = false,
  optimizeDriving = false,
  onDrivingRoute,
  height = 360,
}: {
  points: MobilePatrolMapPoint[];
  polylines?: string[];
  routePoints?: MobilePatrolMapPoint[];
  drawDrivingRoute?: boolean;
  optimizeDriving?: boolean;
  onDrivingRoute?: (route: MobilePatrolDrivingRoute) => void;
  height?: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const overlays = useRef<any[]>([]);
  const directionsRenderer = useRef<any>(null);
  const onDrivingRouteRef = useRef(onDrivingRoute);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const lastFit = useRef("");

  useEffect(() => {
    onDrivingRouteRef.current = onDrivingRoute;
  }, [onDrivingRoute]);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps()
      .then((google) => {
        if (cancelled || !container.current) return;
        map.current = new google.maps.Map(container.current, {
          center: { lat: 34.5553, lng: 69.2075 },
          zoom: 11,
          mapTypeControl: false,
          streetViewControl: false,
        });
        setReady(true);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
      overlays.current.forEach((o) => o.setMap(null));
      overlays.current = [];
      directionsRenderer.current?.setMap(null);
      directionsRenderer.current = null;
      map.current = null;
    };
  }, []);

  const signature = JSON.stringify({ points, polylines, routePoints, drawDrivingRoute, optimizeDriving });

  useEffect(() => {
    if (!ready || !map.current) return;
    const google = (window as any).google;
    overlays.current.forEach((o) => o.setMap(null));
    overlays.current = [];
    directionsRenderer.current?.setMap(null);
    directionsRenderer.current = null;
    const data = JSON.parse(signature) as {
      points: MobilePatrolMapPoint[];
      polylines: string[];
      routePoints?: MobilePatrolMapPoint[];
      drawDrivingRoute: boolean;
      optimizeDriving: boolean;
    };
    const bounds = new google.maps.LatLngBounds();
    let count = 0;

    for (const point of data.points) {
      if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) continue;
      const position = { lat: point.latitude, lng: point.longitude };
      const marker = new google.maps.Marker({
        map: map.current,
        position,
        title: point.title,
        zIndex: point.color === "#0758DB" ? 999 : 1,
        label: { text: point.label, color: "#ffffff", fontWeight: "700" },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 13,
          fillColor: point.color || "#6b0016",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
      });
      const infoWindow = new google.maps.InfoWindow();
      marker.addListener("click", () => {
        const content = document.createElement("div");
        content.textContent = point.title;
        infoWindow.setContent(content);
        infoWindow.open({ map: map.current, anchor: marker });
      });
      overlays.current.push(marker);
      bounds.extend(position);
      count++;
    }

    for (const encoded of data.polylines) {
      if (!encoded) continue;
      const path = decodePolyline(encoded);
      overlays.current.push(
        new google.maps.Polyline({
          map: map.current,
          path,
          strokeColor: "#1478ed",
          strokeOpacity: 0.9,
          strokeWeight: 4,
        })
      );
      path.forEach((p) => bounds.extend(p));
    }

    const drivingStops = (data.routePoints?.length ? data.routePoints : data.points).filter(
      (point) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude)
    );
    if (!data.polylines.length && data.drawDrivingRoute && drivingStops.length >= 2 && google.maps.DirectionsService) {
      const renderer = new google.maps.DirectionsRenderer({
        map: map.current,
        suppressMarkers: true,
        preserveViewport: true,
        polylineOptions: { strokeColor: "#1478ed", strokeOpacity: 0.9, strokeWeight: 4 },
      });
      directionsRenderer.current = renderer;
      const waypoints = drivingStops.slice(1, -1).map((point) => ({
        location: { lat: point.latitude, lng: point.longitude },
        stopover: true,
      }));
      const routeKey = drivingRouteKey(drivingStops);
      const optimize = data.optimizeDriving && waypoints.length > 0;
      const cacheKey = `${optimize}:${routeKey}`;
      const handle = (result: any, status: string) => {
        if (directionsRenderer.current !== renderer) return;
        if (status !== "OK" || !result?.routes?.[0]) {
          overlays.current.push(
            new google.maps.Polyline({
              map: map.current,
              path: drivingStops.map((p) => ({ lat: p.latitude, lng: p.longitude })),
              strokeColor: "#667085",
              strokeOpacity: 0.6,
              strokeWeight: 2,
            })
          );
          return;
        }
        directionsCache.set(cacheKey, result);
        renderer.setDirections(result);
        const legs: { distance_meters: number; duration_seconds: number }[] = (result.routes[0].legs || []).map(
          (leg: any) => ({
            distance_meters: Number(leg.distance?.value || 0),
            duration_seconds: Number(leg.duration?.value || 0),
          })
        );
        onDrivingRouteRef.current?.({
          distanceMeters: legs.reduce((sum, leg) => sum + leg.distance_meters, 0),
          durationSeconds: legs.reduce((sum, leg) => sum + leg.duration_seconds, 0),
          waypointOrder: result.routes[0].waypoint_order || [],
          legs,
          routeKey,
        });
      };
      if (directionsCache.has(cacheKey)) handle(directionsCache.get(cacheKey), "OK");
      else new google.maps.DirectionsService().route(
        {
          origin: { lat: drivingStops[0].latitude, lng: drivingStops[0].longitude },
          destination: {
            lat: drivingStops[drivingStops.length - 1].latitude,
            lng: drivingStops[drivingStops.length - 1].longitude,
          },
          waypoints,
          travelMode: google.maps.TravelMode.DRIVING,
          optimizeWaypoints: optimize,
        },
        (result: any, status: string) => handle(result, status)
      );
    }

    const fitKey = JSON.stringify([
      // With a fixed route, a moving officer marker should not reset the view.
      data.routePoints?.length ? [] : data.points.map((p) => [p.latitude, p.longitude]),
      data.polylines,
      drivingStops.map((p) => [p.latitude, p.longitude]),
    ]);
    if (count && fitKey !== lastFit.current) {
      lastFit.current = fitKey;
      if (count === 1 && !data.polylines.length) {
        map.current.setCenter({
          lat: data.points[0].latitude,
          lng: data.points[0].longitude,
        });
        map.current.setZoom(15);
      } else {
        map.current.fitBounds(bounds, 40);
      }
    }
  }, [ready, signature]);

  return (
    <div
      className="relative w-full overflow-hidden rounded-lg border bg-gray-100 dark:bg-gray-800"
      style={{ height }}
    >
      <div ref={container} className="h-full w-full" />
      {(error || !ready) && (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-gray-600 dark:text-gray-300">
          {error || "Loading map..."}
        </div>
      )}
    </div>
  );
}
