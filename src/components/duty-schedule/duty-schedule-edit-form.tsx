// components/duty-schedule/duty-schedule-edit-form.tsx

"use client";

import { ClientContractService } from "@/app/types/client-contract-service";
import { DutySchedule, UpdateDutyScheduleDto } from "@/app/types/duty-schedule";
import { DutyTimeType } from "@/app/types/dutyTimeType";
import { Site } from "@/app/types/site";
import { SiteLocation } from "@/app/types/siteLocation.types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import SweetAlertService from "@/lib/sweetAlert";
import { fetchClientContractServices } from "@/store/slices/client-contract-service.slice";
import {
  fetchDutySchedule,
  updateDutySchedule,
} from "@/store/slices/duty-schedule.slice";
import { fetchDutyTimeTypes } from "@/store/slices/dutyTimeTypesSlice";
import { fetchSiteLocations } from "@/store/slices/siteLocationSlice";
import { fetchSites } from "@/store/slices/siteSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building,
  Calendar,
  Clock,
  FileText,
  MapPin,
  Package,
  Repeat,
  Target
} from "lucide-react";
import Image from "next/image";
import { ReactNode, useEffect, useState } from 'react';
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DialogActionFooter } from "../shared/dialog-action-footer";
import { EntityFieldWithCreate } from "../shared/entity-field-with-create";
import { AsyncEntitySelect } from "../ui/async-entity-select";
import { CreateSiteWithClientForm } from "@/components/clients/create-site-with-client-form";
import { SiteLocationCreateForm } from "@/components/site-location/site-location-create-form";
import { ClientContractServiceCreateForm } from "@/components/client-contract-service/client-contract-service-create-form";
import { DutyTimeTypeCreateForm } from "@/components/duty-time-type/duty-time-type-create-form";
import { FloatingLabelInput } from "../ui/floating-input";
import { EditScopeFields } from "../shared/edit-scope-fields";
import { ChangePreviewPanel } from "../shared/change-preview-panel";
import { GeneratedShiftPicker, GeneratedShiftOption, shiftsFromPreview } from "../shared/generated-shift-picker";
import { dutyScheduleService } from "@/service/duty-schedule.service";
import { format } from "date-fns";
import { FloatingLabelTextarea } from "../ui/floating-textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Switch } from "../ui/switch";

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

  const formatTime = (date: Date, timezone?: string) => {
    return date.toLocaleTimeString('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const getTimezoneName = (tz: string) => {
    return tz.split('/').pop()?.replace('_', ' ') || tz;
  };

  return (
    <div className="w-full p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
      <div className="flex items-center gap-2 mb-2 sm:mb-3">
        <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
        <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Timezone Information</span>
      </div>
      <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 sm:gap-3 text-sm">
        <div className="p-2 sm:p-3 bg-white dark:bg-gray-800 rounded-md border border-blue-100 dark:border-blue-900">
          <div className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 flex flex-wrap items-center justify-between gap-1">
            <span>Site Time</span>
            <span className="font-medium text-blue-600 dark:text-blue-400 truncate max-w-[100px] sm:max-w-none">
              {getTimezoneName(siteTimezone)}
            </span>
          </div>
          <div className="font-mono font-semibold text-blue-600 dark:text-blue-400 mt-1 text-sm sm:text-base">
            {formatTime(currentTime, siteTimezone)}
          </div>
        </div>
        <div className="p-2 sm:p-3 bg-white dark:bg-gray-800 rounded-md border border-green-100 dark:border-green-900">
          <div className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 flex flex-wrap items-center justify-between gap-1">
            <span>Device Time</span>
            <span className="font-medium text-green-600 dark:text-green-400 truncate max-w-[100px] sm:max-w-none">
              {getTimezoneName(deviceTimezone)}
            </span>
          </div>
          <div className="font-mono font-semibold text-green-600 dark:text-green-400 mt-1 text-sm sm:text-base">
            {formatTime(currentTime)}
          </div>
        </div>
      </div>
    </div>
  );
};

// Zod schema
const dutyScheduleSchema = z.object({
  site_id: z.number()
    .min(1, { message: "Site is required" })
    .optional(),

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
    .max(200, { message: "Title must be less than 200 characters" })
    .optional(),

  description: z.string().optional().nullable(),

  schedule_type: z.string()
    .min(1, { message: "Schedule type is required" })
    .optional(),

  service_mode: z.string()
    .min(1, { message: "Service mode is required" })
    .optional(),

  required_visits: z.number()
    .optional()
    .nullable()
    .refine((val) => {
      if (val === null || val === undefined) return true;
      return val >= 1 && val <= 20;
    }, { message: "Required visits must be between 1 and 20" }),

  start_date: z.string()
    .min(1, { message: "Start date is required" })
    .optional(),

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
    .min(1, { message: "Start time is required" })
    .optional(),

  end_time: z.string()
    .min(1, { message: "End time is required" })
    .optional(),

  guards_required: z.number()
    .min(1, { message: "At least 1 guard is required" })
    .max(50, { message: "Maximum 50 guards allowed" })
    .optional(),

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

interface DutyScheduleEditFormProps {
  trigger: ReactNode;
  item: DutySchedule;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DutyScheduleEditForm({
  trigger,
  item,
  isOpen,
  onOpenChange,
  onSuccess
}: DutyScheduleEditFormProps) {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [selectedWeekdays, setSelectedWeekdays] = useState<string[]>([]);
  const [selectedSiteTimezone, setSelectedSiteTimezone] = useState<string | undefined>(undefined);
  const [siteCreateOpen, setSiteCreateOpen] = useState(false);
  const [locationCreateOpen, setLocationCreateOpen] = useState(false);
  const [serviceCreateOpen, setServiceCreateOpen] = useState(false);
  const [dutyTimeTypeCreateOpen, setDutyTimeTypeCreateOpen] = useState(false);
  const [effectiveDate, setEffectiveDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedDutyIds, setSelectedDutyIds] = useState<number[]>([]);
  const [generatedShifts, setGeneratedShifts] = useState<GeneratedShiftOption[]>([]);
  const [weekdayGuards, setWeekdayGuards] = useState<Record<string, string>>({
    "1": "",
    "2": "",
    "3": "",
    "4": "",
    "5": "",
    "6": "",
    "7": "",
  });
  const [changePreview, setChangePreview] = useState<{
    will_change: { id: number; title: string; duty_date: string }[];
    locked: { id: number; title: string; duty_date: string }[];
    standing_schedule_changes: boolean;
    shifts?: GeneratedShiftOption[];
  } | null>(null);

  // Redux states
  const { sites } = useAppSelector((state) => state.site);
  const { siteLocations } = useAppSelector((state) => state.siteLocation);
  const { items: clientContractServices } = useAppSelector((state) => state.clientContractService);
  const { dutyTimeTypes } = useAppSelector((state) => state.dutyTimeTypes);

  // Search states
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

  // Load data when dialog opens
  useEffect(() => {
    if (!isOpen || !item?.id) {
      setChangePreview(null);
      return;
    }

    dutyScheduleService.previewChange(item.id, {
      action: "rewrite",
      effective_date: effectiveDate,
    })
      .then((result) => {
        const shifts = shiftsFromPreview(result.item);
        setChangePreview(result.item);
        setGeneratedShifts(shifts);
        setSelectedDutyIds(shifts.filter((shift) => shift.can_edit).map((shift) => shift.id));
      })
      .catch(() => {
        setChangePreview(null);
        setGeneratedShifts([]);
        setSelectedDutyIds([]);
      });
  }, [isOpen, item?.id, effectiveDate]);

  useEffect(() => {
    if (isOpen && item?.id) {
      loadItem();
    }
  }, [isOpen, item?.id]);

  // Fetch dropdown data when dialog opens
  useEffect(() => {
    if (isOpen) {
      dispatch(fetchSites({ page: 1, per_page: 100, is_active: true }));
      dispatch(fetchClientContractServices({ page: 1, per_page: 100, is_active: true }));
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
          search: serviceSearch.trim()
        }));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [serviceSearch, dispatch]);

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

  const loadItem = async () => {
    if (!item?.id) return;

    setIsFetching(true);
    try {
      const result = await dispatch(fetchDutySchedule(item.id));

      if (fetchDutySchedule.fulfilled.match(result)) {
        const data = result.payload.item;
        const days = data.recurrence_days || [];
        setSelectedWeekdays(days);

        // Set the timezone from the site data
        if (data.site?.timezone) {
          setSelectedSiteTimezone(data.site.timezone);
        }

        reset({
          site_id: data.site_id,
          site_location_id: data.site_location_id || null,
          client_contract_service_id: data.client_contract_service_id || null,
          duty_time_type_id: data.duty_time_type_id || null,
          title: data.title || "",
          description: data.description || "",
          schedule_type: data.schedule_type || "recurring",
          service_mode: data.service_mode || "continuous_shift",
          required_visits: data.required_visits || null,
          start_date: data.start_date || "",
          end_date: data.end_date || "",
          is_open_ended: data.is_open_ended || false,
          recurrence_frequency: data.recurrence_frequency || null,
          recurrence_interval: data.recurrence_interval || 1,
          recurrence_days: days,
          start_time: data.start_time || "08:00",
          end_time: data.end_time || "16:00",
          guards_required: data.guards_required || 1,
          required_hours: data.required_hours || 8,
          guard_pay_basis: data.guard_pay_basis || null,
          guard_pay_rate: data.guard_pay_rate ?? null,
          mandatory_check_in_time: data.mandatory_check_in_time || null,
          status: data.status || "active",
          is_active: data.is_active !== undefined ? data.is_active : true,
          notes: data.notes || "",
        });
        setWeekdayGuards({
          "1": data.weekday_guards_required?.["1"] ? String(data.weekday_guards_required["1"]) : "",
          "2": data.weekday_guards_required?.["2"] ? String(data.weekday_guards_required["2"]) : "",
          "3": data.weekday_guards_required?.["3"] ? String(data.weekday_guards_required["3"]) : "",
          "4": data.weekday_guards_required?.["4"] ? String(data.weekday_guards_required["4"]) : "",
          "5": data.weekday_guards_required?.["5"] ? String(data.weekday_guards_required["5"]) : "",
          "6": data.weekday_guards_required?.["6"] ? String(data.weekday_guards_required["6"]) : "",
          "7": data.weekday_guards_required?.["7"] ? String(data.weekday_guards_required["7"]) : "",
        });
      }
    } catch (error) {
      console.error("Failed to load schedule:", error);
      SweetAlertService.error('Error', 'Failed to load schedule details');
    } finally {
      setIsFetching(false);
    }
  };

  // Handle weekday toggle
  const toggleWeekday = (day: string) => {
    const current = selectedWeekdays;
    const updated = current.includes(day)
      ? current.filter(d => d !== day)
      : [...current, day];
    setSelectedWeekdays(updated);
    setValue("recurrence_days", updated, { shouldValidate: true });
  };

  const onSubmit = async (data: DutyScheduleFormData) => {
    if (!item?.id) return;

    setIsLoading(true);
    try {
      const normalizeTime = (value?: string | null) => (value ? value.slice(0, 5) : "");
      const sameValue = (left: unknown, right: unknown) => String(left ?? "") === String(right ?? "");
      const nextWeekdayGuards = Object.fromEntries(
        Object.entries(weekdayGuards)
          .filter(([, value]) => value !== "")
          .map(([day, value]) => [day, Number(value)])
      );
      const operationalUnchanged =
        sameValue(data.site_id, item.site_id)
        && sameValue(data.site_location_id || null, item.site_location_id)
        && sameValue(data.duty_time_type_id || null, item.duty_time_type_id)
        && sameValue(data.schedule_type, item.schedule_type)
        && sameValue(data.service_mode, item.service_mode)
        && sameValue(data.service_mode === 'patrol_visits' ? data.required_visits : null, item.required_visits)
        && sameValue(data.start_date, item.start_date)
        && sameValue(data.is_open_ended ? null : data.end_date || null, item.end_date)
        && Boolean(data.is_open_ended) === Boolean(item.is_open_ended)
        && sameValue(data.schedule_type === 'recurring' ? data.recurrence_frequency : null, item.recurrence_frequency)
        && sameValue(data.schedule_type === 'recurring' ? (data.recurrence_interval || 1) : null, item.recurrence_interval)
        && JSON.stringify(data.schedule_type === 'recurring' && data.recurrence_frequency === 'weekly' ? data.recurrence_days || [] : null)
          === JSON.stringify(item.recurrence_days)
        && normalizeTime(data.start_time) === normalizeTime(item.start_time)
        && normalizeTime(data.end_time) === normalizeTime(item.end_time)
        && sameValue(data.guards_required, item.guards_required)
        && JSON.stringify(nextWeekdayGuards) === JSON.stringify(item.weekday_guards_required || {})
        && sameValue(data.required_hours || 0, item.required_hours)
        && normalizeTime(data.mandatory_check_in_time) === normalizeTime(item.mandatory_check_in_time)
        && sameValue(data.status, item.status)
        && Boolean(data.is_active) === Boolean(item.is_active);

      const submitData: UpdateDutyScheduleDto = {
        site_id: data.site_id,
        site_location_id: data.site_location_id || null,
        client_contract_service_id: data.schedule_type === 'recurring' ? null : (data.client_contract_service_id || null),
        duty_time_type_id: data.duty_time_type_id || null,
        title: data.title,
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
        weekday_guards_required: nextWeekdayGuards,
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
        apply_scope: operationalUnchanged ? 'schedule_only' : 'future',
        effective_date: effectiveDate,
        details_only: operationalUnchanged,
        duty_ids: operationalUnchanged ? undefined : selectedDutyIds,
      };

      if (!operationalUnchanged && selectedDutyIds.length === 0) {
        throw new Error("Select at least one current or upcoming shift to update.");
      }

      const result = await dispatch(updateDutySchedule({
        id: item.id,
        data: submitData
      }));

      if (updateDutySchedule.fulfilled.match(result)) {
        SweetAlertService.success(
          'Schedule Updated',
          `${data.title} has been updated successfully.`
        ).then(() => {
          onSuccess?.();
          onOpenChange?.(false);
        });
      } else {
        throw result.payload;
      }
    } catch (error: unknown) {
      let errorMessage = "Failed to update schedule. Please try again.";

      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else if (error && typeof error === 'object') {
        if ('message' in error && typeof error.message === 'string') {
          errorMessage = error.message;
        }
      }

      SweetAlertService.error('Update Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (open) {
      onOpenChange?.(true);
    } else {
      // Simply reset the form and close the dialog without prompting the user.
      reset();
      setSelectedWeekdays([]);
      setSelectedSiteTimezone(undefined);
      onOpenChange?.(false);
    }
  };

  const selectedSite = sites.find((s: Site) => s.id === formValues.site_id);

  return (
    <>
    <Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[900px] w-[95vw] max-w-[95vw] mx-auto max-h-[90vh] overflow-y-auto dark:bg-gray-900 p-3 sm:p-6">
        <div className="flex items-center gap-2 text-base sm:text-lg font-semibold mb-3 sm:mb-6 pb-2 border-b">
          <Image src="/images/logo.png" alt="" width={20} height={20} className="sm:w-6 sm:h-6" />
          <span className="whitespace-nowrap">Edit Shift Schedule</span>
        </div>

        {/* Timezone Display - Full Width at Top */}
        <TimezoneInfo siteTimezone={selectedSiteTimezone} />

        {isFetching ? (
          <div className="flex items-center justify-center py-8 sm:py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600 mx-auto mb-3 sm:mb-4"></div>
              <p className="text-xs sm:text-sm text-gray-600">Loading schedule details...</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6 mt-4 sm:mt-6">
            {/* Basic Information */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                <FileText className="h-4 w-4" />
                Basic Information
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <FloatingLabelInput
                    label="Title *"
                    {...register("title")}
                    error={errors.title?.message}
                    disabled={isLoading || isFetching}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Schedule Type *
                  </Label>
                  <Select
                    value={formValues.schedule_type}
                    onValueChange={(value) => {
                      setValue("schedule_type", value, { shouldValidate: true });
                      if (value === 'one_time') {
                        setValue("recurrence_frequency", null);
                        setValue("recurrence_interval", null);
                        setValue("recurrence_days", []);
                        setSelectedWeekdays([]);
                      }
                      if (value === 'recurring') {
                        setValue("client_contract_service_id", null);
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select schedule type" />
                    </SelectTrigger>
                    <SelectContent>
                      {scheduleTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.schedule_type && (
                    <p className="text-sm text-red-500 mt-1">{errors.schedule_type.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <FloatingLabelTextarea
                  label="Description (Optional)"
                  rows={2}
                  {...register("description")}
                  disabled={isLoading || isFetching}
                  className="resize-none text-xs sm:text-sm"
                  placeholder="Enter schedule description..."
                />
              </div>
            </div>

            {/* Service Mode */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                <Target className="h-4 w-4" />
                Service Mode
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Service Mode *
                  </Label>
                  <Select
                    value={formValues.service_mode}
                    onValueChange={(value) => {
                      setValue("service_mode", value, { shouldValidate: true });
                      if (value === 'patrol_visits') {
                        setValue("required_visits", 2);
                      } else {
                        setValue("required_visits", null);
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select service mode" />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceModes.map((mode) => (
                        <SelectItem key={mode.value} value={mode.value}>
                          {mode.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.service_mode && (
                    <p className="text-sm text-red-500 mt-1">{errors.service_mode.message}</p>
                  )}
                </div>

                {isPatrolMode && (
                  <div className="space-y-2">
                    <FloatingLabelInput
                      label="Required Visits *"
                      type="number"
                      min="1"
                      max="20"
                      {...register("required_visits", { valueAsNumber: true })}
                      error={errors.required_visits?.message}
                      disabled={isLoading || isFetching}
                    />
                    <p className="text-xs text-gray-500">
                      Number of patrol visits required during the time window
                    </p>
                  </div>
                )}
              </div>

              {isPatrolMode && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    <strong>Patrol Mode:</strong> The guard will make {formValues.required_visits || 'N/A'} visit(s) during the time window.
                    The start and end times define the <strong>allowed visit window</strong>, not continuous working hours.
                  </p>
                </div>
              )}
            </div>

            {/* Location & Contract */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                <Building className="h-4 w-4" />
                Location & Contract
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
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
                      disabled={isLoading || isFetching}
                      enabled={isOpen !== false}
                      searchPlaceholder="Search sites..."
                    />
                  }
                />

                <EntityFieldWithCreate
                  label="Site Location (Optional)"
                  createTitle="Create new location"
                  createDisabled={!formValues.site_id}
                  onCreateClick={() => setLocationCreateOpen(true)}
                  dropdown={
                    <AsyncEntitySelect
                      entity="site_location"
                      value={formValues.site_location_id || ""}
                      onChange={(value) => {
                        setValue("site_location_id", Number(value) || 0, { shouldValidate: true });
                      }}
                      extraParams={formValues.site_id ? { site_id: formValues.site_id, is_active: true } : undefined}
                      placeholder={formValues.site_id ? "Select location" : "Select site first"}
                      disabled={isLoading || isFetching || !formValues.site_id}
                      enabled={isOpen !== false && Boolean(formValues.site_id)}
                      searchPlaceholder="Search locations..."
                    />
                  }
                />
              </div>

              {/* Contract Service - Hidden for recurring schedules */}
              {formValues.schedule_type !== 'recurring' && (
                <EntityFieldWithCreate
                  label="Contract Service (Optional)"
                  createTitle="Create contract service"
                  onCreateClick={() => setServiceCreateOpen(true)}
                  dropdown={
                    <AsyncEntitySelect
                      entity="client_contract_service"
                      value={formValues.client_contract_service_id || ""}
                      onChange={(value) => {
                        setValue("client_contract_service_id", Number(value) || 0, { shouldValidate: true });
                      }}
                      extraParams={formValues.site_id ? { site_id: formValues.site_id, is_active: true } : undefined}
                      placeholder="Select contract service"
                      disabled={isLoading || isFetching}
                      enabled={isOpen !== false}
                      searchPlaceholder="Search contract services..."
                    />
                  }
                />
              )}
            </div>

            {/* Schedule Details */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                <Calendar className="h-4 w-4" />
                Schedule Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <FloatingLabelInput
                    label="Start Date *"
                    type="date"
                    {...register("start_date")}
                    error={errors.start_date?.message}
                    disabled={isLoading || isFetching}
                  />
                </div>

                <div className="space-y-2">
                  <FloatingLabelInput
                    label="End Date"
                    type="date"
                    {...register("end_date")}
                    error={errors.end_date?.message}
                    disabled={isLoading || isFetching}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <Switch
                  id="is_open_ended"
                  checked={formValues.is_open_ended}
                  onCheckedChange={(checked) => {
                    setValue("is_open_ended", checked);
                    if (checked) {
                      setValue("end_date", null);
                    }
                  }}
                  disabled={isLoading || isFetching}
                />
                <div>
                  <Label htmlFor="is_open_ended" className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                    Open Ended Schedule
                  </Label>
                  <p className="text-xs text-gray-500">Schedule continues indefinitely</p>
                </div>
              </div>
            </div>

            {/* Recurrence Settings */}
            {formValues.schedule_type === 'recurring' && (
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Repeat className="h-4 w-4" />
                  Recurrence Settings
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Recurrence Frequency *
                    </Label>
                    <Select
                      value={formValues.recurrence_frequency || ""}
                      onValueChange={(value) => {
                        setValue("recurrence_frequency", value, { shouldValidate: true });
                        if (value !== 'weekly') {
                          setValue("recurrence_days", []);
                          setSelectedWeekdays([]);
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        {recurrenceFrequencies.map((freq) => (
                          <SelectItem key={freq.value} value={freq.value}>
                            {freq.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.recurrence_frequency && (
                      <p className="text-sm text-red-500 mt-1">{errors.recurrence_frequency.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <FloatingLabelInput
                      label="Interval"
                      type="number"
                      min="1"
                      {...register("recurrence_interval", { valueAsNumber: true })}
                      error={errors.recurrence_interval?.message}
                      disabled={isLoading || isFetching}
                    />
                  </div>
                </div>

                {/* Weekly Days Selection */}
                {formValues.recurrence_frequency === 'weekly' && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Select Days *
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {weekdays.map((day) => (
                        <Button
                          key={day.value}
                          type="button"
                          variant={selectedWeekdays.includes(day.value) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleWeekday(day.value)}
                          disabled={isLoading || isFetching}
                          className="capitalize text-xs sm:text-sm"
                        >
                          {day.label.substring(0, 3)}
                        </Button>
                      ))}
                    </div>
                    {errors.recurrence_days && (
                      <p className="text-sm text-red-500 mt-1">{errors.recurrence_days.message}</p>
                    )}
                    <p className="text-xs text-gray-500">Select at least one day for weekly recurrence</p>
                  </div>
                )}
              </div>
            )}

            {/* Time & Guards */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                <Clock className="h-4 w-4" />
                {isPatrolMode ? 'Visit Window' : 'Time & Guards'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <FloatingLabelInput
                    label={isPatrolMode ? "Window Start *" : "Start Time *"}
                    type="time"
                    {...register("start_time")}
                    error={errors.start_time?.message}
                    disabled={isLoading || isFetching}
                  />
                  {isPatrolMode && (
                    <p className="text-xs text-gray-500">Earliest time for patrol visits</p>
                  )}
                </div>

                <div className="space-y-2">
                  <FloatingLabelInput
                    label={isPatrolMode ? "Window End *" : "End Time *"}
                    type="time"
                    {...register("end_time")}
                    error={errors.end_time?.message}
                    disabled={isLoading || isFetching}
                  />
                  {isPatrolMode && (
                    <p className="text-xs text-gray-500">Latest time for patrol visits</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <FloatingLabelInput
                    label="Guards Required *"
                    type="number"
                    min="1"
                    max="50"
                    {...register("guards_required", { valueAsNumber: true })}
                    error={errors.guards_required?.message}
                    disabled={isLoading || isFetching}
                  />
                </div>

                <div className="space-y-2">
                  <FloatingLabelInput
                    label="Required Hours"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="24"
                    {...register("required_hours", { valueAsNumber: true })}
                    error={errors.required_hours?.message}
                    disabled={isLoading || isFetching}
                  />
                  {isPatrolMode && (
                    <p className="text-xs text-gray-500">Total time for all visits combined</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Weekday headcount (optional)</Label>
                <p className="text-xs text-muted-foreground">
                  Leave a day blank to use the default guards required. Example: 2 on weekdays, 1 on weekends.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {[
                    ["1", "Mon"],
                    ["2", "Tue"],
                    ["3", "Wed"],
                    ["4", "Thu"],
                    ["5", "Fri"],
                    ["6", "Sat"],
                    ["7", "Sun"],
                  ].map(([day, label]) => (
                    <div key={day} className="space-y-1">
                      <Label className="text-xs">{label}</Label>
                      <input
                        type="number"
                        min="1"
                        value={weekdayGuards[day]}
                        onChange={(event) =>
                          setWeekdayGuards((previous) => ({
                            ...previous,
                            [day]: event.target.value,
                          }))
                        }
                        className="flex h-9 w-full rounded-md border px-2 text-sm"
                        disabled={isLoading || isFetching}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Guard Pay Basis (optional)
                  </Label>
                  <Select
                    value={formValues.guard_pay_basis || "none"}
                    onValueChange={(value) => {
                      setValue(
                        "guard_pay_basis",
                        value === "none" ? null : (value as 'per_shift' | 'per_hour' | 'per_visit'),
                        { shouldValidate: true }
                      );
                      if (value === "none") {
                        setValue("guard_pay_rate", null);
                      }
                    }}
                    disabled={isLoading || isFetching}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="No pay rate" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No pay rate</SelectItem>
                      <SelectItem value="per_shift">Per completed shift</SelectItem>
                      <SelectItem value="per_hour">Per hour worked</SelectItem>
                      <SelectItem value="per_visit">Per completed visit</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500">Affects newly generated duties only.</p>
                </div>

                <div className="space-y-2">
                  <FloatingLabelInput
                    label="Guard Pay Rate"
                    type="number"
                    step="0.01"
                    min="0"
                    {...register("guard_pay_rate", {
                      setValueAs: (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
                    })}
                    error={errors.guard_pay_rate?.message}
                    disabled={isLoading || isFetching || !formValues.guard_pay_basis}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <FloatingLabelInput
                    label="Mandatory Check-in Time"
                    type="time"
                    {...register("mandatory_check_in_time")}
                    error={errors.mandatory_check_in_time?.message}
                    disabled={isLoading || isFetching}
                  />
                </div>

                <EntityFieldWithCreate
                  label="Duty Time Type (Optional)"
                  createTitle="Create duty time type"
                  onCreateClick={() => setDutyTimeTypeCreateOpen(true)}
                  dropdown={
                    <AsyncEntitySelect
                      entity="duty_time_type"
                      value={formValues.duty_time_type_id || ""}
                      onChange={(value) => {
                        setValue("duty_time_type_id", Number(value) || 0, { shouldValidate: true });
                      }}
                      placeholder="Select duty time type"
                      disabled={isLoading || isFetching}
                      enabled={isOpen !== false}
                      searchPlaceholder="Search duty time types..."
                    />
                  }
                />
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <FloatingLabelTextarea
                label="Notes (Optional)"
                rows={2}
                {...register("notes")}
                disabled={isLoading || isFetching}
                className="resize-none text-xs sm:text-sm"
                placeholder="Enter additional notes..."
              />
            </div>

            {/* Status Flags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <Switch
                  id="is_active"
                  checked={formValues.is_active}
                  onCheckedChange={(checked) => setValue("is_active", checked)}
                  disabled={isLoading || isFetching}
                />
                <div>
                  <Label htmlFor="is_active" className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                    Active
                  </Label>
                  <p className="text-xs text-gray-500">Enable or disable this schedule</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Status
                </Label>
                <Select
                  value={formValues.status}
                  onValueChange={(value) => setValue("status", value, { shouldValidate: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <EditScopeFields
              scope="this_and_future"
              onScopeChange={() => undefined}
              effectiveDate={effectiveDate}
              onEffectiveDateChange={setEffectiveDate}
              showThisShiftOption={false}
              showEffectiveDate={false}
              disabled={isLoading || isFetching}
            />

            <GeneratedShiftPicker
              shifts={generatedShifts}
              selectedIds={selectedDutyIds}
              onChange={setSelectedDutyIds}
              disabled={isLoading || isFetching}
            />

            <ChangePreviewPanel
              willChange={changePreview?.will_change || []}
              locked={changePreview?.locked || []}
              standingScheduleChanges={changePreview?.standing_schedule_changes ?? true}
              hint="Only the selected current and upcoming shifts will receive the new times. Site access codes and parking instructions stay on the site record."
            />

            {/* Footer Actions */}
            <DialogActionFooter
              cancelText="Cancel"
              submitText="Update Schedule"
              isSubmitting={isLoading}
              submitColor="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              onSubmit={handleSubmit(onSubmit)}
            />
          </form>
        )}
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
        dispatch(fetchClientContractServices({
          page: 1,
          per_page: 100,
          is_active: true,
        }));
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
