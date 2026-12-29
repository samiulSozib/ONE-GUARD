"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export type DutyEditScope = "this_duty" | "this_and_future";

interface EditScopeFieldsProps {
  scope: DutyEditScope;
  onScopeChange: (scope: DutyEditScope) => void;
  effectiveDate: string;
  onEffectiveDateChange: (value: string) => void;
  showThisShiftOption?: boolean;
  showEffectiveDate?: boolean;
  disabled?: boolean;
}

export function EditScopeFields({
  scope,
  onScopeChange,
  effectiveDate,
  onEffectiveDateChange,
  showThisShiftOption = true,
  showEffectiveDate = true,
  disabled = false,
}: EditScopeFieldsProps) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 sm:p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
      <p className="mb-3 text-sm font-semibold text-amber-950 dark:text-amber-100">
        How should this change apply?
      </p>

      {showThisShiftOption ? (
        <RadioGroup
          value={scope}
          onValueChange={(value) => onScopeChange(value as DutyEditScope)}
          disabled={disabled}
          className="gap-3"
        >
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <RadioGroupItem value="this_duty" className="mt-0.5" />
            <span>
              <span className="font-medium">This shift only</span>
              <span className="block text-xs text-muted-foreground">
                Save this one date as an exception. The standing schedule stays the same.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <RadioGroupItem value="this_and_future" className="mt-0.5" />
            <span>
              <span className="font-medium">This shift and future shifts</span>
              <span className="block text-xs text-muted-foreground">
                Choose which current and upcoming generated shifts should receive this change.
              </span>
            </span>
          </label>
        </RadioGroup>
      ) : (
        <p className="mb-3 text-xs text-muted-foreground">
          Choose which current running and upcoming generated shifts should receive this change. Completed and ended shifts stay locked.
        </p>
      )}

      {showEffectiveDate && (scope === "this_and_future" || !showThisShiftOption) && (
        <div className="mt-3 space-y-1">
          <Label htmlFor="effective-date" className="text-xs sm:text-sm">
            Effective date
          </Label>
          <input
            id="effective-date"
            type="date"
            value={effectiveDate}
            disabled={disabled}
            onChange={(event) => onEffectiveDateChange(event.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
      )}
    </div>
  );
}
