"use client";

import { DutySchedule } from "@/app/types/duty-schedule";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import SweetAlertService from "@/lib/sweetAlert";
import { dutyScheduleService } from "@/service/duty-schedule.service";
import { ChangePreviewPanel } from "@/components/shared/change-preview-panel";
import { useEffect, useState } from "react";

export type ScheduleChangeAction =
  | "cancel_day"
  | "restore_day"
  | "extra_day"
  | "move_day"
  | "cancel_unstarted"
  | "pause"
  | "resume"
  | "disable"
  | "stop";

interface PreviewItem {
  id: number;
  title: string;
  duty_date: string;
}

interface ScheduleChangeDialogProps {
  schedule: DutySchedule | null;
  action: ScheduleChangeAction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const ACTION_COPY: Record<ScheduleChangeAction, { title: string; description: string }> = {
  cancel_day: {
    title: "Cancel one day",
    description: "Close this date on the standing schedule and cancel unstarted shifts on that date.",
  },
  restore_day: {
    title: "Restore a cancelled day",
    description: "Reopen this date and put unstarted coverage back on the roster.",
  },
  extra_day: {
    title: "Add extra day",
    description: "This date will be added to the schedule and a shift will be generated if needed.",
  },
  move_day: {
    title: "Move a day",
    description: "The original date will be cancelled and the new date will be added.",
  },
  cancel_unstarted: {
    title: "Cancel unstarted shifts",
    description: "Future unstarted shifts will be cancelled. The standing schedule stays in place.",
  },
  pause: {
    title: "Pause schedule",
    description: "Generation stops and unstarted shifts in the pause window are cancelled.",
  },
  resume: {
    title: "Resume schedule",
    description: "The schedule becomes active again. Choose whether missing future shifts are restored.",
  },
  disable: {
    title: "Disable schedule",
    description: "Stop generation and hide the schedule. Existing future shifts stay on the roster.",
  },
  stop: {
    title: "Stop schedule",
    description: "The contract coverage ends. Unstarted future shifts are cancelled and history is kept.",
  },
};

export function ScheduleChangeDialog({
  schedule,
  action,
  open,
  onOpenChange,
  onSuccess,
}: ScheduleChangeDialogProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [effectiveDate, setEffectiveDate] = useState(today);
  const [untilDate, setUntilDate] = useState("");
  const [siteWide, setSiteWide] = useState(false);
  const [cancelAssignments, setCancelAssignments] = useState(true);
  const [assignFromPlan, setAssignFromPlan] = useState(true);
  const [regenerate, setRegenerate] = useState(true);
  const [preview, setPreview] = useState<{
    will_change: PreviewItem[];
    locked: PreviewItem[];
    standing_schedule_changes: boolean;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !schedule || !action) return;

    const loadPreview = async () => {
      try {
        const result = await dutyScheduleService.previewChange(schedule.id, {
          action,
          date,
          from_date: fromDate,
          to_date: toDate,
          effective_date: effectiveDate,
          until_date: untilDate || undefined,
          site_wide: siteWide,
        });
        setPreview(result.item);
      } catch (error) {
        setPreview(null);
      }
    };

    loadPreview();
  }, [open, schedule, action, date, fromDate, toDate, effectiveDate, untilDate, siteWide]);

  if (!action) return null;

  const copy = ACTION_COPY[action];

  const handleSubmit = async () => {
    if (!schedule) return;
    setSaving(true);
    try {
      if (action === "cancel_day") {
        await dutyScheduleService.cancelDate(schedule.id, {
          date,
          site_wide: siteWide,
          cancel_assignments: cancelAssignments,
        });
      } else if (action === "restore_day") {
        await dutyScheduleService.restoreDate(schedule.id, {
          date,
          site_wide: siteWide,
          assign_from_plan: assignFromPlan,
        });
      } else if (action === "extra_day") {
        await dutyScheduleService.addDate(schedule.id, { date, site_wide: siteWide });
      } else if (action === "move_day") {
        await dutyScheduleService.moveDate(schedule.id, {
          from_date: fromDate,
          to_date: toDate,
          site_wide: siteWide,
        });
      } else if (action === "cancel_unstarted") {
        await dutyScheduleService.cancelUnstarted(schedule.id, {
          effective_date: effectiveDate,
          until_date: untilDate || undefined,
          site_wide: siteWide,
          cancel_assignments: cancelAssignments,
        });
      } else if (action === "pause") {
        await dutyScheduleService.pause(schedule.id, {
          effective_date: effectiveDate,
          until_date: untilDate || undefined,
          site_wide: siteWide,
          cancel_assignments: cancelAssignments,
        });
      } else if (action === "resume") {
        await dutyScheduleService.resume(schedule.id, { site_wide: siteWide, regenerate });
      } else if (action === "disable") {
        await dutyScheduleService.disable(schedule.id, { site_wide: siteWide });
      } else if (action === "stop") {
        await dutyScheduleService.stop(schedule.id, {
          effective_date: effectiveDate,
          site_wide: siteWide,
          cancel_assignments: cancelAssignments,
        });
      }

      await SweetAlertService.success("Saved", copy.title + " completed.");
      onSuccess?.();
      onOpenChange(false);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "The schedule change could not be saved.";
      SweetAlertService.error("Change failed", message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/40 p-3 text-sm">
            <div><span className="font-medium">Schedule:</span> {schedule?.title}</div>
            <div><span className="font-medium">Site:</span> {schedule?.site?.site_name || "Selected site"}</div>
          </div>

          {(action === "cancel_day" || action === "extra_day" || action === "restore_day") && (
            <div className="space-y-1">
              <Label>Date</Label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="flex h-9 w-full rounded-md border px-3 text-sm" />
            </div>
          )}

          {action === "move_day" && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>From</Label>
                <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="flex h-9 w-full rounded-md border px-3 text-sm" />
              </div>
              <div className="space-y-1">
                <Label>To</Label>
                <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="flex h-9 w-full rounded-md border px-3 text-sm" />
              </div>
            </div>
          )}

          {(action === "cancel_unstarted" || action === "pause" || action === "stop") && (
            <div className="space-y-1">
              <Label>Effective date</Label>
              <input type="date" value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} className="flex h-9 w-full rounded-md border px-3 text-sm" />
            </div>
          )}

          {(action === "cancel_unstarted" || action === "pause") && (
            <div className="space-y-1">
              <Label>Until date (optional)</Label>
              <input type="date" value={untilDate} onChange={(e) => setUntilDate(e.target.value)} className="flex h-9 w-full rounded-md border px-3 text-sm" />
            </div>
          )}

          <ToggleRow
            label="Apply to all 8-hour posts on this site"
            hint="Use this for 24-hour coverage so morning, evening, and night schedules change together."
            checked={siteWide}
            onCheckedChange={setSiteWide}
          />

          {(action === "cancel_day" || action === "cancel_unstarted" || action === "pause" || action === "stop") && (
            <ToggleRow
              label="Cancel officer assignments"
              hint="Turn this off only if officers should stay attached to the inactive shifts."
              checked={cancelAssignments}
              onCheckedChange={setCancelAssignments}
            />
          )}

          {action === "restore_day" && (
            <ToggleRow
              label="Assign officers from the assignment plan"
              hint="Leave this off if you will assign officers yourself after restore."
              checked={assignFromPlan}
              onCheckedChange={setAssignFromPlan}
            />
          )}

          {action === "resume" && (
            <ToggleRow
              label="Regenerate missing future shifts"
              hint="Turn this off to make the schedule active again without restoring cancelled shifts."
              checked={regenerate}
              onCheckedChange={setRegenerate}
            />
          )}

          <ChangePreviewPanel
            willChange={preview?.will_change || []}
            locked={preview?.locked || []}
            standingScheduleChanges={preview?.standing_schedule_changes ?? (action !== "cancel_unstarted" && action !== "disable")}
            hint={
              action === "disable"
                ? "Generation stops. Existing future shifts stay unless you cancel them separately."
                : "Past, started, checked-in, and completed shifts stay locked."
            }
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={saving}>{saving ? "Saving..." : "Confirm change"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onCheckedChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-3 gap-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
