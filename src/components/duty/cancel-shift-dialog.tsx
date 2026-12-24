"use client";

import { Duty } from "@/app/types/duty";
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
import { dutyService } from "@/service/duty.service";
import { ChangePreviewPanel } from "@/components/shared/change-preview-panel";
import { useEffect, useState } from "react";

export type ShiftAction = "cancel" | "disable" | "restore" | "unassign";

interface CancelShiftDialogProps {
  duty: Duty | null;
  action?: ShiftAction;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const ACTION_COPY: Record<ShiftAction, { title: string; description: string; confirm: string }> = {
  cancel: {
    title: "Cancel this shift",
    description: "End coverage for this unstarted shift. Choose whether the standing date stays closed and whether officers are released.",
    confirm: "Cancel this shift",
  },
  disable: {
    title: "Disable this shift",
    description: "Hide this shift from operations. The standing schedule date stays available so the shift can be restored later.",
    confirm: "Disable this shift",
  },
  restore: {
    title: "Restore this shift",
    description: "Put this unstarted shift back on the roster. You can restore the standing date and assign officers from the plan.",
    confirm: "Restore this shift",
  },
  unassign: {
    title: "Unassign officers",
    description: "Remove officers from this shift and leave the post open for a replacement.",
    confirm: "Unassign officers",
  },
};

export function CancelShiftDialog({
  duty,
  action = "cancel",
  open,
  onOpenChange,
  onSuccess,
}: CancelShiftDialogProps) {
  const [excludeDate, setExcludeDate] = useState(true);
  const [cancelAssignments, setCancelAssignments] = useState(true);
  const [siteWide, setSiteWide] = useState(false);
  const [assignFromPlan, setAssignFromPlan] = useState(true);
  const [restoreScheduleDate, setRestoreScheduleDate] = useState(true);
  const [preview, setPreview] = useState<{
    will_change: { id: number; title: string; duty_date: string | null }[];
    locked: { id: number; title: string; duty_date: string | null }[];
    standing_schedule_changes: boolean;
    assignment_count?: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const previewAction =
    action === "cancel"
      ? "cancel_shift"
      : action === "disable"
        ? "disable_shift"
        : action === "restore"
          ? "restore_shift"
          : "unassign_shift";

  useEffect(() => {
    if (!open) return;
    setExcludeDate(true);
    setCancelAssignments(true);
    setSiteWide(false);
    setAssignFromPlan(true);
    setRestoreScheduleDate(true);
    setPreview(null);
  }, [open, action, duty?.id]);

  useEffect(() => {
    if (!open || !duty) return;
    dutyService.previewCancel(duty.id, {
      action: previewAction,
      site_wide: siteWide,
      exclude_schedule_date: excludeDate,
      restore_schedule_date: restoreScheduleDate,
    })
      .then((result) => setPreview(result.item))
      .catch(() => setPreview(null));
  }, [open, duty, previewAction, siteWide, excludeDate, restoreScheduleDate]);

  const copy = ACTION_COPY[action];

  const handleSubmit = async () => {
    if (!duty) return;
    setSaving(true);
    try {
      if (action === "cancel") {
        await dutyService.cancelDuty(duty.id, {
          exclude_schedule_date: excludeDate,
          cancel_assignments: cancelAssignments,
          site_wide: siteWide,
        });
      } else if (action === "disable") {
        await dutyService.disableDuty(duty.id, { cancel_assignments: cancelAssignments });
      } else if (action === "restore") {
        await dutyService.restoreDuty(duty.id, {
          assign_from_plan: assignFromPlan,
          restore_schedule_date: restoreScheduleDate,
        });
      } else {
        await dutyService.unassignDuty(duty.id);
      }

      await SweetAlertService.success("Saved", copy.title + " completed.");
      onSuccess?.();
      onOpenChange(false);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "This shift action could not be saved.";
      SweetAlertService.error("Action failed", message);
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

        <div className="space-y-3 text-sm">
          <div className="rounded-lg border p-3">
            <div><span className="font-medium">Shift:</span> {duty?.title}</div>
            <div><span className="font-medium">Date:</span> {duty?.duty_date ? String(duty.duty_date).slice(0, 10) : "—"}</div>
            <div><span className="font-medium">Officers on this shift:</span> {preview?.assignment_count ?? duty?.assigned_guards_count ?? 0}</div>
          </div>

          {action === "cancel" && (
            <>
              <ToggleRow
                label="Close this date on the standing schedule"
                hint="Turn this off if generation should be allowed to recreate the shift later."
                checked={excludeDate}
                onCheckedChange={setExcludeDate}
              />
              <ToggleRow
                label="Apply to all 8-hour posts on this site"
                hint="Use this when the whole 24-hour day is cancelled, not only one post."
                checked={siteWide}
                onCheckedChange={setSiteWide}
              />
            </>
          )}

          {(action === "cancel" || action === "disable") && (
            <ToggleRow
              label="Cancel officer assignments"
              hint="Turn this off only if you need to keep the current officers attached while the shift is inactive."
              checked={cancelAssignments}
              onCheckedChange={setCancelAssignments}
            />
          )}

          {action === "restore" && (
            <>
              <ToggleRow
                label="Restore this date on the standing schedule"
                hint="Removes the cancelled-date exception so later generation keeps this day."
                checked={restoreScheduleDate}
                onCheckedChange={setRestoreScheduleDate}
              />
              <ToggleRow
                label="Assign officers from the assignment plan"
                hint="Leave this off if you will assign officers yourself after restore."
                checked={assignFromPlan}
                onCheckedChange={setAssignFromPlan}
              />
            </>
          )}

          <ChangePreviewPanel
            willChange={preview?.will_change || []}
            locked={preview?.locked || []}
            standingScheduleChanges={Boolean(preview?.standing_schedule_changes)}
            hint="Past, started, checked-in, and completed shifts stay locked."
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Keep current</Button>
            <Button onClick={handleSubmit} disabled={saving || ((preview?.locked.length ?? 0) > 0 && (preview?.will_change.length ?? 0) === 0)}>
              {saving ? "Saving..." : copy.confirm}
            </Button>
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
        <Label className="text-sm font-medium">{label}</Label>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
