"use client";

import { GuardAssignmentPlan } from "@/app/types/scheduling";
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
import { ChangePreviewPanel } from "@/components/shared/change-preview-panel";
import SweetAlertService from "@/lib/sweetAlert";
import { assignmentPlanService } from "@/service/scheduling.service";
import { useEffect, useState } from "react";

export type PlanAction = "pause" | "resume" | "disable" | "stop";

interface PlanActionDialogProps {
  plan: GuardAssignmentPlan | null;
  action: PlanAction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const ACTION_COPY: Record<PlanAction, { title: string; description: string }> = {
  pause: {
    title: "Pause roster",
    description: "Stop using this plan from the effective date. Unstarted future assignments can be cancelled.",
  },
  resume: {
    title: "Resume roster",
    description: "Make this plan active again and rewrite unstarted future assignments if you choose.",
  },
  disable: {
    title: "Disable roster",
    description: "Hide this plan from automation. Existing future assignments stay in place.",
  },
  stop: {
    title: "Stop roster",
    description: "End this plan, cancel unstarted future assignments, and keep history.",
  },
};

export function PlanActionDialog({
  plan,
  action,
  open,
  onOpenChange,
  onSuccess,
}: PlanActionDialogProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [effectiveDate, setEffectiveDate] = useState(today);
  const [cancelAssignments, setCancelAssignments] = useState(true);
  const [rewriteAssignments, setRewriteAssignments] = useState(true);
  const [preview, setPreview] = useState<{
    will_change: { id: number; title: string; duty_date: string }[];
    locked: { id: number; title: string; duty_date: string }[];
    standing_schedule_changes: boolean;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !plan || !action) return;
    assignmentPlanService.previewPlanChange(plan.id, {
      action,
      effective_date: effectiveDate,
      cancel_assignments: cancelAssignments,
    })
      .then((result) => setPreview(result.item))
      .catch(() => setPreview(null));
  }, [open, plan, action, effectiveDate, cancelAssignments]);

  if (!action) return null;
  const copy = ACTION_COPY[action];

  const handleSubmit = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      if (action === "pause") {
        await assignmentPlanService.pausePlan(plan.id, {
          effective_date: effectiveDate,
          cancel_assignments: cancelAssignments,
        });
      } else if (action === "resume") {
        await assignmentPlanService.resumePlan(plan.id, { rewrite_assignments: rewriteAssignments });
      } else if (action === "disable") {
        await assignmentPlanService.disablePlan(plan.id);
      } else {
        await assignmentPlanService.stopPlan(plan.id, { effective_date: effectiveDate });
      }

      await SweetAlertService.success("Saved", copy.title + " completed.");
      onSuccess?.();
      onOpenChange(false);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "The roster action could not be saved.";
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

        <div className="space-y-4">
          {(action === "pause" || action === "stop") && (
            <div className="space-y-1">
              <Label>Effective date</Label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(event) => setEffectiveDate(event.target.value)}
                className="flex h-9 w-full rounded-md border px-3 text-sm"
              />
            </div>
          )}

          {action === "pause" && (
            <div className="flex items-center justify-between rounded-lg border p-3 gap-3">
              <div>
                <p className="text-sm font-medium">Cancel unstarted future assignments</p>
                <p className="text-xs text-muted-foreground">Turn this off to pause the plan and leave current future officers in place.</p>
              </div>
              <Switch checked={cancelAssignments} onCheckedChange={setCancelAssignments} />
            </div>
          )}

          {action === "resume" && (
            <div className="flex items-center justify-between rounded-lg border p-3 gap-3">
              <div>
                <p className="text-sm font-medium">Rewrite unstarted future assignments</p>
                <p className="text-xs text-muted-foreground">Turn this off to resume the plan without changing the current roster.</p>
              </div>
              <Switch checked={rewriteAssignments} onCheckedChange={setRewriteAssignments} />
            </div>
          )}

          <ChangePreviewPanel
            willChange={preview?.will_change || []}
            locked={preview?.locked || []}
            standingScheduleChanges={false}
            hint="The standing shift schedule stays in place. Locked shifts keep their current officers."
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
