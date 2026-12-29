export type NotificationKind =
  | "sos"
  | "geofence"
  | "operations"
  | "activity"
  | "status"
  | "connection"
  | "other"

export type NotificationKindPrefs = Record<NotificationKind, boolean>

export interface AdminNotificationPrefs {
  soundEnabled: boolean
  sounds: NotificationKindPrefs
  visible: NotificationKindPrefs
  repeatStatus: boolean
}

export const DEFAULT_NOTIFICATION_PREFS: AdminNotificationPrefs = {
  soundEnabled: true,
  sounds: {
    sos: true,
    geofence: true,
    operations: true,
    activity: false,
    status: true,
    connection: false,
    other: true,
  },
  visible: {
    sos: true,
    geofence: true,
    operations: true,
    activity: true,
    status: true,
    connection: false,
    other: true,
  },
  repeatStatus: false,
}

export const NOTIFICATION_KIND_META: Record<
  NotificationKind,
  { label: string; description: string }
> = {
  sos: {
    label: "SOS",
    description: "Emergency alerts from guards. These stay loud and distinct.",
  },
  geofence: {
    label: "Duty area",
    description: "Guard left the assigned radius or stayed outside too long.",
  },
  operations: {
    label: "Needs attention",
    description: "Incidents, early checkouts, missed patrol visits and overdue check-ins.",
  },
  activity: {
    label: "Guard activity",
    description: "Routine check-ins, checkouts, breaks and patrol visits. Turn on sound to also get pop-ups.",
  },
  status: {
    label: "Online status",
    description: "Guard came online or went offline.",
  },
  connection: {
    label: "Live connection",
    description: "Realtime map connected or disconnected.",
  },
  other: {
    label: "Other updates",
    description: "Remaining office alerts that do not fit the groups above.",
  },
}

export function resolveNotificationKind(
  type?: string | null,
  category?: string | null
): NotificationKind {
  const value = `${category || ""} ${type || ""}`.toLowerCase()

  if (category === "operations") return "operations"
  if (category === "activity") return "activity"
  if (value.includes("sos")) return "sos"
  if (
    value.includes("geofence") ||
    value.includes("duty_area") ||
    value.includes("left_duty") ||
    value.includes("outside")
  ) {
    return "geofence"
  }
  if (value.includes("status") || value.includes("online") || value.includes("offline")) {
    return "status"
  }
  if (value.includes("connection") || value.includes("connect")) {
    return "connection"
  }
  return "other"
}

export function conversationKeyFor(notification: {
  data?: Record<string, unknown> | null
  kind?: NotificationKind
}): string {
  const data = notification.data || {}
  if (typeof data.conversation_key === "string" && data.conversation_key) {
    return data.conversation_key
  }
  if (notification.kind === "sos" || data.category === "sos") return "sos"
  if (data.guard_id) return `guard:${data.guard_id}`
  return "operations"
}

export function conversationTitleFor(notification: {
  data?: Record<string, unknown> | null
  title?: string
  kind?: NotificationKind
}): string {
  const data = notification.data || {}
  if (typeof data.conversation_title === "string" && data.conversation_title) {
    return data.conversation_title
  }
  if (notification.kind === "sos" || data.category === "sos") return "SOS"
  if (notification.kind === "connection" || data.category === "connection") return "Operations"
  if (typeof data.full_name === "string") return data.full_name
  return notification.title || "Operations"
}

export function notificationDestination(notification: {
  data?: Record<string, unknown> | null
}): { href: string; label: string } | null {
  const data = notification.data || {}
  const id = (value: unknown) => {
    const parsed = Number(value)
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null
  }
  const assignmentId = id(data.assignment_id)
  const incidentId = id(data.incident_id)
  const guardId = id(data.guard_id)

  if (data.screen === "incident_details" && incidentId) {
    return { href: `/incident/${incidentId}`, label: "Open incident" }
  }
  if (data.screen === "mobile_patrol_operations") {
    return { href: "/mobile-patrol-operations", label: "Open patrol" }
  }
  if (data.screen === "shift_operations" && assignmentId) {
    const tab = data.early_checkout_request_id ? "&tab=early_checkout" : data.duty_status_report_id ? "&tab=reports" : ""
    return { href: `/shift-operations?assignmentId=${assignmentId}${tab}`, label: "Open shift" }
  }
  if (data.duty_status_report_id) {
    return { href: "/duty-status-report", label: "Open reports" }
  }
  if (guardId) {
    return { href: `/guard-live-map?guardId=${guardId}`, label: "Live map" }
  }
  return null
}
