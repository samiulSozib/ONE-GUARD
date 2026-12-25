"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { EditScopeFields, DutyEditScope } from "@/components/shared/edit-scope-fields";
import SweetAlertService from "@/lib/sweetAlert";
import { useEffect, useState } from "react";

interface EditDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heading: string;
  description: string;
  title: string;
  notes?: string | null;
  extraDescription?: string | null;
  showDescription?: boolean;
  showTitle?: boolean;
  showScope?: boolean;
  helperText?: string;
  scope?: DutyEditScope;
  onSave: (data: {
    title: string;
    notes: string | null;
    description?: string | null;
    apply_scope: DutyEditScope | "future" | "schedule_only" | "plan_only";
    effective_date?: string;
    details_only: true;
  }) => Promise<void>;
  onSuccess?: () => void;
}

export function EditDetailsDialog({
  open,
  onOpenChange,
  heading,
  description,
  title,
  notes,
  extraDescription,
  showDescription = false,
  showTitle = true,
  showScope = true,
  helperText = "This updates labels and notes only. Use Change this shift or Change from date when coverage times, site, or headcount must change.",
  scope = "this_duty",
  onSave,
  onSuccess,
}: EditDetailsDialogProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [formTitle, setFormTitle] = useState(title);
  const [formNotes, setFormNotes] = useState(notes || "");
  const [formDescription, setFormDescription] = useState(extraDescription || "");
  const [applyScope, setApplyScope] = useState<DutyEditScope>(scope);
  const [effectiveDate, setEffectiveDate] = useState(today);
  const [copyToFuture, setCopyToFuture] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFormTitle(title);
    setFormNotes(notes || "");
    setFormDescription(extraDescription || "");
    setApplyScope(scope);
    setEffectiveDate(today);
    setCopyToFuture(false);
  }, [open, title, notes, extraDescription, scope, today]);

  const handleSubmit = async () => {
    if (showTitle && !formTitle.trim()) {
      SweetAlertService.error("Title required", "Enter a title before saving.");
      return;
    }

    setSaving(true);
    try {
      const scheduleScope = copyToFuture ? "future" : "schedule_only";
      await onSave({
        title: showTitle ? formTitle.trim() : formTitle,
        notes: formNotes.trim() || null,
        description: showDescription ? formDescription.trim() || null : undefined,
        apply_scope: showDescription ? scheduleScope : applyScope,
        effective_date: effectiveDate,
        details_only: true,
      });
      await SweetAlertService.success("Saved", "Details were updated. Coverage times were left unchanged.");
      onSuccess?.();
      onOpenChange(false);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "These details could not be saved.";
      SweetAlertService.error("Update failed", message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {showTitle ? (
            <div className="space-y-1">
              <Label htmlFor="details-title">Title</Label>
              <Input
                id="details-title"
                value={formTitle}
                onChange={(event) => setFormTitle(event.target.value)}
              />
            </div>
          ) : null}

          {showDescription ? (
            <div className="space-y-1">
              <Label htmlFor="details-description">Description</Label>
              <Textarea
                id="details-description"
                className="min-h-20 max-h-32"
                value={formDescription}
                onChange={(event) => setFormDescription(event.target.value)}
                placeholder="Standing schedule description"
              />
            </div>
          ) : null}

          <div className="space-y-1">
            <Label htmlFor="details-notes">Notes</Label>
            <Textarea
              id="details-notes"
              className="min-h-24 max-h-40"
              value={formNotes}
              onChange={(event) => setFormNotes(event.target.value)}
              placeholder="Instructions or internal notes"
            />
          </div>

          {showScope && !showDescription ? (
            <EditScopeFields
              scope={applyScope}
              onScopeChange={setApplyScope}
              effectiveDate={effectiveDate}
              onEffectiveDateChange={setEffectiveDate}
            />
          ) : null}

          {showDescription ? (
            <div className="flex items-center justify-between rounded-lg border p-3 gap-3">
              <div>
                <p className="text-sm font-medium">Copy title and notes onto unstarted future shifts</p>
                <p className="text-xs text-muted-foreground">
                  Description stays on the standing schedule. Times, headcount, and officers stay unchanged.
                </p>
              </div>
              <Switch checked={copyToFuture} onCheckedChange={setCopyToFuture} />
            </div>
          ) : null}

          {showDescription && copyToFuture ? (
            <div className="space-y-1">
              <Label>Effective date</Label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(event) => setEffectiveDate(event.target.value)}
                className="flex h-9 w-full rounded-md border px-3 text-sm"
              />
            </div>
          ) : null}

          <div className="rounded-lg border p-3 text-xs text-muted-foreground">
            {helperText}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={saving}>
              {saving ? "Saving..." : "Save details"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
