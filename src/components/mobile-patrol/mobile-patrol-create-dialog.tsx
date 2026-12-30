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
  const [openStop, setOpenStop] = useState<number | null>(null);
  const [addVehicleOpen, setAddVehicleOpen] = useState(false);
  const [routeDetailsOpen, setRouteDetailsOpen] = useState(false);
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
    setOpenStop(null); setAddVehicleOpen(false); setRouteDetailsOpen(false);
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
      <DialogContent aria-describedby={undefined} className="flex max-h-[92vh] flex-col gap-3 overflow-hidden p-4 sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle>Mobile Security Patrol</DialogTitle>
        </DialogHeader>
        <div className="grid min-h-0 flex-1 gap-3 overflow-y-auto lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <div className="min-w-0 space-y-2">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <Field label="Route Name *" className="col-span-2"><Input className="h-8" value={routeName} onChange={(e) => setRouteName(e.target.value)} /></Field>
              <Field label="Officer *">
                <select className={selectClass} value={guardId} onChange={(e) => setGuardId(e.target.value)}>
                  <option value="">Select Officer</option>
                  {options.guards?.map((guard: any) => <option key={guard.id} value={guard.id}>{guard.full_name}</option>)}
                </select>
              </Field>
              <Field label="Vehicle *">
                <select className={selectClass} value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                  <option value="">Select Vehicle</option>
                  {options.vehicles?.map((vehicle: any) => <option key={vehicle.id} value={vehicle.id}>{vehicle.name}{vehicle.plate_number ? ` (${vehicle.plate_number})` : ""}</option>)}
                </select>
              </Field>
              <Field label="Start Date *"><Input className="h-8" type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setCustomEndDate(""); }} /></Field>
              <Field label="End Date *"><Input className="h-8" type="date" min={startDate} value={endDate} onChange={(e) => setCustomEndDate(e.target.value)} /></Field>
              <Field label="Start *"><Input className="h-8" type="time" value={startTime} onChange={(e) => { setStartTime(e.target.value); setCustomEndDate(""); }} /></Field>
              <Field label="End *"><Input className="h-8" type="time" value={endTime} onChange={(e) => { setEndTime(e.target.value); setCustomEndDate(""); }} /></Field>
              <Field label="Repeats">
                <select className={selectClass} value={recurrence} onChange={(e) => setRecurrence(e.target.value)}>
                  <option value="once">One-Time</option>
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
              {recurrence !== "once" && <Field label="Repeat Until"><Input className="h-8" type="date" min={startDate} value={repeatUntil} onChange={(e) => setRepeatUntil(e.target.value)} /></Field>}
            </div>
            <button type="button" className="text-xs font-medium text-[#5F0015] underline" onClick={() => setAddVehicleOpen((open) => !open)}>{addVehicleOpen ? "Hide new vehicle" : "Add vehicle"}</button>
            {addVehicleOpen && (
              <div className="flex flex-wrap gap-2">
                <Input className="h-8" aria-label="New vehicle name" placeholder="Vehicle name" value={vehicleName} onChange={(e) => setVehicleName(e.target.value)} />
                <Input className="h-8" aria-label="Plate number" placeholder="Plate" value={vehiclePlate} onChange={(e) => setVehiclePlate(e.target.value)} />
                <Button type="button" size="sm" variant="outline" disabled={!vehicleName.trim()} onClick={addVehicle}>Save vehicle</Button>
              </div>
            )}
            {stops[0] && selectedSite(stops[0])?.timezone && (
              <p className="text-xs text-muted-foreground">Times use {selectedSite(stops[0]).timezone}.</p>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Stops</h3>
              <Button type="button" size="sm" variant="outline" onClick={() => setStops((current) => [...current, emptyStop()])}>+ Add stop</Button>
            </div>
            {stops.map((stop, index) => {
              const client = findClient(stop);
              const site = selectedSite(stop);
              const coords = coordinates(stop);
              const services: any[] = site?.contract_services || [];
              const span = windowOf(stop);
              return (
                <div key={stop.key} className="rounded-md border p-2">
                  <div className="grid grid-cols-2 items-end gap-2 md:grid-cols-6">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5F0015] text-xs text-white">{index + 1}</span>
                    <select aria-label={`Stop ${index + 1} client`} className={selectClass} value={stop.client_id} onChange={(e) => updateStop(index, { client_id: e.target.value, site_id: "", site_location_id: "", ...billingFor(stop, null, "") })}>
                      <option value="">Client</option>
                      {options.clients?.map((item: any) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                    <select aria-label={`Stop ${index + 1} location`} className={selectClass} value={stop.site_id} onChange={(e) => {
                      const nextSite = client?.sites?.find((item: any) => String(item.id) === e.target.value);
                      updateStop(index, { site_id: e.target.value, site_location_id: "", ...billingFor(stop, nextSite, "") });
                    }}>
                      <option value="">Location</option>
                      {client?.sites?.map((item: any) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                    <Input aria-label={`Stop ${index + 1} visits`} className="h-8" type="number" min={1} value={stop.required_visits} onChange={(e) => updateStop(index, { required_visits: Number(e.target.value) })} />
                    <Input aria-label={`Stop ${index + 1} stay minutes`} className="h-8" type="number" min={1} value={stop.minimum_stay_minutes} onChange={(e) => updateStop(index, { minimum_stay_minutes: Number(e.target.value) })} />
                    <Input aria-label={`Stop ${index + 1} rate`} className="h-8" type="number" min={0} step="0.01" placeholder="Rate" value={stop.billing_rate} onChange={(e) => updateStop(index, { billing_rate: e.target.value })} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs">
                    <button type="button" className="underline" disabled={index === 0} onClick={() => move(index, -1)}>Up</button>
                    <button type="button" className="underline" disabled={index === stops.length - 1} onClick={() => move(index, 1)}>Down</button>
                    <button type="button" className="underline" disabled={stops.length === 1} onClick={() => setStops((current) => current.filter((_, i) => i !== index))}>Remove</button>
                    <button type="button" className="underline" onClick={() => setOpenStop(openStop === index ? null : index)}>{openStop === index ? "Hide details" : "Details"}</button>
                    <span className="text-muted-foreground">{stop.required_visits} visits · {stop.minimum_stay_minutes} min stay</span>
                  </div>
                  {openStop === index && (
                    <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
                      <Field label="Registered Location" className="col-span-2">
                        <select className={selectClass} value={stop.site_location_id} onChange={(e) => {
                          const specific = services.some((item) => item.site_location_id);
                          updateStop(index, { site_location_id: e.target.value, ...(specific && stop.contract_service_id ? billingFor(stop, site, e.target.value) : {}) });
                        }}>
                          <option value="">Site coordinates</option>
                          {site?.locations?.map((item: any) => <option key={item.id} value={item.id}>{item.name}</option>)}
                        </select>
                      </Field>
                      <Field label="GPS" className="col-span-2"><Input className="h-8" readOnly value={Number.isFinite(coords.latitude) && Number.isFinite(coords.longitude) ? `${coords.latitude}, ${coords.longitude}` : ""} /></Field>
                      <Field label="Address" className="col-span-2 md:col-span-4"><Input className="h-8" readOnly value={site?.address || ""} /></Field>
                      {numberField(index, "minimum_interval_minutes", "Interval min", 0)}
                      {numberField(index, "geofence_radius_meters", "Radius m", 1)}
                      <Field label="Window Start"><Input className="h-8" type="time" value={span.window_start} onChange={(e) => updateStop(index, { ...span, window_start: e.target.value })} /></Field>
                      <Field label="Window End"><Input className="h-8" type="time" value={span.window_end} onChange={(e) => updateStop(index, { ...span, window_end: e.target.value })} /></Field>
                      {numberField(index, "required_photos", "Photos", 0)}
                      {services.length > 0 && (
                        <Field label="Contract" className="col-span-2">
                          <select className={selectClass} value={stop.contract_service_id} onChange={(e) => {
                            const service = services.find((item) => String(item.id) === e.target.value);
                            updateStop(index, { contract_service_id: e.target.value, billing_rate: service ? String(service.selling_rate ?? "") : stop.billing_rate });
                          }}>
                            <option value="">No contract</option>
                            {services.map((item) => <option key={item.id} value={item.id}>{item.selling_rate}</option>)}
                          </select>
                        </Field>
                      )}
                      <Field label="Stop instructions" className="col-span-2 md:col-span-4"><Input className="h-8" value={stop.instructions} onChange={(e) => updateStop(index, { instructions: e.target.value })} /></Field>
                    </div>
                  )}
                </div>
              );
            })}
            <Field label="Route instructions"><Input className="h-8" value={instructions} onChange={(e) => setInstructions(e.target.value)} /></Field>
          </div>
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="mr-auto text-sm font-semibold">Route{previewing ? " …" : ""}</h3>
              <Button type="button" size="sm" variant="outline" disabled={stops.length < 3} onClick={() => refreshPreview(true)}>Optimize</Button>
            </div>
            {notice && <p className="text-xs text-green-700">{notice}</p>}
            {preview && !problem && (
              <p className="text-xs text-muted-foreground">
                {preview.visits} visits · {duration(preview.inspection_minutes)} on site · {duration(preview.driving_minutes)} driving · {Math.round((preview.distance_meters || 0) / 100) / 10} km
              </p>
            )}
            {(preview?.warnings || []).filter((warning: string) => !/unavailable/i.test(warning)).map((warning: string) => (
              <p key={warning} role="alert" className="text-xs text-amber-800">{warning}</p>
            ))}
            <MobilePatrolMap
              height={220}
              points={points}
              polylines={problem ? [] : preview?.route?.polylines || []}
              drawDrivingRoute
              onDrivingRoute={(route) => setDrivingRoute((current) => (current?.routeKey === route.routeKey ? current : route))}
            />
            <button type="button" className="text-xs font-medium underline" onClick={() => setRouteDetailsOpen((open) => !open)}>{routeDetailsOpen ? "Hide route details" : "Show route details"}</button>
            {routeDetailsOpen && preview?.sequence?.length > 0 && (
              <ol className="max-h-40 space-y-1 overflow-y-auto text-xs">
                {preview.sequence.map((visit: any, index: number) => (
                  <li key={index}>{visit.starts_at} · Stop {visit.stop} {visit.site_name}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
        <div className="border-t pt-2">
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
