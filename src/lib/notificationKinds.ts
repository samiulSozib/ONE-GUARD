export type NotificationKind =
  | "sos"
  | "geofence"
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
    status: true,
    connection: false,
    other: true,
  },
  visible: {
    sos: true,
    geofence: true,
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
