"use client";

import { GuardAssignment } from "@/app/types/guardAssignment";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import SweetAlertService from "@/lib/sweetAlert";
import { cancelAssignment } from "@/store/slices/guardAssignmentSlice";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useEffect, useState } from "react";

interface CancelAssignmentDialogProps {
  assignment: GuardAssignment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CancelAssignmentDialog({
  assignment,
  open,
  onOpenChange,
  onSuccess,
}: CancelAssignmentDialogProps) {
  const dispatch = useAppDispatch();
  const [scope, setScope] = useState<"this_duty" | "this_and_future">("this_duty");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setScope("this_duty");
  }, [open, assignment?.id]);

  const handleSubmit = async () => {
    if (!assignment) return;
    setSaving(true);
    try {
      await dispatch(cancelAssignment({
        assignment_id: assignment.id,
        scope,
      })).unwrap();
      await SweetAlertService.success(
        "Assignment cancelled",
        scope === "this_duty"
          ? "This officer was removed from this shift. The shift stays open."
          : "This officer was removed from this shift and unstarted future shifts on the same schedule."
      );
      onSuccess?.();
      onOpenChange(false);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "This assignment could not be cancelled.";
      SweetAlertService.error("Cancel failed", message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cancel assignment</DialogTitle>
          <DialogDescription>
            Remove this officer without cancelling the shift. Choose whether later unstarted shifts on the same schedule also lose this officer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="rounded-lg border p-3">
            <div><span className="font-medium">Officer:</span> {assignment?.guard?.full_name || assignment?.guard_id}</div>
            <div><span className="font-medium">Shift:</span> {assignment?.duty?.title || assignment?.duty_id}</div>
          </div>

          <RadioGroup value={scope} onValueChange={(value) => setScope(value as "this_duty" | "this_and_future")}>
            <label className="flex cursor-pointer items-start gap-2">
              <RadioGroupItem value="this_duty" className="mt-0.5" />
              <span>
                <Label>This shift only</Label>
                <span className="block text-xs text-muted-foreground">The officer stays on later scheduled shifts.</span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-2">
              <RadioGroupItem value="this_and_future" className="mt-0.5" />
              <span>
                <Label>This shift and future shifts</Label>
                <span className="block text-xs text-muted-foreground">Unstarted future assignments for this officer on the same schedule are cancelled.</span>
              </span>
            </label>
          </RadioGroup>

          <div className="rounded-lg border p-3 text-xs text-muted-foreground">
            Started, checked-in, and completed assignments stay locked. Use Replace Guard when another officer should take the post immediately.
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Keep assignment</Button>
            <Button onClick={handleSubmit} disabled={saving}>{saving ? "Saving..." : "Cancel assignment"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
