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
import { AsyncEntitySelect } from "@/components/ui/async-entity-select";
import SweetAlertService from "@/lib/sweetAlert";
import { dutyService } from "@/service/duty.service";
import { useState } from "react";

interface TwelveHourFallbackDialogProps {
  duty: Duty | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function TwelveHourFallbackDialog({
  duty,
  open,
  onOpenChange,
  onSuccess,
}: TwelveHourFallbackDialogProps) {
  const [firstGuardId, setFirstGuardId] = useState("");
  const [secondGuardId, setSecondGuardId] = useState("");
  const [saving, setSaving] = useState(false);

  const dutyDate = duty?.duty_date
    ? String(duty.duty_date).slice(0, 10)
    : "";

  const handleSubmit = async () => {
    if (!duty?.site_id || !dutyDate) {
      SweetAlertService.error("Missing shift", "Select a scheduled shift first.");
      return;
    }

    if (!firstGuardId || !secondGuardId) {
      SweetAlertService.error("Guards required", "Choose two different guards.");
      return;
    }

    if (firstGuardId === secondGuardId) {
      SweetAlertService.error("Guards required", "Choose two different guards.");
      return;
    }

    setSaving(true);
    try {
      await dutyService.applyTwelveHourFallback({
        site_id: duty.site_id,
        duty_date: dutyDate,
        first_guard_id: Number(firstGuardId),
        second_guard_id: Number(secondGuardId),
      });

      await SweetAlertService.success(
        "12-hour fallback saved",
        "This date is now covered by two 12-hour shifts. The standing 8-hour schedules are unchanged."
      );
      onSuccess?.();
      onOpenChange(false);
      setFirstGuardId("");
      setSecondGuardId("");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not apply 12-hour fallback coverage.";
      SweetAlertService.error("Fallback failed", message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cover this day with 2 x 12-hour shifts</DialogTitle>
          <DialogDescription>
            Use this only when the third guard is not available. The 24-hour contract stays the same, and the next day returns to the normal 8-hour shifts.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/40 p-3 text-sm">
            <div><span className="font-medium">Site:</span> {duty?.site?.site_name || "Selected site"}</div>
            <div><span className="font-medium">Date:</span> {dutyDate || "—"}</div>
            <div className="mt-2 text-xs text-muted-foreground">
              The unstarted 8-hour shifts for this site and date will be replaced by 12-hour exception shifts.
            </div>
          </div>

          <div className="space-y-2">
            <Label>First 12-hour guard</Label>
            <AsyncEntitySelect
              entity="guard"
              value={firstGuardId}
              onChange={setFirstGuardId}
              placeholder="Select first guard"
              enabled={open}
            />
          </div>

          <div className="space-y-2">
            <Label>Second 12-hour guard</Label>
            <AsyncEntitySelect
              entity="guard"
              value={secondGuardId}
              onChange={setSecondGuardId}
              placeholder="Select second guard"
              enabled={open}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={saving}>
              {saving ? "Saving..." : "Apply 12-hour fallback"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
