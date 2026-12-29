// components/duty/duty-edit-form.tsx

'use client'

import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ReactNode, useState, useEffect } from 'react'
import Image from "next/image"
import { FloatingLabelInput } from "../ui/floating-input"
import { FloatingLabelTextarea } from "../ui/floating-textarea"
import { CalendarIcon, MapPin, Building, Clock as ClockIcon, Target } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { Calendar } from "../ui/calender"
import { useAppDispatch } from "@/hooks/useAppDispatch"
import { updateDuty, fetchDuty } from "@/store/slices/dutySlice"
import { fetchSites } from "@/store/slices/siteSlice"
import { fetchSiteLocations } from "@/store/slices/siteLocationSlice"
import { fetchDutyTimeTypes } from "@/store/slices/dutyTimeTypesSlice"
import { Duty } from "@/app/types/duty"
import { cn } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import SweetAlertService from "@/lib/sweetAlert"
import { format, parseISO } from "date-fns"
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'
import { DialogActionFooter } from "../shared/dialog-action-footer"
import { useAppSelector } from "@/hooks/useAppSelector"
import { Site } from "@/app/types/site"
import { SiteLocation } from "@/app/types/siteLocation.types"
import { DutyTimeType } from "@/app/types/dutyTimeType"
import { AsyncEntitySelect } from "../ui/async-entity-select"
import { CustomTimePicker } from "../ui/custom-time-picker"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { EditScopeFields, DutyEditScope } from "../shared/edit-scope-fields"
import { ChangePreviewPanel } from "../shared/change-preview-panel"
import { GeneratedShiftPicker, GeneratedShiftOption, shiftsFromPreview } from "../shared/generated-shift-picker"
import { dutyScheduleService } from "@/service/duty-schedule.service"
import { dutyService } from "@/service/duty.service"

interface DutyEditFormProps {
    trigger: ReactNode
    duty: Duty
    isOpen?: boolean
    onOpenChange?: (open: boolean) => void
    onSuccess?: () => void
}

// Zod schema
const dutySchema = z.object({
    title: z.string()
        .min(1, { message: "Title is required" })
        .max(200, { message: "Title must be less than 200 characters" }),

    site_id: z.number()
        .min(1, { message: "Site is required" }),

    site_location_id: z.number()
        .min(1, { message: "Location is required" }),

    duty_time_type_id: z.number()
        .min(1, { message: "Duty time type is required" })
        .optional()
        .nullable(),

    start_datetime: z.string()
        .min(1, { message: "Start date and time is required" }),

    end_datetime: z.string()
        .min(1, { message: "End date and time is required" }),

    guards_required: z.number()
        .min(1, { message: "At least 1 guard is required" })
        .max(20, { message: "Maximum 20 guards allowed" }),

    duty_type: z.enum(["day", "night"]),

    service_mode: z.enum(["continuous_shift", "patrol_visits", "mobile_patrol"])
        .default("continuous_shift")
        .optional(),

    required_visits: z.number()
        .optional()
        .nullable()
        .refine((val) => {
            if (val === null || val === undefined) return true;
            return val >= 1 && val <= 20;
        }, { message: "Required visits must be between 1 and 20" }),

    required_hours: z.number()
        .min(1, { message: "Minimum 1 hour required" })
        .max(24, { message: "Maximum 24 hours allowed" }),

    mandatory_check_in_time: z.string()
        .min(1, { message: "Mandatory check-in time is required" }),

    notes: z.string().optional(),

    status: z.enum(["pending", "approved", "completed"])

}).refine((data) => {
    const start = new Date(data.start_datetime)
    const end = new Date(data.end_datetime)
    return end > start
}, {
    message: "End date/time must be after start date/time",
    path: ["end_datetime"]
}).refine((data) => {
    if (data.service_mode === 'patrol_visits') {
        return data.required_visits !== null && data.required_visits !== undefined && data.required_visits > 0;
    }
    return true;
}, {
    message: "Required visits is mandatory for Patrol Visits mode",
    path: ["required_visits"]
})

type DutyFormData = z.infer<typeof dutySchema>

// Timezone Display Component - Full Width Responsive
const TimezoneInfo = ({ siteTimezone }: { siteTimezone?: string }) => {
    const [currentTime, setCurrentTime] = useState(new Date())
    const deviceTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone

    useEffect(() => {
        const interval = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(interval)
    }, [])

    if (!siteTimezone) return null

    const formatTime = (date: Date, timezone?: string) => {
        return date.toLocaleTimeString('en-US', {
            timeZone: timezone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        })
    }

    const getTimezoneName = (tz: string) => {
        return tz.split('/').pop()?.replace('_', ' ') || tz
    }

    return (
        <div className="w-full p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <ClockIcon className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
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
    )
}

export function DutyEditForm({
    trigger,
    duty,
    isOpen,
    onOpenChange,
    onSuccess
}: DutyEditFormProps) {
    const dispatch = useAppDispatch()
    const [isLoading, setIsLoading] = useState(false)
    const [isFetching, setIsFetching] = useState(false)

    // Redux states for dropdown data
    const { sites, isLoading: sitesLoading } = useAppSelector((state) => state.site)
    const { siteLocations, isLoading: locationsLoading } = useAppSelector((state) => state.siteLocation)
    const { dutyTimeTypes, isLoading: timeTypesLoading } = useAppSelector((state) => state.dutyTimeTypes)

    // Search states for dropdowns
    const [siteSearch, setSiteSearch] = useState("")
    const [locationSearch, setLocationSearch] = useState("")
    const [timeTypeSearch, setTimeTypeSearch] = useState("")

    // Date and time states
    const [startDate, setStartDate] = useState<Date | undefined>(undefined)
    const [endDate, setEndDate] = useState<Date | undefined>(undefined)
    const [checkInDate, setCheckInDate] = useState<Date | undefined>(undefined)
    const [startTime, setStartTime] = useState("09:00")
    const [endTime, setEndTime] = useState("17:00")
    const [checkInTime, setCheckInTime] = useState("08:45")

    // Selected site timezone state
    const [selectedSiteTimezone, setSelectedSiteTimezone] = useState<string | undefined>(undefined)
    const [applyScope, setApplyScope] = useState<DutyEditScope>("this_duty")
    const [effectiveDate, setEffectiveDate] = useState("")
    const [selectedDutyIds, setSelectedDutyIds] = useState<number[]>([])
    const [generatedShifts, setGeneratedShifts] = useState<GeneratedShiftOption[]>([])
    const [changePreview, setChangePreview] = useState<{
        will_change: { id: number; title: string; duty_date: string | null }[]
        locked: { id: number; title: string; duty_date: string | null }[]
        standing_schedule_changes: boolean
        shifts?: GeneratedShiftOption[]
    } | null>(null)

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
    } = useForm<DutyFormData>({
        resolver: zodResolver(dutySchema),
        defaultValues: {
            title: "",
            site_id: undefined,
            site_location_id: undefined,
            duty_time_type_id: undefined,
            start_datetime: "",
            end_datetime: "",
            guards_required: 1,
            duty_type: "day",
            service_mode: "continuous_shift",
            required_visits: null,
            required_hours: 8,
            mandatory_check_in_time: "",
            notes: "",
            status: "approved"
        },
        mode: "onBlur"
    })

    const formValues = watch()
    const isPatrolMode = formValues.service_mode === 'patrol_visits'

    // ------------------------------------------------------------------
    // Convert site-local date + time to UTC string (YYYY-MM-DD HH:mm:ss)
    // ------------------------------------------------------------------
    const convertToUTC = (date: Date, time: string, timezone: string): string => {
        try {
            const [hours, minutes] = time.split(':').map(Number)

            const siteLocal = new Date(date)
            siteLocal.setHours(hours, minutes, 0, 0)

            const utcDate = fromZonedTime(siteLocal, timezone)

            return formatInTimeZone(utcDate, 'UTC', "yyyy-MM-dd HH:mm:ss")
        } catch (error) {
            console.error('Error converting site time to UTC:', error)
            const fallback = new Date(date)
            const [hours, minutes] = time.split(':').map(Number)
            fallback.setHours(hours, minutes, 0, 0)
            return format(fallback, "yyyy-MM-dd HH:mm:ss")
        }
    }

    // Fetch duty details when dialog opens
    useEffect(() => {
        if (isOpen && duty?.id) {
            loadDuty()
        }
    }, [isOpen, duty?.id])

    useEffect(() => {
        if (!isOpen || !duty?.id) {
            setChangePreview(null)
            return
        }

        const loadPreview = async () => {
            try {
                if (applyScope === "this_and_future" && duty.duty_schedule_id) {
                    const result = await dutyScheduleService.previewChange(duty.duty_schedule_id, {
                        action: "rewrite",
                        effective_date: effectiveDate || (duty.duty_date ? String(duty.duty_date).slice(0, 10) : undefined),
                    })
                    const shifts = shiftsFromPreview(result.item)
                    setGeneratedShifts(shifts)
                    setSelectedDutyIds(
                        shifts.filter((shift) => shift.can_edit).map((shift) => shift.id)
                    )
                    setChangePreview(result.item)
                    return
                }

                setGeneratedShifts([])
                const result = await dutyService.previewCancel(duty.id)
                setChangePreview({
                    ...result.item,
                    standing_schedule_changes: false,
                })
            } catch {
                setChangePreview(null)
                setGeneratedShifts([])
            }
        }

        loadPreview()
    }, [isOpen, duty?.id, duty?.duty_schedule_id, duty?.duty_date, applyScope, effectiveDate])

    // Fetch dropdown data when needed
    useEffect(() => {
        if (isOpen) {
            dispatch(fetchSites({ page: 1, per_page: 100, is_active: true }))
            dispatch(fetchDutyTimeTypes({ page: 1, per_page: 100, is_active: true }))
        }
    }, [isOpen, dispatch])

    // Fetch site locations when site is selected
    useEffect(() => {
        if (formValues.site_id) {
            dispatch(fetchSiteLocations({
                page: 1,
                per_page: 100,
                is_active: true,
                site_id: formValues.site_id
            }))
        }
    }, [formValues.site_id, dispatch])

    const loadDuty = async () => {
        if (!duty?.id) return

        setIsFetching(true)
        try {
            const result = await dispatch(fetchDuty({
                id: duty.id,
                params: {}
            }))

            if (fetchDuty.fulfilled.match(result)) {
                const data = result.payload.item
                const siteTimezone = data.site?.timezone || 'UTC'

                // ---------------- Start datetime ----------------
                const startUTC = parseISO(data.start_datetime)
                const startSiteTime = formatInTimeZone(startUTC, siteTimezone, 'HH:mm')
                const [startY, startM, startD] = formatInTimeZone(startUTC, siteTimezone, 'yyyy-MM-dd')
                    .split('-').map(Number)
                setStartDate(new Date(startY, startM - 1, startD))
                setStartTime(startSiteTime)

                // ---------------- End datetime ----------------
                const endUTC = parseISO(data.end_datetime)
                const endSiteTime = formatInTimeZone(endUTC, siteTimezone, 'HH:mm')
                const [endY, endM, endD] = formatInTimeZone(endUTC, siteTimezone, 'yyyy-MM-dd')
                    .split('-').map(Number)
                setEndDate(new Date(endY, endM - 1, endD))
                setEndTime(endSiteTime)

                // ---------------- Check-in datetime ----------------
                if (data.mandatory_check_in_time) {
                    const checkUTC = parseISO(data.mandatory_check_in_time)
                    const checkSiteTime = formatInTimeZone(checkUTC, siteTimezone, 'HH:mm')
                    const [cY, cM, cD] = formatInTimeZone(checkUTC, siteTimezone, 'yyyy-MM-dd')
                        .split('-').map(Number)
                    setCheckInDate(new Date(cY, cM - 1, cD))
                    setCheckInTime(checkSiteTime)
                } else {
                    setCheckInDate(undefined)
                    setCheckInTime("08:45")
                }

                // Set the site timezone BEFORE resetting the form,
                // so the datetime sync effects fire correctly.
                if (data.site?.timezone) {
                    setSelectedSiteTimezone(data.site.timezone)
                }

                const selectedSite = sites.find(s => s.id === data.site?.id)
                if (selectedSite) {
                    setSiteSearch(selectedSite.site_name || "")
                }

                setApplyScope("this_duty")
                setEffectiveDate(data.duty_date ? String(data.duty_date).slice(0, 10) : "")

                reset({
                    title: data.title || "",
                    site_id: data.site?.id || undefined,
                    site_location_id: data.site_location?.id || undefined,
                    duty_time_type_id: data.duty_time_type_id || undefined,
                    start_datetime: data.start_datetime || "",
                    end_datetime: data.end_datetime || "",
                    guards_required: data.guards_required || 1,
                    duty_type: (data.duty_type as "day" | "night") || "day",
                    service_mode: (data.service_mode as "continuous_shift" | "patrol_visits" | "mobile_patrol") || "continuous_shift",
                    required_visits: data.required_visits || null,
                    required_hours: data.required_hours || 8,
                    mandatory_check_in_time: data.mandatory_check_in_time || "",
                    notes: data.notes || "",
                    status: (data.status as "pending" | "approved" | "completed") || "approved"
                })
            }
        } catch (error) {
            console.error("Failed to load duty:", error)
            SweetAlertService.error('Error', 'Failed to load duty details')
        } finally {
            setIsFetching(false)
        }
    }

    // Update start_datetime in UTC whenever start date/time/timezone changes
    useEffect(() => {
        if (startDate && selectedSiteTimezone) {
            const utc = convertToUTC(startDate, startTime, selectedSiteTimezone)
            setValue('start_datetime', utc, { shouldValidate: true })
        }
    }, [startDate, startTime, selectedSiteTimezone, setValue])

    // Update end_datetime in UTC
    useEffect(() => {
        if (endDate && selectedSiteTimezone) {
            const utc = convertToUTC(endDate, endTime, selectedSiteTimezone)
            setValue('end_datetime', utc, { shouldValidate: true })
        }
    }, [endDate, endTime, selectedSiteTimezone, setValue])

    // Update mandatory_check_in_time in UTC
    useEffect(() => {
        if (checkInDate && selectedSiteTimezone) {
            const utc = convertToUTC(checkInDate, checkInTime, selectedSiteTimezone)
            setValue('mandatory_check_in_time', utc, { shouldValidate: true })
        }
    }, [checkInDate, checkInTime, selectedSiteTimezone, setValue])

    const formatDateDisplay = (date: Date | undefined) => {
        if (!date) return "Select date"
        return format(date, 'MMM dd, yyyy')
    }

    const onSubmit = async (data: DutyFormData) => {
        if (!duty?.id) return

        setIsLoading(true)
        try {
            const serviceMode = data.service_mode || 'continuous_shift'

            const normalizeDateTime = (value?: string | null) =>
                value ? value.replace("T", " ").slice(0, 19) : ""
            const sameValue = (left: unknown, right: unknown) =>
                String(left ?? "") === String(right ?? "")
            const operationalUnchanged =
                sameValue(data.site_id, duty.site_id)
                && sameValue(data.site_location_id, duty.site_location_id)
                && sameValue(data.duty_time_type_id, duty.duty_time_type_id)
                && normalizeDateTime(data.start_datetime) === normalizeDateTime(duty.start_datetime)
                && normalizeDateTime(data.end_datetime) === normalizeDateTime(duty.end_datetime)
                && sameValue(data.guards_required, duty.guards_required)
                && sameValue(data.duty_type, duty.duty_type)
                && sameValue(serviceMode, duty.service_mode)
                && sameValue(serviceMode === 'patrol_visits' ? data.required_visits : null, duty.required_visits)
                && sameValue(data.required_hours, duty.required_hours)
                && normalizeDateTime(data.mandatory_check_in_time) === normalizeDateTime(duty.mandatory_check_in_time)
                && sameValue(data.status, duty.status)

            if (applyScope === "this_and_future" && duty.duty_schedule_id && selectedDutyIds.length === 0 && !operationalUnchanged) {
                throw new Error("Select at least one current or upcoming shift to update.")
            }

            const submitData: Partial<Duty> & { apply_scope?: DutyEditScope; effective_date?: string; details_only?: boolean; duty_ids?: number[] } = {
                title: data.title.trim(),
                site_id: data.site_id,
                site_location_id: data.site_location_id,
                duty_time_type_id: data.duty_time_type_id,
                // These are already UTC strings
                start_datetime: data.start_datetime,
                end_datetime: data.end_datetime,
                guards_required: data.guards_required,
                duty_type: data.duty_type,
                service_mode: serviceMode,
                required_visits: serviceMode === 'patrol_visits' ? data.required_visits : null,
                required_hours: data.required_hours,
                mandatory_check_in_time: data.mandatory_check_in_time,
                notes: data.notes?.trim() || null,
                status: data.status,
                apply_scope: duty.duty_schedule_id ? applyScope : "this_duty",
                effective_date: effectiveDate || undefined,
                details_only: operationalUnchanged,
                duty_ids: applyScope === "this_and_future" ? selectedDutyIds : undefined,
            }

            const result = await dispatch(updateDuty({
                id: duty.id,
                data: submitData
            }))

            if (updateDuty.fulfilled.match(result)) {
                SweetAlertService.success(
                    'Duty Updated',
                    `${data.title} has been updated successfully.`
                ).then(() => {
                    onSuccess?.()
                    onOpenChange?.(false)
                })
            } else {
                throw result.payload
            }
        } catch (error: unknown) {
            let errorMessage = "Failed to update duty. Please try again."

            if (typeof error === 'string') {
                errorMessage = error
            } else if (error instanceof Error) {
                errorMessage = error.message
            } else if (error && typeof error === 'object') {
                if ('message' in error && typeof error.message === 'string') {
                    errorMessage = error.message
                }
            }

            SweetAlertService.error('Update Failed', errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    const handleDialogOpenChange = (open: boolean) => {
        if (!open) {
            reset()
            setStartDate(undefined)
            setEndDate(undefined)
            setCheckInDate(undefined)
            setSelectedSiteTimezone(undefined)
        }
        onOpenChange?.(open)
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
            <DialogTrigger asChild>
                {trigger}
            </DialogTrigger>

            <DialogContent className="w-[95vw] sm:max-w-[800px] max-w-[95vw] mx-auto max-h-[90vh] overflow-y-auto dark:bg-gray-900 p-3 sm:p-6">
                {/* Header */}
                <div className="flex items-center gap-2 text-base sm:text-lg font-semibold mb-3 sm:mb-6">
                    <Image src="/images/logo.png" alt="" width={20} height={20} className="sm:w-6 sm:h-6" />
                    <span className="whitespace-nowrap">Edit Duty</span>
                </div>

                {/* Timezone Display - Full Width at Top */}
                <TimezoneInfo siteTimezone={selectedSiteTimezone} />

                {isFetching ? (
                    <div className="flex items-center justify-center py-8 sm:py-12">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600 mx-auto mb-3 sm:mb-4"></div>
                            <p className="text-xs sm:text-sm text-gray-600">Loading duty details...</p>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6 mt-4 sm:mt-6">
                        <div className="mb-4 sm:mb-6">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">
                                Duty Information
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
                                <div className="sm:col-span-2 lg:col-span-3">
                                    <FloatingLabelInput
                                        label="Title"
                                        {...register("title")}
                                        error={errors.title?.message}
                                        disabled={isLoading || isFetching}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="site" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Site *
                                    </Label>
                                    <AsyncEntitySelect
                                        entity="site"
                                        value={formValues.site_id || ""}
                                        onChange={(value, item) => {
                                            const siteId = Number(value) || 0
                                            setValue("site_id", siteId, { shouldValidate: true })
                                            setValue("site_location_id", 0)
                                            const timezone = item && typeof item.timezone === "string" ? item.timezone : undefined
                                            setSelectedSiteTimezone(timezone)
                                        }}
                                        selectedLabel={duty.site?.site_name}
                                        placeholder="Select site"
                                        searchPlaceholder="Search sites..."
                                        disabled={isLoading || isFetching}
                                        enabled={isOpen !== false}
                                    />
                                    {errors.site_id && (
                                        <p className="text-sm text-red-500 mt-1">{errors.site_id.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="location" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Location *
                                    </Label>
                                    <AsyncEntitySelect
                                        entity="site_location"
                                        value={formValues.site_location_id || ""}
                                        onChange={(value) => {
                                            setValue("site_location_id", Number(value) || 0, { shouldValidate: true })
                                        }}
                                        extraParams={formValues.site_id ? { site_id: formValues.site_id, is_active: true } : undefined}
                                        selectedLabel={duty.site_location?.title}
                                        placeholder={formValues.site_id ? "Select location" : "Select site first"}
                                        disabled={isLoading || isFetching || !formValues.site_id}
                                        enabled={isOpen !== false && Boolean(formValues.site_id)}
                                        searchPlaceholder="Search locations..."
                                    />
                                    {errors.site_location_id && (
                                        <p className="text-sm text-red-500 mt-1">{errors.site_location_id.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="timeType" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Duty Time Type
                                    </Label>
                                    <AsyncEntitySelect
                                        entity="duty_time_type"
                                        value={formValues.duty_time_type_id || ""}
                                        onChange={(value) => {
                                            setValue("duty_time_type_id", Number(value) || 0, { shouldValidate: true })
                                        }}
                                        placeholder="Select time type"
                                        searchPlaceholder="Search time types..."
                                        disabled={isLoading || isFetching}
                                        enabled={isOpen !== false}
                                    />
                                    {errors.duty_time_type_id && (
                                        <p className="text-sm text-red-500 mt-1">{errors.duty_time_type_id.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <FloatingLabelInput
                                        label="Guards Required"
                                        type="number"
                                        min="1"
                                        max="20"
                                        {...register("guards_required", { valueAsNumber: true })}
                                        error={errors.guards_required?.message}
                                        disabled={isLoading || isFetching}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <FloatingLabelInput
                                        label="Required Hours"
                                        type="number"
                                        min="1"
                                        max="24"
                                        step="0.5"
                                        {...register("required_hours", { valueAsNumber: true })}
                                        error={errors.required_hours?.message}
                                        disabled={isLoading || isFetching}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Service Mode Section */}
                        <div className="mb-4 sm:mb-6">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">
                                Service Mode
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="service_mode" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Service Mode *
                                    </Label>
                                    <Select
                                        value={formValues.service_mode || "continuous_shift"}
                                        disabled={duty?.service_mode === "mobile_patrol"}
                                        onValueChange={(value) => {
                                            setValue("service_mode", value as "continuous_shift" | "patrol_visits" | "mobile_patrol", { shouldValidate: true })
                                            if (value === 'patrol_visits') {
                                                setValue("required_visits", 2)
                                            } else {
                                                setValue("required_visits", null)
                                            }
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select service mode" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="continuous_shift">Continuous Shift</SelectItem>
                                            <SelectItem value="patrol_visits">Patrol Visits</SelectItem>
                                            <SelectItem value="mobile_patrol">Mobile Security Patrol</SelectItem>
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
                                <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                    <p className="text-xs text-blue-700 dark:text-blue-300">
                                        <strong>Patrol Mode:</strong> The guard will make {formValues.required_visits || 'N/A'} visit(s) during the time window.
                                        The start and end times define the <strong>allowed visit window</strong>, not continuous working hours.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Duty Type Section */}
                        <div className="mb-4 sm:mb-6">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">
                                Duty Details
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="duty_type" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Duty Type *
                                    </Label>
                                    <div className="flex gap-2 bg-gray-50 dark:bg-gray-800 p-1 rounded-lg">
                                        <Button
                                            type="button"
                                            variant={formValues.duty_type === "day" ? "default" : "ghost"}
                                            className="flex-1 transition-all duration-200 text-xs sm:text-sm"
                                            onClick={() => setValue("duty_type", "day", { shouldValidate: true })}
                                            disabled={isLoading || isFetching}
                                        >
                                            Day
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={formValues.duty_type === "night" ? "default" : "ghost"}
                                            className="flex-1 transition-all duration-200 text-xs sm:text-sm"
                                            onClick={() => setValue("duty_type", "night", { shouldValidate: true })}
                                            disabled={isLoading || isFetching}
                                        >
                                            Night
                                        </Button>
                                    </div>
                                    {errors.duty_type && (
                                        <p className="text-sm text-red-500 mt-1">{errors.duty_type.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Status
                                    </Label>
                                    <div className="flex gap-2 bg-gray-50 dark:bg-gray-800 p-1 rounded-lg">
                                        <Button
                                            type="button"
                                            variant={formValues.status === "approved" ? "default" : "ghost"}
                                            className="flex-1 transition-all duration-200 text-xs sm:text-sm"
                                            onClick={() => setValue("status", "approved", { shouldValidate: true })}
                                            disabled={isLoading || isFetching}
                                        >
                                            Approved
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={formValues.status === "completed" ? "default" : "ghost"}
                                            className="flex-1 transition-all duration-200 text-xs sm:text-sm"
                                            onClick={() => setValue("status", "completed", { shouldValidate: true })}
                                            disabled={isLoading || isFetching}
                                        >
                                            Completed
                                        </Button>
                                    </div>
                                    {errors.status && (
                                        <p className="text-sm text-red-500 mt-1">{errors.status.message}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Date & Time Section */}
                        <div className="mb-4 sm:mb-6">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">
                                Date & Time
                            </h3>

                            <div className="mb-4 sm:mb-6">
                                <h4 className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 sm:mb-3">
                                    Start Date & Time
                                </h4>
                                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="start_date" className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Date *
                                        </Label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal h-10 sm:h-11 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-xs sm:text-sm",
                                                        !startDate && "text-muted-foreground"
                                                    )}
                                                    disabled={isLoading || isFetching || !selectedSiteTimezone}
                                                >
                                                    <CalendarIcon className="mr-2 h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                                                    <span className="truncate">{formatDateDisplay(startDate)}</span>
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0">
                                                <Calendar
                                                    mode="single"
                                                    selected={startDate}
                                                    onSelect={setStartDate}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="start_time" className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Time *
                                        </Label>
                                        <CustomTimePicker
                                            value={startTime}
                                            onChange={setStartTime}
                                            placeholder="Select time"
                                            disabled={isLoading || isFetching || !selectedSiteTimezone}
                                            minuteInterval={30}
                                            allowMinutePrecision={true}
                                            format12h={true}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mb-4 sm:mb-6">
                                <h4 className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 sm:mb-3">
                                    End Date & Time
                                </h4>
                                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="end_date" className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Date *
                                        </Label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal h-10 sm:h-11 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-xs sm:text-sm",
                                                        !endDate && "text-muted-foreground"
                                                    )}
                                                    disabled={isLoading || isFetching || !selectedSiteTimezone}
                                                >
                                                    <CalendarIcon className="mr-2 h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                                                    <span className="truncate">{formatDateDisplay(endDate)}</span>
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0">
                                                <Calendar
                                                    mode="single"
                                                    selected={endDate}
                                                    onSelect={setEndDate}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="end_time" className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Time *
                                        </Label>
                                        <CustomTimePicker
                                            value={endTime}
                                            onChange={setEndTime}
                                            placeholder="Select time"
                                            disabled={isLoading || isFetching || !selectedSiteTimezone}
                                            minuteInterval={30}
                                            allowMinutePrecision={true}
                                            format12h={true}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mb-4 sm:mb-6">
                                <h4 className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 sm:mb-3">
                                    Mandatory Check-in
                                </h4>
                                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="checkin_date" className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Date *
                                        </Label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal h-10 sm:h-11 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-xs sm:text-sm",
                                                        !checkInDate && "text-muted-foreground"
                                                    )}
                                                    disabled={isLoading || isFetching || !selectedSiteTimezone}
                                                >
                                                    <CalendarIcon className="mr-2 h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                                                    <span className="truncate">{formatDateDisplay(checkInDate)}</span>
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0">
                                                <Calendar
                                                    mode="single"
                                                    selected={checkInDate}
                                                    onSelect={setCheckInDate}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="checkin_time" className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Time *
                                        </Label>
                                        <CustomTimePicker
                                            value={checkInTime}
                                            onChange={setCheckInTime}
                                            placeholder="Select time"
                                            disabled={isLoading || isFetching || !selectedSiteTimezone}
                                            minuteInterval={30}
                                            format12h={true}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {duty.duty_schedule_id ? (
                            <EditScopeFields
                                scope={applyScope}
                                onScopeChange={setApplyScope}
                                effectiveDate={effectiveDate}
                                onEffectiveDateChange={setEffectiveDate}
                                showEffectiveDate={false}
                                disabled={isLoading || isFetching}
                            />
                        ) : null}

                        {applyScope === "this_and_future" && duty.duty_schedule_id ? (
                            <GeneratedShiftPicker
                                shifts={generatedShifts}
                                selectedIds={selectedDutyIds}
                                onChange={setSelectedDutyIds}
                                disabled={isLoading || isFetching}
                            />
                        ) : (
                            <ChangePreviewPanel
                                willChange={changePreview?.will_change || []}
                                locked={changePreview?.locked || []}
                                standingScheduleChanges={false}
                                hint="This shift only. Current running shifts can be updated. Site access codes and parking stay on the site record."
                            />
                        )}

                        {/* Notes Section */}
                        <div className="mb-4 sm:mb-6">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">
                                Additional Information
                            </h3>
                            <div className="space-y-2">
                                <Label htmlFor="notes" className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Notes (Optional)
                                </Label>
                                <FloatingLabelTextarea
                                    label="Add any additional notes or instructions..."
                                    rows={3}
                                    {...register("notes")}
                                    disabled={isLoading || isFetching}
                                    className="resize-none text-xs sm:text-sm"
                                />
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <DialogActionFooter
                            cancelText="Cancel"
                            submitText="Update Duty"
                            isSubmitting={isLoading}
                            submitColor="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                            onSubmit={handleSubmit(onSubmit)}
                        />
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
