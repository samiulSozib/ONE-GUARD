"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import MobilePatrolMap, { drivingRouteKey, type MobilePatrolDrivingRoute, type MobilePatrolMapPoint } from "./mobile-patrol-map";
import { mobilePatrolService } from "@/service/mobilePatrol.service";

export function ShiftTypeChoice({
  open,
  onOpenChange,
  onStationary,
  onMobile,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStationary: () => void;
  onMobile: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Security Shift</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">Choose the shift type.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="outline" className="h-24" onClick={onStationary}>
            Stationary Security Services
          </Button>
          <Button className="h-24 bg-[#5F0015] text-white" onClick={onMobile}>
            Mobile Security Patrol
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

let stopCounter = 0;

type Stop = {
  key: number;
  client_id: string;
  site_id: string;
  site_location_id: string;
  contract_service_id: string;
  required_visits: number;
  minimum_stay_minutes: number;
  minimum_interval_minutes: number;
  // An empty window follows the shift times.
  window_start: string;
  window_end: string;
  geofence_radius_meters: number;
  required_photos: number;
  billing_rate: string;
  instructions: string;
};

const emptyStop = (): Stop => ({
  key: ++stopCounter,
  client_id: "",
  site_id: "",
  site_location_id: "",
  contract_service_id: "",
  required_visits: 1,
  minimum_stay_minutes: 15,
  minimum_interval_minutes: 0,
  window_start: "",
  window_end: "",
  geofence_radius_meters: 50,
  required_photos: 0,
  billing_rate: "",
  instructions: "",
});

const selectClass = "h-9 w-full rounded-md border bg-background px-3 text-sm";

const localDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const autoEndDate = (start: string, from: string, to: string) => {
  if (!start) return "";
  if (!from || !to || to > from) return start;
  const date = new Date(`${start}T12:00:00`);
  date.setDate(date.getDate() + 1);
  return localDate(date);
};

const duration = (minutes: number) => {
  const total = Math.max(0, Math.round(minutes || 0));
  return total < 60 ? `${total} min` : `${Math.floor(total / 60)}h ${total % 60}m`;
};

const place = (stop: { site_id: any; site_location_id: any }) => `${stop.site_id}:${stop.site_location_id || ""}`;

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label className="text-sm">{label}</Label>
      {/* Inputs carry the same text as their accessible name. */}
      {React.isValidElement(children) ? React.cloneElement(children as React.ReactElement<any>, { "aria-label": label.replace(" *", "") }) : children}
    </div>
  );
}

export default function MobilePatrolCreateDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [options, setOptions] = useState<any>({ clients: [], guards: [], vehicles: [] });
  const [routeName, setRouteName] = useState("");
  const [guardId, setGuardId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [vehicleName, setVehicleName] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [startDate, setStartDate] = useState(() => localDate(new Date()));
  const [customEndDate, setCustomEndDate] = useState("");
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("06:00");
  const [recurrence, setRecurrence] = useState("once");
  const [repeatUntil, setRepeatUntil] = useState("");
  const [instructions, setInstructions] = useState("");
  const [publishStatus, setPublishStatus] = useState("published");
  const [stops, setStops] = useState<Stop[]>(() => [emptyStop()]);
  const [preview, setPreview] = useState<any>(null);
  const [previewing, setPreviewing] = useState(false);
  const [drivingRoute, setDrivingRoute] = useState<MobilePatrolDrivingRoute | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const requestId = useRef(0);

  const endDate = customEndDate || autoEndDate(startDate, startTime, endTime);

  useEffect(() => {
    if (!open) return;
    mobilePatrolService.options().then((res: any) => setOptions(res?.body || res)).catch((e) => setError(String(e?.message || e)));
  }, [open]);

  const findClient = (stop: Stop) => options.clients?.find((item: any) => String(item.id) === stop.client_id);
  const selectedSite = (stop: Stop) => findClient(stop)?.sites?.find((site: any) => String(site.id) === stop.site_id);
  const coordinates = (stop: Stop) => {
    const site = selectedSite(stop);
    const location = site?.locations?.find((item: any) => String(item.id) === stop.site_location_id);
    return { latitude: Number(location?.latitude ?? site?.latitude), longitude: Number(location?.longitude ?? site?.longitude) };
  };

  const points: MobilePatrolMapPoint[] = stops
    .map((stop, index) => ({
      ...coordinates(stop),
      label: String(index + 1),
      title: `${findClient(stop)?.name || ""} · ${selectedSite(stop)?.name || ""}`,
    }))
    .filter((point) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude) && (point.latitude || point.longitude));

  const routeKey = drivingRouteKey(points);
  const routeEstimate = drivingRoute && drivingRoute.routeKey === routeKey && points.length === stops.length
    ? { legs: drivingRoute.legs }
    : null;

  const windowOf = (stop: Stop) => ({
    window_start: stop.window_start || startTime,
    window_end: stop.window_end || endTime,
  });

  const payload = {
    route_name: routeName.trim(),
    guard_id: guardId ? Number(guardId) : null,
    vehicle_id: vehicleId ? Number(vehicleId) : null,
    start_date: startDate,
    end_date: endDate || startDate,
    start_time: startTime,
    end_time: endTime,
    recurrence,
    repeat_until: recurrence !== "once" && repeatUntil ? repeatUntil : null,
    instructions,
    publish_status: publishStatus,
    route_estimate: routeEstimate,
    stops: stops.map((stop) => ({
      client_id: Number(stop.client_id),
      site_id: Number(stop.site_id),
      site_location_id: stop.site_location_id ? Number(stop.site_location_id) : null,
      client_contract_service_id: stop.contract_service_id ? Number(stop.contract_service_id) : null,
      required_visits: stop.required_visits,
      minimum_stay_minutes: stop.minimum_stay_minutes,
      minimum_interval_minutes: stop.minimum_interval_minutes,
      ...windowOf(stop),
      geofence_radius_meters: stop.geofence_radius_meters,
      required_photos: stop.required_photos,
      billing_rate: stop.billing_rate === "" ? null : Number(stop.billing_rate),
      instructions: stop.instructions,
    })),
  };

  const stopProblem = () => {
    if (!stops.length) return "Add at least one patrol location.";
    const seen = new Set<string>();
    for (const [index, stop] of stops.entries()) {
      const at = `Location ${index + 1}`;
      if (!stop.client_id || !stop.site_id) return `${at}: select a client and a service location.`;
      if (seen.has(place(stop))) return "Use Required Visits for repeated inspections of the same location.";
      seen.add(place(stop));
      if (!(stop.required_visits >= 1 && stop.required_visits <= 50)) return `${at}: required visits must be between 1 and 50.`;
      if (!(stop.minimum_stay_minutes >= 1)) return `${at}: minimum stay must be at least 1 minute.`;
      if (stop.minimum_interval_minutes < 0 || stop.required_photos < 0 || stop.required_photos > 20) return `${at}: check the interval and photos (up to 20).`;
      if (!(stop.geofence_radius_meters >= 1)) return `${at}: geofence radius must be at least 1 meter.`;
    }
    if (startDate && endDate && startTime && endTime) {
      let minutes = (new Date(`${endDate}T${endTime}:00Z`).getTime() - new Date(`${startDate}T${startTime}:00Z`).getTime()) / 60000;
      if (endDate < startDate) return "End date cannot be earlier than start date.";
      if (minutes <= 0) minutes += 1440;
      if (minutes > 1440) return "One patrol shift can last up to 24 hours. For more days, use a recurring schedule.";
    }
    return "";
  };

  const problem = stopProblem();
  // Text fields do not affect the route, so they stay out of the trigger.
  const previewKey = JSON.stringify({
    ...payload,
    route_name: "",
    instructions: "",
    guard_id: null,
    vehicle_id: null,
    publish_status: "",
    stops: payload.stops.map((stop) => ({ ...stop, instructions: "", billing_rate: null })),
  });

  const refreshPreview = async (optimize = false) => {
    if (problem) {
      setError(problem);
      return;
    }
    const id = ++requestId.current;
    setError("");
    setPreviewing(true);
    try {
      const res: any = await mobilePatrolService.preview({
        ...JSON.parse(previewKey),
        route_estimate: optimize ? null : routeEstimate,
        optimize,
      });
      if (id !== requestId.current && !optimize) return;
      const body = res?.body || res;
      setPreview(body);
      if (optimize && Array.isArray(body?.stops)) {
        // Reuse the local stops so typed rates and instructions are kept.
        const order = body.stops.map((stop: any) => place(stop));
        const changed = order.join() !== stops.map(place).join();
        setNotice(changed ? "Route optimized. You can still reorder stops manually." : "This is already the shortest order.");
        if (changed) {
          setStops((current) => [...current].sort((a, b) => order.indexOf(place(a)) - order.indexOf(place(b))));
        }
      }
    } catch (e: any) {
      if (id === requestId.current || optimize) setError(e?.message || "Could not preview the route.");
    } finally {
      if (id === requestId.current || optimize) setPreviewing(false);
    }
  };

  const refreshRef = useRef(refreshPreview);
  refreshRef.current = refreshPreview;
  useEffect(() => {
    if (!open || problem) return;
    const timer = window.setTimeout(() => refreshRef.current(false), 700);
    return () => window.clearTimeout(timer);
  }, [open, problem, previewKey]);

  const updateStop = (index: number, patch: Partial<Stop>) => {
    setStops((current) => current.map((stop, i) => (i === index ? { ...stop, ...patch } : stop)));
  };

  const billingFor = (stop: Stop, site: any, locationId: string): Partial<Stop> => {
    const services: any[] = site?.contract_services || [];
    const service = services.find((item) => locationId && String(item.site_location_id) === locationId)
      || services.find((item) => !item.site_location_id)
      || services[0];
    if (service) return { contract_service_id: String(service.id), billing_rate: String(service.selling_rate ?? "") };
    return { contract_service_id: "", billing_rate: stop.contract_service_id ? "" : stop.billing_rate };
  };

  const move = (index: number, direction: number) => {
    const next = index + direction;
    if (next < 0 || next >= stops.length) return;
    const copy = [...stops];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    setNotice("");
    setStops(copy);
  };

  const reset = () => {
    setRouteName(""); setGuardId(""); setVehicleId(""); setStartDate(localDate(new Date())); setCustomEndDate("");
    setStartTime("18:00"); setEndTime("06:00"); setRecurrence("once"); setRepeatUntil(""); setInstructions("");
    setPublishStatus("published"); setStops([emptyStop()]); setPreview(null); setDrivingRoute(null); setNotice(""); setError("");
  };

  const capacityWarning = (preview?.warnings || []).find((w: string) => !/unavailable/i.test(w));

  const save = async () => {
    const missing = !routeName.trim() ? "Enter a patrol route name."
      : !startDate || !startTime || !endTime ? "Enter the shift date and times."
      : publishStatus === "published" && !guardId ? "Assign an officer before publishing."
      : publishStatus === "published" && !vehicleId ? "Assign a patrol vehicle before publishing."
      : problem;
    if (missing) {
      setError(missing);
      return;
    }
    if (capacityWarning && !window.confirm(`${capacityWarning}\n\nSave this patrol shift anyway?`)) return;
    setSaving(true);
    setError("");
    try {
      const res: any = await mobilePatrolService.create(payload);
      const item = res?.body?.item || res?.item;
      const count = item?.generated_shifts || 1;
      toast.success(publishStatus === "draft" ? "Patrol draft saved." : count > 1 ? `${count} patrol shifts scheduled.` : "Patrol shift created.");
      reset();
      onOpenChange(false);
      if (item?.duty_id) router.push(`/duty/${item.duty_id}`);
    } catch (e: any) {
      setError(e?.message || "Could not save the patrol shift.");
    } finally {
      setSaving(false);
    }
  };

  const addVehicle = async () => {
    if (!vehicleName.trim()) return;
    try {
      const res: any = await mobilePatrolService.createVehicle({ name: vehicleName.trim(), plate_number: vehiclePlate.trim() || undefined });
      const item = res?.body?.item || res?.item;
      setOptions((current: any) => ({ ...current, vehicles: [...(current.vehicles || []), item] }));
      setVehicleId(String(item.id));
      setVehicleName("");
      setVehiclePlate("");
    } catch (e: any) {
      setError(e?.message || "Could not add the vehicle.");
    }
  };

  const numberField = (index: number, field: keyof Stop, label: string, min: number) => (
    <Field label={label}>
      <Input type="number" min={min} value={stops[index][field]} onChange={(e) => updateStop(index, { [field]: Number(e.target.value) })} />
    </Field>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} className="max-h-[92vh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Mobile Security Patrol</DialogTitle>
        </DialogHeader>
        <div className="min-w-0 space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Patrol Route Name *"><Input value={routeName} onChange={(e) => setRouteName(e.target.value)} /></Field>
            <Field label="Assigned Officer *">
              <select className={selectClass} value={guardId} onChange={(e) => setGuardId(e.target.value)}>
                <option value="">Select Officer</option>
                {options.guards?.map((guard: any) => <option key={guard.id} value={guard.id}>{guard.full_name}</option>)}
              </select>
            </Field>
            <div className="md:col-span-2">
              <Field label="Patrol Vehicle *">
                <select className={selectClass} value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                  <option value="">Select Vehicle</option>
                  {options.vehicles?.map((vehicle: any) => <option key={vehicle.id} value={vehicle.id}>{vehicle.name}{vehicle.plate_number ? ` (${vehicle.plate_number})` : ""}</option>)}
                </select>
              </Field>
              <div className="mt-2 flex flex-wrap gap-2 sm:flex-nowrap">
                <Input aria-label="New vehicle name" placeholder="New vehicle name" value={vehicleName} onChange={(e) => setVehicleName(e.target.value)} />
                <Input aria-label="Plate number" placeholder="Plate number (optional)" value={vehiclePlate} onChange={(e) => setVehiclePlate(e.target.value)} />
                <Button type="button" variant="outline" disabled={!vehicleName.trim()} onClick={addVehicle}>Add Vehicle</Button>
              </div>
            </div>
            <Field label="Start Date *"><Input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setCustomEndDate(""); }} /></Field>
            <Field label="End Date *"><Input type="date" min={startDate} value={endDate} onChange={(e) => setCustomEndDate(e.target.value)} /></Field>
            <Field label="Shift Start Time *"><Input type="time" value={startTime} onChange={(e) => { setStartTime(e.target.value); setCustomEndDate(""); }} /></Field>
            <Field label="Shift End Time *"><Input type="time" value={endTime} onChange={(e) => { setEndTime(e.target.value); setCustomEndDate(""); }} /></Field>
            <Field label="Recurring Schedule">
              <select className={selectClass} value={recurrence} onChange={(e) => setRecurrence(e.target.value)}>
                <option value="once">One-Time Shift</option>
                <option value="daily">Every Night</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekends">Weekends</option>
                <option value="weekly">Weekly</option>
              </select>
            </Field>
            <Field label="Status">
              <select className={selectClass} value={publishStatus} onChange={(e) => setPublishStatus(e.target.value)}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </Field>
            {recurrence !== "once" && (
              <>
                <Field label="Repeat Until"><Input type="date" min={startDate} value={repeatUntil} onChange={(e) => setRepeatUntil(e.target.value)} /></Field>
                <p className="self-end text-sm text-muted-foreground">Leave blank to keep repeating. Shifts are generated two weeks ahead.</p>
              </>
            )}
            <Field label="General Patrol Instructions" className="md:col-span-2"><Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} /></Field>
          </div>
          {stops[0] && selectedSite(stops[0])?.timezone && (
            <p className="text-xs text-muted-foreground">All times use the first location&apos;s time zone: {selectedSite(stops[0]).timezone}.</p>
          )}

          <h3 className="font-semibold">Patrol Locations</h3>

          {stops.map((stop, index) => {
            const client = findClient(stop);
            const site = selectedSite(stop);
            const coords = coordinates(stop);
            const services: any[] = site?.contract_services || [];
            const span = windowOf(stop);
            const customWindow = Boolean(stop.window_start || stop.window_end);
            return (
              <div key={stop.key} className="rounded-lg border p-3">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5F0015] text-xs text-white">{index + 1}</span>
                    {site?.name || "Patrol Location"}
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="outline" disabled={index === 0} onClick={() => move(index, -1)}>Move Up</Button>
                    <Button type="button" size="sm" variant="outline" disabled={index === stops.length - 1} onClick={() => move(index, 1)}>Move Down</Button>
                    <Button type="button" size="sm" variant="outline" disabled={stops.length === 1} onClick={() => setStops((current) => current.filter((_, i) => i !== index))}>Remove</Button>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Client *" className="lg:col-span-2">
                    <select className={selectClass} value={stop.client_id} onChange={(e) => updateStop(index, { client_id: e.target.value, site_id: "", site_location_id: "", ...billingFor(stop, null, "") })}>
                      <option value="">Select client</option>
                      {options.clients?.map((item: any) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Service Location *" className="lg:col-span-2">
                    <select className={selectClass} value={stop.site_id} onChange={(e) => {
                      const nextSite = client?.sites?.find((item: any) => String(item.id) === e.target.value);
                      updateStop(index, { site_id: e.target.value, site_location_id: "", ...billingFor(stop, nextSite, "") });
                    }}>
                      <option value="">Select location</option>
                      {client?.sites?.map((item: any) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Registered Location" className="lg:col-span-2">
                    <select className={selectClass} value={stop.site_location_id} onChange={(e) => {
                      const specific = services.some((item) => item.site_location_id);
                      updateStop(index, { site_location_id: e.target.value, ...(specific && stop.contract_service_id ? billingFor(stop, site, e.target.value) : {}) });
                    }}>
                      <option value="">Site coordinates</option>
                      {site?.locations?.map((item: any) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                  </Field>
                  <Field label="GPS Coordinates" className="lg:col-span-2">
                    <Input readOnly value={Number.isFinite(coords.latitude) && Number.isFinite(coords.longitude) ? `${coords.latitude}, ${coords.longitude}` : site ? "No GPS coordinates saved" : ""} />
                  </Field>
                  <Field label="Service Address" className="sm:col-span-2 lg:col-span-4"><Input readOnly value={site?.address || ""} /></Field>
                  {numberField(index, "required_visits", "Required Visits Per Shift *", 1)}
                  {numberField(index, "minimum_stay_minutes", "Minimum Stay (Minutes) *", 1)}
                  {numberField(index, "minimum_interval_minutes", "Minimum Visit Interval (Minutes)", 0)}
                  {numberField(index, "geofence_radius_meters", "Geofence Radius (Meters)", 1)}
                  <Field label="Patrol Window Start *"><Input type="time" value={span.window_start} onChange={(e) => updateStop(index, { ...span, window_start: e.target.value })} /></Field>
                  <Field label="Patrol Window End *"><Input type="time" value={span.window_end} onChange={(e) => updateStop(index, { ...span, window_end: e.target.value })} /></Field>
                  {numberField(index, "required_photos", "Minimum Required Photos", 0)}
                  <Field label="Billing Rate Per Visit"><Input type="number" min={0} step="0.01" value={stop.billing_rate} onChange={(e) => updateStop(index, { billing_rate: e.target.value })} /></Field>
                  {services.length > 0 && (
                    <Field label="Contract Service" className="sm:col-span-2 lg:col-span-4">
                      <select className={selectClass} value={stop.contract_service_id} onChange={(e) => {
                        const service = services.find((item) => String(item.id) === e.target.value);
                        updateStop(index, { contract_service_id: e.target.value, billing_rate: service ? String(service.selling_rate ?? "") : stop.billing_rate });
                      }}>
                        <option value="">No contract service</option>
                        {services.map((item) => (
                          <option key={item.id} value={item.id}>
                            Contract service #{item.id} · {item.selling_rate}{item.site_location_id ? ` · ${site?.locations?.find((l: any) => l.id === item.site_location_id)?.name || "location"}` : ""}
                          </option>
                        ))}
                      </select>
                    </Field>
                  )}
                  <Field label="Site-Specific Patrol Instructions" className="sm:col-span-2 lg:col-span-4"><Textarea value={stop.instructions} onChange={(e) => updateStop(index, { instructions: e.target.value })} /></Field>
                </div>
                <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
                  <span>Total Inspection Time: {duration(stop.required_visits * stop.minimum_stay_minutes)}</span>
                  {customWindow
                    ? <button type="button" className="underline" onClick={() => updateStop(index, { window_start: "", window_end: "" })}>Use shift times as the window</button>
                    : <span>Window follows the shift times.</span>}
                </div>
              </div>
            );
          })}

          <Button type="button" variant="outline" onClick={() => setStops((current) => [...current, emptyStop()])}>+ Add Patrol Location</Button>
        </div>

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="mr-auto font-semibold">Patrol Route{previewing ? <span className="ml-2 text-sm font-normal text-muted-foreground">Calculating…</span> : null}</h3>
            <Button type="button" variant="outline" onClick={() => refreshPreview(false)}>Show Route</Button>
            <Button type="button" variant="outline" disabled={stops.length < 3} title={stops.length < 3 ? "Add three or more locations to optimize" : undefined} onClick={() => refreshPreview(true)}>Optimize Route</Button>
          </div>
          {notice && <p className="text-sm text-green-700">{notice}</p>}
          {preview && !problem && (
            <>
              <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
                {[
                  ["Total Clients", preview.clients],
                  ["Service Locations", preview.locations],
                  ["Required Visits", preview.visits],
                  ["Shift Length", duration(preview.shift_minutes)],
                  ["Inspection Time", duration(preview.inspection_minutes)],
                  ["Driving Time", duration(preview.driving_minutes)],
                  ["Driving Distance", `${Math.round((preview.distance_meters || 0) / 100) / 10} km`],
                  ["Remaining Capacity", duration(preview.remaining_minutes)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-muted p-3">
                    <div className="text-xs text-muted-foreground">{label}</div>
                    <div className="text-base font-semibold">{value}</div>
                  </div>
                ))}
              </div>
              {(preview.warnings || []).map((warning: string) => (
                <div key={warning} role="alert" className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  {warning}
                </div>
              ))}
            </>
          )}
          <MobilePatrolMap
            points={points}
            polylines={problem ? [] : preview?.route?.polylines || []}
            drawDrivingRoute
            onDrivingRoute={(route) => setDrivingRoute((current) => (current?.routeKey === route.routeKey ? current : route))}
          />
          {stops.length > 0 && (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    {["Stop", "Client", "Location", "Visits", "Stay / Visit", "Time Window", "Total Stay", "Rate / Visit"].map((h) => <th key={h} className="p-2">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {stops.map((stop, index) => (
                    <tr key={stop.key} className="border-b last:border-0">
                      <td className="p-2">{index + 1}</td>
                      <td className="p-2">{findClient(stop)?.name || "—"}</td>
                      <td className="p-2">{selectedSite(stop)?.name || "—"}</td>
                      <td className="p-2">{stop.required_visits}</td>
                      <td className="p-2 whitespace-nowrap">{stop.minimum_stay_minutes} min</td>
                      <td className="p-2 whitespace-nowrap">{windowOf(stop).window_start} - {windowOf(stop).window_end}</td>
                      <td className="p-2 whitespace-nowrap">{duration(stop.required_visits * stop.minimum_stay_minutes)}</td>
                      <td className="p-2">{stop.billing_rate || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!problem && preview?.sequence?.length > stops.length && (
            <details className="rounded-lg border p-3 text-sm">
              <summary className="cursor-pointer font-medium">Planned visit order ({preview.sequence.length} visits)</summary>
              <ol className="mt-2 grid gap-1 sm:grid-cols-2">
                {preview.sequence.map((visit: any, index: number) => (
                  <li key={index}><span className="font-mono">{visit.starts_at}</span> · Stop {visit.stop} {visit.site_name} (visit {visit.visit_number})</li>
                ))}
              </ol>
            </details>
          )}
        </div>
        <div className="sticky -bottom-6 -mx-6 -mb-6 border-t bg-background px-6 py-3">
          {error && <p role="alert" className="mb-2 text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button className="bg-[#5F0015] text-white" disabled={saving} onClick={save}>{saving ? "Saving..." : "Save Patrol Shift"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
