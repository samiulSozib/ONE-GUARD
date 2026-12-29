"use client"

import {
  adminNotificationService,
  AdminInboxItem,
} from "@/service/adminNotification.service"
import { soundService } from "@/lib/soundService"
import {
  AdminNotificationPrefs,
  conversationKeyFor,
  conversationTitleFor,
  DEFAULT_NOTIFICATION_PREFS,
  NotificationKind,
  resolveNotificationKind,
} from "@/lib/notificationKinds"
import { useAppSelector } from "@/hooks/useAppSelector"
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

export interface SocketNotification {
  id: string
  type: string
  kind: NotificationKind
  title: string
  message: string
  timestamp: Date
  data?: Record<string, unknown>
  read: boolean
  conversationKey: string
  conversationTitle: string
  source: "api" | "local"
}

interface IncomingAlert extends SocketNotification {}

interface SocketNotificationContextType {
  notifications: SocketNotification[]
  visibleNotifications: SocketNotification[]
  unreadCount: number
  isSoundEnabled: boolean
  isNotificationVisible: boolean
  prefs: AdminNotificationPrefs
  isCenterOpen: boolean
  incomingAlert: IncomingAlert | null
  apiAvailable: boolean
  addNotification: (
    notification: Omit<SocketNotification, "id" | "timestamp" | "read" | "kind" | "conversationKey" | "conversationTitle" | "source"> & {
      kind?: NotificationKind
      conversationKey?: string
      conversationTitle?: string
      source?: "api" | "local"
      id?: string
      timestamp?: Date
      read?: boolean
    }
  ) => void
  ingestApiNotification: (item: AdminInboxItem | Record<string, unknown>) => void
  markAsRead: (id: string) => void
  markConversationRead: (conversationKey: string) => void
  markAllAsRead: () => void
  clearAll: () => void
  clearNotification: (id: string) => void
  toggleSound: () => void
  toggleNotificationVisibility: () => void
  showNotifications: () => void
  hideNotifications: () => void
  setKindVisible: (kind: NotificationKind, visible: boolean) => void
  setKindSound: (kind: NotificationKind, enabled: boolean) => void
  setRepeatStatus: (enabled: boolean) => void
  openCenter: (conversationKey?: string) => void
  closeCenter: () => void
  dismissIncoming: () => void
  selectedConversation: string | null
  setSelectedConversation: (key: string | null) => void
  previewKindSound: (kind: NotificationKind) => void
}

const HISTORY_KEY = "admin_notification_history"
const PREFS_KEY = "admin_notification_prefs"
const MAX_HISTORY = 300

const SocketNotificationContext = createContext<SocketNotificationContextType | undefined>(undefined)

function loadPrefs(): AdminNotificationPrefs {
  try {
    const saved = localStorage.getItem(PREFS_KEY)
    if (!saved) {
      return {
        ...DEFAULT_NOTIFICATION_PREFS,
        soundEnabled: soundService.loadSettings(),
      }
    }
    const parsed = JSON.parse(saved) as Partial<AdminNotificationPrefs>
    return {
      ...DEFAULT_NOTIFICATION_PREFS,
      ...parsed,
      sounds: { ...DEFAULT_NOTIFICATION_PREFS.sounds, ...(parsed.sounds || {}) },
      visible: { ...DEFAULT_NOTIFICATION_PREFS.visible, ...(parsed.visible || {}) },
    }
  } catch {
    return DEFAULT_NOTIFICATION_PREFS
  }
}

function normalizeHistoryItem(
  item: Omit<SocketNotification, "timestamp"> & { timestamp: string | Date }
): SocketNotification | null {
  const title = String(item.title || "")
  const type = String(item.type || "")
  if (type === "location" || title.includes("Location Update")) {
    return null
  }

  const data = (item.data || {}) as Record<string, unknown>
  const kind =
    item.kind ||
    resolveNotificationKind(
      type,
      typeof data.category === "string" ? data.category : null
    )
  const notification: SocketNotification = {
    ...item,
    type,
    kind,
    title,
    message: String(item.message || ""),
    timestamp: new Date(item.timestamp),
    data,
    read: Boolean(item.read),
    conversationKey: "",
    conversationTitle: "",
    source: item.source || "local",
  }
  notification.conversationKey = item.conversationKey || conversationKeyFor(notification)
  notification.conversationTitle =
    item.conversationTitle || conversationTitleFor(notification)
  return notification
}

function notificationFingerprint(item: {
  kind: NotificationKind
  title: string
  message: string
  data?: Record<string, unknown>
}) {
  return `${item.kind}|${item.title}|${item.message}|${item.data?.guard_id ?? ""}`
}

function isRecentDuplicate(
  existing: SocketNotification,
  next: Pick<SocketNotification, "kind" | "title" | "message" | "timestamp" | "data">,
  windowMs = 20000
) {
  return (
    notificationFingerprint(existing) === notificationFingerprint(next) &&
    Math.abs(existing.timestamp.getTime() - next.timestamp.getTime()) < windowMs
  )
}

function dedupeHistory(items: SocketNotification[]) {
  const kept: SocketNotification[] = []
  items.forEach((item) => {
    if (kept.some((existing) => isRecentDuplicate(existing, item))) return
    kept.push(item)
  })
  return kept
}

function loadHistory(): SocketNotification[] {
  try {
    const saved = localStorage.getItem(HISTORY_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved) as Array<Omit<SocketNotification, "timestamp"> & { timestamp: string }>
    return dedupeHistory(
      parsed
        .map(normalizeHistoryItem)
        .filter((item): item is SocketNotification => item !== null)
    )
  } catch {
    return []
  }
}

function persistHistory(items: SocketNotification[]) {
  localStorage.setItem(
    HISTORY_KEY,
    JSON.stringify(
      items.slice(0, MAX_HISTORY).map((item) => ({
        ...item,
        timestamp: item.timestamp.toISOString(),
      }))
    )
  )
}

function fromApiItem(item: AdminInboxItem | Record<string, unknown>): SocketNotification {
  const data = ((item as AdminInboxItem).data || {}) as Record<string, unknown>
  const type = String((item as AdminInboxItem).type || "other")
  const kind = resolveNotificationKind(type, typeof data.category === "string" ? data.category : null)
  const created = (item as AdminInboxItem).created_at
    ? new Date(String((item as AdminInboxItem).created_at))
    : new Date()

  const notification: SocketNotification = {
    id: `api-${(item as AdminInboxItem).id}`,
    type,
    kind,
    title: String((item as AdminInboxItem).title || "Notification"),
    message: String((item as AdminInboxItem).message || ""),
    timestamp: created,
    data,
    read: Boolean((item as AdminInboxItem).is_read),
    conversationKey: "",
    conversationTitle: "",
    source: "api",
  }

  notification.conversationKey = conversationKeyFor(notification)
  notification.conversationTitle = conversationTitleFor(notification)
  return notification
}

export function SocketNotificationProvider({ children }: { children: React.ReactNode }) {
  const userId = useAppSelector((state) => state.auth.user?.id)
  const [notifications, setNotifications] = useState<SocketNotification[]>([])
  const [prefs, setPrefs] = useState<AdminNotificationPrefs>(DEFAULT_NOTIFICATION_PREFS)
  const [isCenterOpen, setIsCenterOpen] = useState(false)
  const [incomingAlert, setIncomingAlert] = useState<IncomingAlert | null>(null)
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [apiAvailable, setApiAvailable] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const notificationsRef = useRef<SocketNotification[]>([])

  useEffect(() => {
    const nextPrefs = loadPrefs()
    setPrefs(nextPrefs)
    soundService.setEnabled(nextPrefs.soundEnabled)
    const history = loadHistory()
    notificationsRef.current = history
    setNotifications(history)
    try {
      setIsCenterOpen(localStorage.getItem("admin_notification_center_open") === "true")
    } catch {
      setIsCenterOpen(false)
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
    soundService.setEnabled(prefs.soundEnabled)
  }, [prefs, hydrated])

  useEffect(() => {
    if (!hydrated) return
    notificationsRef.current = notifications
    persistHistory(notifications)
  }, [notifications, hydrated])

  const mergeNotifications = useCallback((incoming: SocketNotification[]) => {
    setNotifications((prev) => {
      const map = new Map<string, SocketNotification>()
      ;[...incoming, ...prev].forEach((item) => {
        if (!map.has(item.id)) map.set(item.id, item)
      })
      const merged = dedupeHistory(
        Array.from(map.values()).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      ).slice(0, MAX_HISTORY)
      notificationsRef.current = merged
      return merged
    })
  }, [])

  useEffect(() => {
    if (!hydrated) return

    let cancelled = false

    adminNotificationService
      .list({ per_page: 100 })
      .then((body) => {
        if (cancelled) return
        setApiAvailable(true)
        mergeNotifications((body.items || []).map(fromApiItem))
      })
      .catch(() => {
        if (!cancelled) setApiAvailable(false)
      })

    return () => {
      cancelled = true
    }
  }, [hydrated, mergeNotifications])

  const addNotification = useCallback<SocketNotificationContextType["addNotification"]>(
    (notification) => {
      const kind =
        notification.kind ||
        resolveNotificationKind(
          notification.type,
          typeof notification.data?.category === "string"
            ? String(notification.data.category)
            : null
        )

      const next: SocketNotification = {
        id: notification.id || `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        type: notification.type,
        kind,
        title: notification.title,
        message: notification.message,
        timestamp: notification.timestamp || new Date(),
        data: notification.data,
        read: notification.read ?? false,
        conversationKey: notification.conversationKey || conversationKeyFor({ ...notification, kind }),
        conversationTitle:
          notification.conversationTitle ||
          conversationTitleFor({ ...notification, kind }),
        source: notification.source || "local",
      }

      const prev = notificationsRef.current
      if (prev.some((item) => item.id === next.id)) return
      if (prev.some((item) => isRecentDuplicate(item, next))) return

      const updated = [next, ...prev].slice(0, MAX_HISTORY)
      notificationsRef.current = updated
      setNotifications(updated)

      const allowed = prefs.visible[kind]
      if (!allowed) return

      if (prefs.soundEnabled && prefs.sounds[kind]) {
        soundService.playKind(kind)
      }

      if (kind === "activity" && !prefs.sounds.activity) return

      setIncomingAlert(next)
    },
    [prefs]
  )

  const ingestApiNotification = useCallback(
    (item: AdminInboxItem | Record<string, unknown>) => {
      const userValue = (item as { user_id?: number }).user_id
      if (userId && userValue && Number(userValue) !== Number(userId)) {
        return
      }
      addNotification(fromApiItem(item as AdminInboxItem))
    },
    [addNotification, userId]
  )

  useEffect(() => {
    if (!incomingAlert) return
    if (incomingAlert.kind === "sos") return
    const timer = window.setTimeout(() => setIncomingAlert(null), 6000)
    return () => window.clearTimeout(timer)
  }, [incomingAlert])

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    )
    if (id.startsWith("api-") && apiAvailable) {
      const numericId = Number(id.replace("api-", ""))
      if (Number.isFinite(numericId)) {
        void adminNotificationService.markRead(numericId).catch(() => undefined)
      }
    }
  }, [apiAvailable])

  const markConversationRead = useCallback(
    (conversationKey: string) => {
      setNotifications((prev) =>
        prev.map((item) =>
          item.conversationKey === conversationKey ? { ...item, read: true } : item
        )
      )
      if (apiAvailable) {
        void adminNotificationService.markConversationRead(conversationKey).catch(() => undefined)
      }
    },
    [apiAvailable]
  )

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
    if (apiAvailable) {
      void adminNotificationService.markAllRead().catch(() => undefined)
    }
  }, [apiAvailable])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  const clearNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const toggleSound = useCallback(() => {
    setPrefs((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
  }, [])

  const toggleNotificationVisibility = useCallback(() => {
    setPrefs((prev) => {
      const nextVisible = !Object.values(prev.visible).some(Boolean)
      return {
        ...prev,
        visible: {
          sos: nextVisible,
          geofence: nextVisible,
          operations: nextVisible,
          activity: nextVisible,
          status: nextVisible,
          connection: nextVisible,
          other: nextVisible,
        },
      }
    })
  }, [])

  const showNotifications = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      visible: { ...prev.visible, sos: true, geofence: true, operations: true, activity: true, status: true, other: true },
    }))
  }, [])

  const hideNotifications = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      visible: {
        sos: false,
        geofence: false,
        operations: false,
        activity: false,
        status: false,
        connection: false,
        other: false,
      },
    }))
  }, [])

  const setKindVisible = useCallback((kind: NotificationKind, visible: boolean) => {
    setPrefs((prev) => ({
      ...prev,
      visible: { ...prev.visible, [kind]: visible },
    }))
  }, [])

  const setKindSound = useCallback((kind: NotificationKind, enabled: boolean) => {
    setPrefs((prev) => ({
      ...prev,
      sounds: { ...prev.sounds, [kind]: enabled },
    }))
  }, [])

  const setRepeatStatus = useCallback((enabled: boolean) => {
    setPrefs((prev) => ({ ...prev, repeatStatus: enabled }))
  }, [])

  const openCenter = useCallback((conversationKey?: string) => {
    setIsCenterOpen(true)
    try {
      localStorage.setItem("admin_notification_center_open", "true")
    } catch {
      // Keep the in-memory open state if storage is unavailable.
    }
    if (conversationKey) setSelectedConversation(conversationKey)
  }, [])

  const closeCenter = useCallback(() => {
    setIsCenterOpen(false)
    try {
      localStorage.setItem("admin_notification_center_open", "false")
    } catch {
      // Keep the in-memory closed state if storage is unavailable.
    }
  }, [])

  const dismissIncoming = useCallback(() => {
    setIncomingAlert(null)
  }, [])

  const previewKindSound = useCallback((kind: NotificationKind) => {
    soundService.playKind(kind, true)
  }, [])

  const visibleNotifications = useMemo(
    () => notifications.filter((item) => prefs.visible[item.kind]),
    [notifications, prefs.visible]
  )

  const unreadCount = visibleNotifications.filter((item) => !item.read).length
  const isNotificationVisible = Object.values(prefs.visible).some(Boolean)

  return (
    <SocketNotificationContext.Provider
      value={{
        notifications,
        visibleNotifications,
        unreadCount,
        isSoundEnabled: prefs.soundEnabled,
        isNotificationVisible,
        prefs,
        isCenterOpen,
        incomingAlert,
        apiAvailable,
        addNotification,
        ingestApiNotification,
        markAsRead,
        markConversationRead,
        markAllAsRead,
        clearAll,
        clearNotification,
        toggleSound,
        toggleNotificationVisibility,
        showNotifications,
        hideNotifications,
        setKindVisible,
        setKindSound,
        setRepeatStatus,
        openCenter,
        closeCenter,
        dismissIncoming,
        selectedConversation,
        setSelectedConversation,
        previewKindSound,
      }}
    >
      {children}
    </SocketNotificationContext.Provider>
  )
}

export function useSocketNotifications() {
  const context = useContext(SocketNotificationContext)
  if (context === undefined) {
    throw new Error("useSocketNotifications must be used within a SocketNotificationProvider")
  }
  return context
}
