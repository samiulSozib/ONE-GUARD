"use client";

import { Checkbox } from "@/components/ui/checkbox";

export interface GeneratedShiftOption {
  id: number;
  title: string;
  duty_date: string | null;
  start_datetime?: string | null;
  end_datetime?: string | null;
  status?: string | null;
  is_running?: boolean;
  is_upcoming?: boolean;
  checked_in?: boolean;
  can_edit?: boolean;
}

interface GeneratedShiftPickerProps {
  shifts: GeneratedShiftOption[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
}

function formatShiftLabel(shift: GeneratedShiftOption) {
  const start = shift.start_datetime
    ? new Date(shift.start_datetime).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";
  const end = shift.end_datetime
    ? new Date(shift.end_datetime).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return `${shift.duty_date || "No date"} · ${start}${end ? ` – ${end}` : ""}`;
}

function shiftState(shift: GeneratedShiftOption) {
  if (!shift.can_edit) return "Locked";
  if (shift.is_running) return shift.checked_in ? "Running · checked in" : "Running";
  if (shift.is_upcoming) return "Upcoming";
  return "Open";
}

export function shiftsFromPreview(preview?: {
  shifts?: GeneratedShiftOption[];
  will_change?: { id: number; title: string; duty_date: string | null }[];
  locked?: { id: number; title: string; duty_date: string | null }[];
} | null): GeneratedShiftOption[] {
  if (preview?.shifts?.length) return preview.shifts;

  const editable = (preview?.will_change || []).map((shift) => ({
    ...shift,
    can_edit: true,
    is_upcoming: true,
  }));
  const locked = (preview?.locked || []).map((shift) => ({
    ...shift,
    can_edit: false,
  }));

  return [...locked, ...editable];
}

export function GeneratedShiftPicker({
  shifts,
  selectedIds,
  onChange,
  disabled = false,
}: GeneratedShiftPickerProps) {
  const editableIds = shifts.filter((shift) => shift.can_edit).map((shift) => shift.id);

  const toggle = (id: number, checked: boolean) => {
    if (checked) {
      onChange(Array.from(new Set([...selectedIds, id])));
      return;
    }
    onChange(selectedIds.filter((selectedId) => selectedId !== id));
  };

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 sm:p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">
            Shifts this change will update
          </p>
          <p className="text-xs text-muted-foreground">
            Current running and upcoming generated shifts are listed. Completed and ended shifts stay locked.
          </p>
        </div>
        <button
          type="button"
          className="text-xs font-medium text-amber-900 underline-offset-2 hover:underline dark:text-amber-100"
          disabled={disabled || editableIds.length === 0}
          onClick={() =>
            onChange(
              selectedIds.length === editableIds.length ? [] : editableIds
            )
          }
        >
          {selectedIds.length === editableIds.length ? "Clear" : "Select all"}
        </button>
      </div>

      <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
        {shifts.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No current or upcoming generated shifts were found.
          </p>
        ) : (
          shifts.map((shift) => {
            const locked = !shift.can_edit;
            return (
              <label
                key={shift.id}
                className={`flex items-start gap-2 rounded-lg border bg-white/80 px-2 py-2 text-sm dark:bg-gray-900/40 ${
                  locked ? "opacity-70" : "cursor-pointer"
                }`}
              >
                <Checkbox
                  checked={selectedIds.includes(shift.id)}
                  disabled={disabled || locked}
                  onCheckedChange={(value) => toggle(shift.id, value === true)}
                  className="mt-0.5"
                />
                <span>
                  <span className="font-medium">{shift.title}</span>
                  <span className="block text-xs text-muted-foreground">
                    {formatShiftLabel(shift)} · {shiftState(shift)}
                  </span>
                </span>
              </label>
            );
          })
        )}
      </div>
    </div>
  );
}
