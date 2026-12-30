// components/duty-schedule/duty-schedule-create-form.tsx

"use client";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ReactNode, useState, useEffect } from 'react';
import Image from "next/image";
import { FloatingLabelInput } from "../ui/floating-input";
import { FloatingLabelTextarea } from "../ui/floating-textarea";
import { Input } from "@/components/ui/input";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { createDutySchedule } from "@/store/slices/duty-schedule.slice";
import { fetchSites } from "@/store/slices/siteSlice";
import { fetchSiteLocations } from "@/store/slices/siteLocationSlice";
import { fetchClientContractServices } from "@/store/slices/client-contract-service.slice";
import { fetchDutyTimeTypes } from "@/store/slices/dutyTimeTypesSlice";
import { CreateDutyScheduleDto } from "@/app/types/duty-schedule";
import { Site } from "@/app/types/site";
import { SiteLocation } from "@/app/types/siteLocation.types";
import { ClientContractService } from "@/app/types/client-contract-service";
import { DutyTimeType } from "@/app/types/dutyTimeType";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import SweetAlertService from "@/lib/sweetAlert";
import { DialogActionFooter } from "../shared/dialog-action-footer";
import { EntityFieldWithCreate } from "../shared/entity-field-with-create";
import { AsyncEntitySelect } from "../ui/async-entity-select";
import { CreateSiteWithClientForm } from "@/components/clients/create-site-with-client-form";
import { SiteLocationCreateForm } from "@/components/site-location/site-location-create-form";
import { ClientContractServiceCreateForm } from "@/components/client-contract-service/client-contract-service-create-form";
import { DutyTimeTypeCreateForm } from "@/components/duty-time-type/duty-time-type-create-form";
import { Switch } from "../ui/switch";
import {
  Building,
  MapPin,
  Calendar,
  Clock,
  Users,
  Package,
  FileText,
  Repeat,
  AlertCircle,
  Target,
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

// Schedule types
const scheduleTypes = [
  { value: "one_time", label: "One Time" },
  { value: "recurring", label: "Recurring" },
];

// Service modes
const serviceModes = [
  { value: "continuous_shift", label: "Continuous Shift" },
  { value: "patrol_visits", label: "Patrol Visits" },
];

// Recurrence frequencies
const recurrenceFrequencies = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom" },
];

// Weekdays
const weekdays = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
];

// Timezone Display Component - Full Width Responsive
const TimezoneInfo = ({ siteTimezone }: { siteTimezone?: string }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const deviceTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!siteTimezone) return null;

  const siteTime = currentTime.toLocaleTimeString('en-US', {
    timeZone: siteTimezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const siteName = siteTimezone.split('/').pop()?.replace('_', ' ') || siteTimezone;

  return (
    <p className="text-xs text-muted-foreground">
      Site time {siteTime} · {siteName}
      {deviceTimezone !== siteTimezone ? ` · Your time ${currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ""}
    </p>
  );
};

// Zod schema
const dutyScheduleSchema = z.object({
  site_id: z.number()
    .min(1, { message: "Site is required" }),

  site_location_id: z.number()
    .optional()
    .nullable(),

  client_contract_service_id: z.number()
    .optional()
    .nullable(),

  duty_time_type_id: z.number()
    .optional()
    .nullable(),

  title: z.string()
    .min(1, { message: "Title is required" })
    .max(200, { message: "Title must be less than 200 characters" }),

  description: z.string().optional().nullable(),

  schedule_type: z.string()
    .min(1, { message: "Schedule type is required" }),

  service_mode: z.string()
    .min(1, { message: "Service mode is required" }),

  required_visits: z.number()
    .optional()
    .nullable()
    .refine((val) => {
      if (val === null || val === undefined) return true;
      return val >= 1 && val <= 20;
    }, { message: "Required visits must be between 1 and 20" }),

  start_date: z.string()
    .min(1, { message: "Start date is required" }),

  end_date: z.string()
    .optional()
    .nullable(),

  is_open_ended: z.boolean(),

  recurrence_frequency: z.string()
    .optional()
    .nullable(),

  recurrence_interval: z.number()
    .min(1, { message: "Interval must be at least 1" })
    .optional()
    .nullable(),

  recurrence_days: z.array(z.string())
    .optional()
    .nullable(),

  start_time: z.string()
    .min(1, { message: "Start time is required" }),

  end_time: z.string()
    .min(1, { message: "End time is required" }),

  guards_required: z.number()
    .min(1, { message: "At least 1 guard is required" })
    .max(50, { message: "Maximum 50 guards allowed" }),

  required_hours: z.number()
    .min(0.5, { message: "Minimum 0.5 hours required" })
    .max(24, { message: "Maximum 24 hours allowed" })
    .optional()
    .nullable(),

  guard_pay_basis: z.enum(['per_shift', 'per_hour', 'per_visit']).optional().nullable(),
  guard_pay_rate: z.number().min(0, { message: "Pay rate must be 0 or greater" }).optional().nullable(),

  mandatory_check_in_time: z.string()
    .optional()
    .nullable(),

  status: z.string(),
  is_active: z.boolean(),
  notes: z.string().optional().nullable(),
}).refine((data) => {
  // If service_mode is patrol_visits, required_visits must be provided
  if (data.service_mode === 'patrol_visits') {
    return data.required_visits !== null && data.required_visits !== undefined && data.required_visits > 0;
  }
  return true;
}, {
  message: "Required visits is mandatory for Patrol Visits mode",
  path: ["required_visits"]
});

type DutyScheduleFormData = z.infer<typeof dutyScheduleSchema>;

interface DutyScheduleCreateFormProps {
  trigger: ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: (schedule?: any) => void;
}

export function DutyScheduleCreateForm({
  trigger,
  isOpen,
  onOpenChange,
  onSuccess
}: DutyScheduleCreateFormProps) {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedWeekdays, setSelectedWeekdays] = useState<string[]>([]);
  const [selectedSiteTimezone, setSelectedSiteTimezone] = useState<string | undefined>(undefined);
  const [siteCreateOpen, setSiteCreateOpen] = useState(false);
  const [locationCreateOpen, setLocationCreateOpen] = useState(false);
  const [serviceCreateOpen, setServiceCreateOpen] = useState(false);
  const [dutyTimeTypeCreateOpen, setDutyTimeTypeCreateOpen] = useState(false);
  const [weekdayGuards, setWeekdayGuards] = useState<Record<string, string>>({
    "1": "",
    "2": "",
    "3": "",
    "4": "",
    "5": "",
    "6": "",
    "7": "",
  });

  // Redux states
  const { sites } = useAppSelector((state) => state.site);
  const { siteLocations } = useAppSelector((state) => state.siteLocation);
  const { items: clientContractServices } = useAppSelector((state) => state.clientContractService);
  const { dutyTimeTypes } = useAppSelector((state) => state.dutyTimeTypes);

  // Search states
  const [moreOptionsOpen, setMoreOptionsOpen] = useState(false);
  const [siteSearch, setSiteSearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [serviceSearch, setServiceSearch] = useState("");
  const [dutyTimeTypeSearch, setDutyTimeTypeSearch] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<DutyScheduleFormData>({
    resolver: zodResolver(dutyScheduleSchema),
    defaultValues: {
      site_id: undefined,
      site_location_id: null,
      client_contract_service_id: null,
      duty_time_type_id: null,
      title: "",
      description: "",
      schedule_type: "recurring",
      service_mode: "continuous_shift",
      required_visits: null,
      start_date: "",
      end_date: "",
      is_open_ended: false,
      recurrence_frequency: "daily",
      recurrence_interval: 1,
      recurrence_days: [],
      start_time: "08:00",
      end_time: "16:00",
      guards_required: 1,
      required_hours: 8,
      guard_pay_basis: null,
      guard_pay_rate: null,
      mandatory_check_in_time: null,
      status: "active",
      is_active: true,
      notes: "",
    },
    mode: "onBlur"
  });

  const formValues = watch();
  const isPatrolMode = formValues.service_mode === 'patrol_visits';
  const selectedSite = sites.find((s: Site) => s.id === formValues.site_id);

  // Fetch data when dialog opens
  useEffect(() => {
    if (isOpen) {
      dispatch(fetchSites({ page: 1, per_page: 100, is_active: true }));
      dispatch(fetchDutyTimeTypes({ page: 1, per_page: 100, is_active: true }));
    }
  }, [isOpen, dispatch]);

  // Fetch locations when site is selected
  useEffect(() => {
    if (formValues.site_id) {
      dispatch(fetchSiteLocations({
        page: 1,
        per_page: 100,
        is_active: true,
        site_id: formValues.site_id
      }));
    }
  }, [formValues.site_id, dispatch]);

  // Fetch client contract services when site is selected
  useEffect(() => {
    if (formValues.site_id) {
      dispatch(fetchClientContractServices({
        page: 1,
        per_page: 100,
        is_active: true,
        site_id: formValues.site_id
      }));
    }
  }, [formValues.site_id, dispatch]);

  // Search effects
  useEffect(() => {
    const timer = setTimeout(() => {
      if (siteSearch.trim() || siteSearch === "") {
        dispatch(fetchSites({
          page: 1,
          per_page: 10,
          is_active: true,
          search: siteSearch.trim()
        }));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [siteSearch, dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (serviceSearch.trim() || serviceSearch === "") {
        dispatch(fetchClientContractServices({
          page: 1,
          per_page: 10,
          is_active: true,
          search: serviceSearch.trim(),
          site_id: formValues.site_id
        }));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [serviceSearch, dispatch, formValues.site_id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (dutyTimeTypeSearch.trim() || dutyTimeTypeSearch === "") {
        dispatch(fetchDutyTimeTypes({
          page: 1,
          per_page: 10,
          is_active: true,
          search: dutyTimeTypeSearch.trim()
        }));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [dutyTimeTypeSearch, dispatch]);

  // Handle weekday toggle
  const toggleWeekday = (day: string) => {
    const current = selectedWeekdays;
    const updated = current.includes(day)
      ? current.filter(d => d !== day)
      : [...current, day];
    setSelectedWeekdays(updated);
    setValue("recurrence_days", updated, { shouldValidate: true });
  };

  // Auto-calculate required hours
  useEffect(() => {
    if (formValues.start_time && formValues.end_time) {
      const start = formValues.start_time.split(':').map(Number);
      const end = formValues.end_time.split(':').map(Number);
      let hours = end[0] - start[0];
      const minutes = end[1] - start[1];

      if (hours < 0 || (hours === 0 && minutes < 0)) {
        hours += 24;
      }

      const totalHours = hours + (minutes / 60);
      if (totalHours > 0) {
        setValue("required_hours", Math.round(totalHours * 100) / 100);
      }
    }
  }, [formValues.start_time, formValues.end_time, setValue]);

  const onSubmit = async (data: DutyScheduleFormData) => {
    setIsLoading(true);
    try {
      const submitData: CreateDutyScheduleDto = {
        site_id: data.site_id,
        site_location_id: data.site_location_id || null,
        client_contract_service_id: data.schedule_type === 'recurring' ? null : (data.client_contract_service_id || null),
        duty_time_type_id: data.duty_time_type_id || null,
        title: data.title.trim(),
        description: data.description?.trim() || null,
        schedule_type: data.schedule_type as 'one_time' | 'recurring',
        service_mode: data.service_mode as 'continuous_shift' | 'patrol_visits',
        required_visits: data.service_mode === 'patrol_visits' ? data.required_visits : null,
        start_date: data.start_date,
        end_date: data.is_open_ended ? null : data.end_date || null,
        is_open_ended: data.is_open_ended,
        recurrence_frequency: data.schedule_type === 'recurring' ? (data.recurrence_frequency as any) : null,
        recurrence_interval: data.schedule_type === 'recurring' ? (data.recurrence_interval || 1) : null,
        recurrence_days: data.schedule_type === 'recurring' && data.recurrence_frequency === 'weekly'
          ? data.recurrence_days || []
          : null,
        start_time: data.start_time,
        end_time: data.end_time,
        guards_required: data.guards_required,
        weekday_guards_required: Object.fromEntries(
          Object.entries(weekdayGuards)
            .filter(([, value]) => value !== "")
            .map(([day, value]) => [day, Number(value)])
        ),
        required_hours: data.required_hours || 0,
        guard_pay_basis: data.guard_pay_basis || null,
        guard_pay_rate:
          data.guard_pay_rate === null || data.guard_pay_rate === undefined || Number.isNaN(data.guard_pay_rate)
            ? null
            : data.guard_pay_rate,
        mandatory_check_in_time: data.mandatory_check_in_time || null,
        status: data.status,
        is_active: data.is_active,
        notes: data.notes?.trim() || null,
      };

      const result = await dispatch(createDutySchedule(submitData));

      if (createDutySchedule.fulfilled.match(result)) {
        SweetAlertService.success(
          'Schedule Created',
          `${data.title} has been created successfully.`
        ).then(() => {
          reset();
          setSelectedWeekdays([]);
          setSelectedSiteTimezone(undefined);
          onSuccess?.(result.payload);
          onOpenChange?.(false);
        });
      } else {
        throw result.payload;
      }
    } catch (error: unknown) {
      let errorMessage = "Failed to create schedule. Please try again.";

      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else if (error && typeof error === 'object') {
        if ('message' in error && typeof error.message === 'string') {
          errorMessage = error.message;
        }
      }

      SweetAlertService.error('Creation Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (open) {
      onOpenChange?.(true);
    } else {
      reset();
      setSelectedWeekdays([]);
      setSelectedSiteTimezone(undefined);
      setMoreOptionsOpen(false);
      onOpenChange?.(false);
    }
  };

  // Filter contract services by site ID
  const filteredContractServices = clientContractServices.filter(
    (service: ClientContractService) => service.client_contract_site_id === formValues.site_id
  );

  return (
    <>
    <Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>

      <DialogContent className="flex max-h-[92vh] w-[96vw] max-w-[96vw] flex-col gap-3 overflow-hidden p-4 sm:max-w-[1100px] dark:bg-gray-900">
        <div className="flex items-center justify-between gap-2 border-b pb-2 text-base font-semibold">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Image src="/images/logo.png" alt="" width={20} height={20} />
            Create Shift Schedule
          </DialogTitle>
          <TimezoneInfo siteTimezone={selectedSiteTimezone} />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <div className="col-span-2 space-y-1">
              <Label htmlFor="schedule-title" className="text-xs">Title *</Label>
              <Input id="schedule-title" className="h-8" {...register("title")} placeholder="Night Shift — Main Gate" disabled={isLoading} />
              {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Schedule Type *</Label>
              <Select value={formValues.schedule_type} onValueChange={(value) => {
                setValue("schedule_type", value, { shouldValidate: true });
                if (value === "one_time") {
                  setValue("recurrence_frequency", null);
                  setValue("recurrence_interval", null);
                  setValue("recurrence_days", []);
                  setSelectedWeekdays([]);
                }
                if (value === "recurring") setValue("client_contract_service_id", null);
              }}>
                <SelectTrigger className="h-8"><SelectValue placeholder="Select schedule type" /></SelectTrigger>
                <SelectContent>
                  {scheduleTypes.map((type) => <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Service Mode *</Label>
              <Select value={formValues.service_mode} onValueChange={(value) => {
                setValue("service_mode", value, { shouldValidate: true });
                setValue("required_visits", value === "patrol_visits" ? 2 : null);
              }}>
                <SelectTrigger className="h-8"><SelectValue placeholder="Select service mode" /></SelectTrigger>
                <SelectContent>
                  {serviceModes.map((mode) => <SelectItem key={mode.value} value={mode.value}>{mode.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <EntityFieldWithCreate
                label="Site"
                required
                error={errors.site_id?.message}
                createTitle="Create new site"
                onCreateClick={() => setSiteCreateOpen(true)}
                dropdown={
                  <AsyncEntitySelect
                    entity="site"
                    value={formValues.site_id || ""}
                    onChange={(value, item) => {
                      const siteId = Number(value) || 0;
                      setValue("site_id", siteId, { shouldValidate: true });
                      setValue("site_location_id", null);
                      setValue("client_contract_service_id", null);
                      const timezone = item && typeof item.timezone === "string" ? item.timezone : undefined;
                      setSelectedSiteTimezone(timezone);
                    }}
                    placeholder="Select site"
                    searchPlaceholder="Search sites..."
                    disabled={isLoading}
                    enabled={isOpen !== false}
                  />
                }
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Start Date *</Label>
              <Input type="date" className="h-8" {...register("start_date")} disabled={isLoading} />
              {errors.start_date && <p className="text-xs text-red-500">{errors.start_date.message}</p>}
            </div>
            <div className="space-y-1">
              <Label className="text-xs">End Date</Label>
              <Input type="date" className="h-8" {...register("end_date")} disabled={isLoading || formValues.is_open_ended} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{isPatrolMode ? "Window Start *" : "Start Time *"}</Label>
              <Input type="time" className="h-8" {...register("start_time")} disabled={isLoading} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{isPatrolMode ? "Window End *" : "End Time *"}</Label>
              <Input type="time" className="h-8" {...register("end_time")} disabled={isLoading} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Guards *</Label>
              <Input type="number" min={1} max={50} className="h-8" {...register("guards_required", { valueAsNumber: true })} disabled={isLoading} />
            </div>
            {isPatrolMode && (
              <div className="space-y-1">
                <Label className="text-xs">Required Visits *</Label>
                <Input type="number" min={1} max={20} className="h-8" {...register("required_visits", { valueAsNumber: true })} disabled={isLoading} />
                {errors.required_visits && <p className="text-xs text-red-500">{errors.required_visits.message}</p>}
              </div>
            )}
          </div>

          {formValues.schedule_type === "recurring" && (
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <div className="space-y-1">
                <Label className="text-xs">Repeats *</Label>
                <Select value={formValues.recurrence_frequency || ""} onValueChange={(value) => {
                  setValue("recurrence_frequency", value, { shouldValidate: true });
                  if (value !== "weekly") {
                    setValue("recurrence_days", []);
                    setSelectedWeekdays([]);
                  }
                }}>
                  <SelectTrigger className="h-8"><SelectValue placeholder="Select frequency" /></SelectTrigger>
                  <SelectContent>
                    {recurrenceFrequencies.map((freq) => <SelectItem key={freq.value} value={freq.value}>{freq.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Every</Label>
                <Input type="number" min={1} className="h-8" {...register("recurrence_interval", { valueAsNumber: true })} disabled={isLoading} />
              </div>
              {formValues.recurrence_frequency === "weekly" && (
                <div className="col-span-2 flex flex-wrap items-end gap-1">
                  {weekdays.map((day) => (
                    <Button key={day.value} type="button" size="sm" variant={selectedWeekdays.includes(day.value) ? "default" : "outline"} className="h-8 px-2 text-xs" onClick={() => toggleWeekday(day.value)} disabled={isLoading}>
                      {day.label.substring(0, 3)}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button type="button" className="self-start text-xs font-medium text-[#5F0015] underline" onClick={() => setMoreOptionsOpen((open) => !open)}>
            {moreOptionsOpen ? "Hide more options" : "More options"}
          </button>

          {moreOptionsOpen && (
            <div className="grid max-h-[40vh] grid-cols-2 gap-2 overflow-y-auto md:grid-cols-4">
              <div className="col-span-2">
                <EntityFieldWithCreate
                  label="Site Location (Optional)"
                  createTitle="Create new location"
                  createDisabled={!formValues.site_id}
                  onCreateClick={() => setLocationCreateOpen(true)}
                  dropdown={
                    <AsyncEntitySelect
                      entity="site_location"
                      value={formValues.site_location_id || ""}
                      onChange={(value) => setValue("site_location_id", Number(value) || 0, { shouldValidate: true })}
                      extraParams={formValues.site_id ? { site_id: formValues.site_id, is_active: true } : undefined}
                      placeholder={formValues.site_id ? "Select location" : "Select site first"}
                      disabled={isLoading || !formValues.site_id}
                      enabled={isOpen !== false && Boolean(formValues.site_id)}
                      searchPlaceholder="Search locations..."
                    />
                  }
                />
              </div>
              {formValues.schedule_type !== "recurring" && formValues.site_id && (
                <div className="col-span-2">
                  <EntityFieldWithCreate
                    label="Contract Service (Optional)"
                    createTitle="Create contract service"
                    onCreateClick={() => setServiceCreateOpen(true)}
                    dropdown={
                      <AsyncEntitySelect
                        entity="client_contract_service"
                        value={formValues.client_contract_service_id || ""}
                        onChange={(value) => setValue("client_contract_service_id", Number(value) || 0, { shouldValidate: true })}
                        extraParams={{ site_id: formValues.site_id, is_active: true }}
                        placeholder="Select contract service"
                        disabled={isLoading}
                        enabled={isOpen !== false}
                        searchPlaceholder="Search contract services..."
                      />
                    }
                  />
                </div>
              )}
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">Description</Label>
                <Input className="h-8" {...register("description")} disabled={isLoading} />
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">Notes</Label>
                <Input className="h-8" {...register("notes")} disabled={isLoading} />
              </div>
              <label className="flex items-center gap-2 text-xs">
                <Switch checked={formValues.is_open_ended} onCheckedChange={(checked) => { setValue("is_open_ended", checked); if (checked) setValue("end_date", null); }} disabled={isLoading} />
                Open ended
              </label>
              <div className="space-y-1">
                <Label className="text-xs">Required Hours</Label>
                <Input type="number" step="0.5" className="h-8" {...register("required_hours", { valueAsNumber: true })} disabled={isLoading} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Pay Basis</Label>
                <Select value={formValues.guard_pay_basis || "none"} onValueChange={(value) => {
                  setValue("guard_pay_basis", value === "none" ? null : (value as "per_shift" | "per_hour" | "per_visit"), { shouldValidate: true });
                  if (value === "none") setValue("guard_pay_rate", null);
                }}>
                  <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No pay rate</SelectItem>
                    <SelectItem value="per_shift">Per shift</SelectItem>
                    <SelectItem value="per_hour">Per hour</SelectItem>
                    <SelectItem value="per_visit">Per visit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Pay Rate</Label>
                <Input type="number" step="0.01" min={0} className="h-8" disabled={isLoading || !formValues.guard_pay_basis} {...register("guard_pay_rate", { setValueAs: (v) => (v === "" || v === null || v === undefined ? null : Number(v)) })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Mandatory Check-in</Label>
                <Input type="time" className="h-8" {...register("mandatory_check_in_time")} disabled={isLoading} />
              </div>
              <div className="col-span-2">
                <EntityFieldWithCreate
                  label="Duty Time Type"
                  createTitle="Create duty time type"
                  onCreateClick={() => setDutyTimeTypeCreateOpen(true)}
                  dropdown={
                    <AsyncEntitySelect
                      entity="duty_time_type"
                      value={formValues.duty_time_type_id || ""}
                      onChange={(value) => setValue("duty_time_type_id", Number(value) || 0, { shouldValidate: true })}
                      placeholder="Select duty time type"
                      disabled={isLoading}
                      enabled={isOpen !== false}
                      searchPlaceholder="Search duty time types..."
                    />
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Status</Label>
                <Select value={formValues.status} onValueChange={(value) => setValue("status", value, { shouldValidate: true })}>
                  <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <label className="flex items-center gap-2 text-xs">
                <Switch checked={formValues.is_active} onCheckedChange={(checked) => setValue("is_active", checked)} disabled={isLoading} />
                Active
              </label>
              <div className="col-span-2 grid grid-cols-7 gap-1 md:col-span-4">
                {[["1", "Mon"], ["2", "Tue"], ["3", "Wed"], ["4", "Thu"], ["5", "Fri"], ["6", "Sat"], ["7", "Sun"]].map(([day, label]) => (
                  <div key={day} className="space-y-1">
                    <Label className="text-[10px]">{label}</Label>
                    <Input type="number" min={1} className="h-8 px-1" value={weekdayGuards[day]} onChange={(event) => setWeekdayGuards((previous) => ({ ...previous, [day]: event.target.value }))} disabled={isLoading} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <DialogActionFooter
            cancelText="Cancel"
            submitText="Create Schedule"
            isSubmitting={isLoading}
            submitColor="bg-[#5F0015] hover:bg-[#4a0010]"
            onSubmit={handleSubmit(onSubmit)}
          />
        </form>
      </DialogContent>
    </Dialog>

    <CreateSiteWithClientForm
      trigger={<div />}
      isOpen={siteCreateOpen}
      onOpenChange={setSiteCreateOpen}
      onSuccess={(site) => {
        dispatch(fetchSites({ page: 1, per_page: 100, is_active: true }));
        if (site?.id) {
          setValue("site_id", site.id, { shouldValidate: true });
          setValue("site_location_id", null);
          setValue("client_contract_service_id", null);
          setSelectedSiteTimezone(site.timezone || undefined);
        }
        setSiteCreateOpen(false);
      }}
    />

    {formValues.site_id ? (
      <SiteLocationCreateForm
        trigger={<div />}
        siteId={formValues.site_id}
        siteName={selectedSite?.site_name || selectedSite?.title}
        isOpen={locationCreateOpen}
        onOpenChange={setLocationCreateOpen}
        onSuccess={(location) => {
          dispatch(fetchSiteLocations({
            page: 1,
            per_page: 100,
            is_active: true,
            site_id: formValues.site_id,
          }));
          if (location?.id) {
            setValue("site_location_id", location.id, { shouldValidate: true });
          }
          setLocationCreateOpen(false);
        }}
      />
    ) : null}

    <ClientContractServiceCreateForm
      trigger={<div />}
      isOpen={serviceCreateOpen}
      onOpenChange={setServiceCreateOpen}
      onSuccess={() => {
        if (formValues.site_id) {
          dispatch(fetchClientContractServices({
            page: 1,
            per_page: 100,
            is_active: true,
            site_id: formValues.site_id,
          }));
        }
        setServiceCreateOpen(false);
      }}
    />

    <DutyTimeTypeCreateForm
      trigger={<div />}
      isOpen={dutyTimeTypeCreateOpen}
      onOpenChange={setDutyTimeTypeCreateOpen}
      onSuccess={() => {
        dispatch(fetchDutyTimeTypes({ page: 1, per_page: 100, is_active: true }));
        setDutyTimeTypeCreateOpen(false);
      }}
    />
    </>
  );
}
