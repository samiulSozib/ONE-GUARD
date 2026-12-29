"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import MobilePatrolCreateDialog from "@/components/mobile-patrol/mobile-patrol-create-dialog";
import MobilePatrolMap from "@/components/mobile-patrol/mobile-patrol-map";
import MobilePatrolVisits, { PatrolStatus, patrolColor, patrolTime, placeName, visitState } from "@/components/mobile-patrol/mobile-patrol-visits";
import { mobilePatrolService } from "@/service/mobilePatrol.service";

const FILTERS = [
  { key: "all", label: "All Visits", tone: "" },
  { key: "completed", label: "Completed", tone: "text-green-700" },
  { key: "remaining", label: "Remaining", tone: "text-blue-700" },
  { key: "delayed", label: "Delayed", tone: "text-amber-700" },
  { key: "missed", label: "Missed", tone: "text-red-700" },
];

const matches = (visit: any, filter: string) =>
  filter === "all" ||
  (filter === "remaining" && ["pending", "arrived", "in_progress"].includes(visit.status)) ||
  (filter === "delayed" && Boolean(visit.delayed)) ||
  visit.status === filter;

export default function MobilePatrolOperationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [unbilled, setUnbilled] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      const [ops, bills]: any[] = await Promise.all([mobilePatrolService.operations(), mobilePatrolService.unbilled()]);
      setItems(ops?.items || []);
      setUnbilled(bills?.items || []);
      setLoadedAt(new Date());
      setError("");
    } catch (e: any) {
      setError(e?.message || "Could not load mobile patrol operations.");
    }
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 20000);
    return () => window.clearInterval(timer);
  }, [load]);

  const selected = items.find((item) => item.duty_id === selectedId) || items[0];
  const visits: any[] = selected?.visits || [];
  const zone = selected?.timezone;
  const stops = (selected?.stops || []).map((stop: any, index: number) => {
    const own = visits.filter((v) => v.site_id === stop.site_id && (v.site_location_id || null) === (stop.site_location_id || null));
    const current = own.find((v) => matches(v, "remaining")) || own.find((v) => v.status === "missed") || own[own.length - 1];
    return {
      latitude: Number(stop.latitude),
      longitude: Number(stop.longitude),
      label: String(index + 1),
      title: `${stop.client_name || ""} · ${placeName(stop)} (${own.filter((v) => v.status === "completed").length}/${own.length} done)`,
      color: patrolColor(current ? visitState(current) : "pending"),
    };
  });
  const live = selected?.guard?.location;

  const billing = Object.values(
    unbilled.reduce((groups: Record<string, any>, visit) => {
      const group = (groups[visit.client_id] ||= { id: visit.client_id, name: visit.client_name, visits: 0, total: 0 });
      group.visits += 1;
      group.total += Number(visit.billing_rate || 0);
      return groups;
    }, {}),
  ) as any[];

  const shown = visits.filter((visit) => matches(visit, filter));

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Mobile Patrol Operations</h1>
          <p className="text-sm text-muted-foreground">
            Patrols from the last 24 hours through the next 48 hours.{loadedAt ? ` Updated ${loadedAt.toLocaleTimeString()}.` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load}>Refresh</Button>
          <Button className="bg-[#5F0015] text-white" onClick={() => setCreating(true)}>New Patrol Shift</Button>
        </div>
      </div>
      <MobilePatrolCreateDialog open={creating} onOpenChange={setCreating} />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!loadedAt && !error && <p className="text-sm text-muted-foreground">Loading patrols…</p>}
      {loadedAt && items.length === 0 && <p className="rounded-lg border p-6 text-center text-sm text-muted-foreground">No published mobile patrol shifts right now.</p>}

      {selected && (
        <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="space-y-2">
            {items.map((item) => (
              <button
                key={item.duty_id}
                aria-pressed={selected.duty_id === item.duty_id}
                className={`w-full rounded-lg border p-3 text-left ${selected.duty_id === item.duty_id ? "border-[#5F0015] bg-[#5F0015]/5" : "hover:bg-muted/50"}`}
                onClick={() => { setSelectedId(item.duty_id); setFilter("all"); }}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium">{item.route_name}</span>
                  <PatrolStatus status={item.route_status} />
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{patrolTime(item.start_datetime, item.timezone, true)} – {patrolTime(item.end_datetime, item.timezone)}</div>
                <div className="text-xs text-muted-foreground">{item.guard?.name || "Unassigned"}</div>
                <div className="mt-1 text-xs">
                  {item.completed} done · {item.remaining} left
                  {item.delayed > 0 && <span className="text-amber-700"> · {item.delayed} delayed</span>}
                  {item.missed > 0 && <span className="text-red-700"> · {item.missed} missed</span>}
                </div>
              </button>
            ))}
          </div>

          <div className="min-w-0 space-y-3">
            <div className="grid gap-3 rounded-lg border p-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <div className="text-xs text-muted-foreground">{selected.at_destination ? "Now serving" : "Current destination"}</div>
                <div className="font-semibold">{selected.current_destination || (selected.remaining ? "Shift over" : "No remaining stops")}</div>
                {selected.eta_minutes != null && <div className="text-xs text-muted-foreground">About {selected.eta_minutes} min away</div>}
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Officer</div>
                <div className="font-semibold">{selected.guard?.name || "Unassigned"}</div>
                <div className="text-xs text-muted-foreground">{selected.guard?.checked_in ? "Clocked in" : "Not clocked in"}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Live location</div>
                <div className="font-semibold">{live ? `Updated ${patrolTime(live.updated_at, zone)}` : "Unavailable"}</div>
                {selected.guard?.location_hidden && <div className="text-xs text-muted-foreground">Hidden while the officer is offline or on break.</div>}
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Vehicle</div>
                <div className="font-semibold">{selected.vehicle || "—"}</div>
                <Link href={`/duty/${selected.duty_id}`} className="text-xs underline underline-offset-2">Open shift</Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {FILTERS.map(({ key, label, tone }) => (
                <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)} className={`rounded-lg border p-3 text-left ${filter === key ? "ring-2 ring-[#5F0015]/60" : "hover:bg-muted/50"}`}>
                  <div className="text-xs text-muted-foreground">{label}</div>
                  <div className={`text-xl font-bold ${tone}`}>{visits.filter((v) => matches(v, key)).length}</div>
                </button>
              ))}
            </div>

            <MobilePatrolMap
              height={400}
              points={[
                ...stops,
                ...(live ? [{ latitude: Number(live.latitude), longitude: Number(live.longitude), label: "G", title: selected.guard.name || "Officer", color: "#0758DB" }] : []),
              ]}
              polylines={selected.route?.polylines || []}
              routePoints={stops}
              drawDrivingRoute
            />
            <p className="text-xs text-muted-foreground">
              The blue G marker is the officer&apos;s live location. Numbered markers show stops in route order.{zone ? ` Times shown in ${zone}.` : ""}
            </p>

            {shown.length ? <MobilePatrolVisits key={selected.duty_id} visits={shown} timezone={zone} /> : <p className="rounded-lg border p-4 text-sm text-muted-foreground">No visits in this group.</p>}
          </div>
        </div>
      )}

      <div className="rounded-lg border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Unbilled completed visits</h2>
            <p className="text-xs text-muted-foreground">Generating invoices adds these visits to a separate draft invoice for each client.</p>
          </div>
          <Button asChild variant="outline" size="sm"><Link href="/invoices">Go to Invoices</Link></Button>
        </div>
        {billing.length === 0 ? <p className="mt-3 text-sm">No unbilled visits.</p> : (
          <table className="mt-3 w-full text-sm">
            <thead><tr className="border-b text-left"><th className="p-2">Client</th><th className="p-2">Visits</th><th className="p-2 text-right">Amount</th></tr></thead>
            <tbody>
              {billing.map((group) => (
                <tr key={group.id} className="border-b last:border-0">
                  <td className="p-2">{group.name}</td><td className="p-2">{group.visits}</td><td className="p-2 text-right">{group.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
