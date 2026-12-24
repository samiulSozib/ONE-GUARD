"use client";

interface PreviewItem {
  id: number;
  title: string;
  duty_date: string | null;
}

interface ChangePreviewPanelProps {
  willChange: PreviewItem[];
  locked: PreviewItem[];
  standingScheduleChanges: boolean;
  hint?: string;
}

export function ChangePreviewPanel({
  willChange,
  locked,
  standingScheduleChanges,
  hint,
}: ChangePreviewPanelProps) {
  return (
    <div className="rounded-lg border p-3 text-sm space-y-2">
      <p className="font-medium">What will happen</p>
      <p className="text-xs text-muted-foreground">
        {standingScheduleChanges
          ? "The standing schedule will change."
          : "The standing schedule stays in place."}
      </p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      <p>Unstarted shifts that will change: {willChange.length}</p>
      <p>Locked shifts that will stay: {locked.length}</p>
      {willChange.slice(0, 6).map((item, index) => (
        <div key={`${item.id}-${item.duty_date}-${index}`} className="text-xs text-muted-foreground">
          {item.duty_date} — {item.title}
        </div>
      ))}
    </div>
  );
}
