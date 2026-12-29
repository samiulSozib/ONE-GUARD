"use client";

import { useState } from "react";

const STATUSES: Record<string, { label: string; badge: string; color: string }> = {
  not_started: { label: "Not started", badge: "bg-gray-100 text-gray-700", color: "#6b0016" },
  pending: { label: "Upcoming", badge: "bg-gray-100 text-gray-700", color: "#6b0016" },
  arrived: { label: "Arrived", badge: "bg-sky-100 text-sky-800", color: "#0284c7" },
  in_progress: { label: "In progress", badge: "bg-indigo-100 text-indigo-800", color: "#4f46e5" },
  completed: { label: "Completed", badge: "bg-green-100 text-green-800", color: "#16a34a" },
  delayed: { label: "Delayed", badge: "bg-amber-100 text-amber-800", color: "#d97706" },
  missed: { label: "Missed", badge: "bg-red-100 text-red-800", color: "#dc2626" },
  cancelled: { label: "Cancelled", badge: "bg-gray-100 text-gray-700", color: "#667085" },
  ended: { label: "Ended", badge: "bg-gray-200 text-gray-800", color: "#667085" },
};

export const visitState = (visit: any): string => (visit.delayed ? "delayed" : visit.status);

export const patrolColor = (status: string) => (STATUSES[status] || STATUSES.pending).color;

export function PatrolStatus({ status }: { status: string }) {
  const meta = STATUSES[status] || { label: status || "—", badge: STATUSES.pending.badge };
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${meta.badge}`}>{meta.label}</span>;
}

export function patrolTime(value?: string | null, timeZone?: string, withDate = false) {
  if (!value) return "—";
  const options: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit", ...(withDate ? { month: "short", day: "numeric" } : {}) };
  try {
    return new Date(value).toLocaleString("en-US", { ...options, timeZone: timeZone || undefined });
  } catch {
    return new Date(value).toLocaleString("en-US", options);
  }
}

const minutes = (seconds?: number | null) => (seconds == null ? "—" : `${Math.floor(seconds / 60)}m ${seconds % 60}s`);

export const placeName = (row: any) => [row.site_name, row.location_name].filter(Boolean).join(" · ");

export default function MobilePatrolVisits({ visits, timezone }: { visits: any[]; timezone?: string }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const time = (value?: string | null) => patrolTime(value, timezone);

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left">
            {["#", "Location", "Status", "Planned", "Arrived", "Departed", "Inspection", ""].map((heading, i) => (
              <th key={i} className="whitespace-nowrap p-2 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>
        {visits.map((visit) => {
          const open = openId === visit.id;
          const photos: any[] = visit.photos || [];
          const done = visit.status === "completed";
          return (
            <tbody key={visit.id} className="border-b last:border-0">
              <tr className="align-top">
                <td className="p-2">{visit.route_sequence}</td>
                <td className="min-w-40 p-2">
                  <div className="font-medium">{placeName(visit)}</div>
                  <div className="text-xs text-muted-foreground">
                    {visit.client_name}{visit.required_visits > 1 ? ` · Visit ${visit.visit_number} of ${visit.required_visits}` : ""}
                  </div>
                </td>
                <td className="p-2"><PatrolStatus status={visitState(visit)} /></td>
                <td className="whitespace-nowrap p-2">{time(visit.planned_at)}</td>
                <td className="whitespace-nowrap p-2">{time(visit.arrived_at)}</td>
                <td className="whitespace-nowrap p-2">{done ? time(visit.departed_at) : "—"}</td>
                <td className="whitespace-nowrap p-2">{minutes(done ? visit.inspection_seconds : visit.elapsed_seconds)}</td>
                <td className="p-2 text-right">
                  <button type="button" aria-expanded={open} className="whitespace-nowrap text-xs font-medium underline underline-offset-2" onClick={() => setOpenId(open ? null : visit.id)}>
                    {open ? "Hide" : photos.length ? `Details (${photos.length} photo${photos.length === 1 ? "" : "s"})` : "Details"}
                  </button>
                </td>
              </tr>
              {open && (
                <tr>
                  <td colSpan={8} className="bg-muted/30 p-3">
                    {visit.missed_reason && <p className="mb-2 text-red-700">Missed: {visit.missed_reason}</p>}
                    <dl className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      {[
                        ["Time window", visit.window_start ? `${visit.window_start} – ${visit.window_end}` : "Any time"],
                        ["Minimum stay", `${visit.minimum_stay_minutes ?? "—"} min`],
                        ["Started", time(visit.started_at)],
                        ["Completed", time(visit.completed_at)],
                        ["GPS", visit.gps_verified ? "Verified" : "Not verified"],
                        ["Photos", `${photos.length} (required ${visit.required_photos ?? 0})`],
                        ["Incidents", visit.incident_count ?? 0],
                        ["Address", visit.address || "—"],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-xs text-muted-foreground">{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                    {visit.notes && <p className="mt-2"><span className="text-muted-foreground">Officer notes: </span>{visit.notes}</p>}
                    {visit.instructions && <p className="mt-1"><span className="text-muted-foreground">Instructions: </span>{visit.instructions}</p>}
                    {photos.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {photos.map((photo) => (
                          <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={photo.url} alt={`Patrol photo at ${placeName(visit)}`} className="h-24 w-24 rounded-md border object-cover" />
                          </a>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
