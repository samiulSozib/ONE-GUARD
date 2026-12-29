"use client"

import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent } from "react"
import { usePathname, useRouter } from "next/navigation"
import { formatDistanceToNow } from "date-fns"
import {
  Activity,
  Bell,
  ClipboardCheck,
  BellOff,
  CheckCheck,
  GripVertical,
  MapPin,
  Settings2,
  ShieldAlert,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import {
  NOTIFICATION_KIND_META,
  NotificationKind,
  notificationDestination,
} from "@/lib/notificationKinds"
import {
  SocketNotification,
  useSocketNotifications,
} from "@/components/contexts/SocketNotificationContext"

const KIND_ORDER: NotificationKind[] = [
  "sos",
  "geofence",
  "operations",
  "activity",
  "status",
  "connection",
  "other",
]

function kindCardClass(kind: NotificationKind, unread: boolean) {
  const base = "rounded-2xl border px-3 py-2.5 shadow-sm"
  switch (kind) {
    case "sos":
      return cn(
        base,
        "border-red-500/70 bg-red-600 text-white",
        unread && "ring-2 ring-red-300"
      )
    case "geofence":
      return cn(
        base,
        "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-50",
        unread && "ring-2 ring-amber-200"
      )
    case "operations":
      return cn(
        base,
        "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-50",
        unread && "ring-2 ring-sky-200"
      )
    case "activity":
      return cn(base, "border-border bg-muted/40", unread && "ring-1 ring-primary/20")
    case "status":
      return cn(
        base,
        "border-emerald-200 bg-white text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-50",
        unread && "ring-2 ring-emerald-200"
      )
    case "connection":
      return cn(
        base,
        "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      )
    default:
      return cn(
        base,
        "border-border bg-background",
        unread && "ring-2 ring-primary/20"
      )
  }
}

const PANEL_POS_KEY = "admin_notification_panel_pos"
const PANEL_WIDTH = 640
const PANEL_HEIGHT = 520

function clampPanelPosition(x: number, y: number, width: number, height: number) {
  const maxX = Math.max(8, window.innerWidth - width - 8)
  const maxY = Math.max(8, window.innerHeight - height - 8)
  return {
    x: Math.min(Math.max(8, x), maxX),
    y: Math.min(Math.max(8, y), maxY),
  }
}

function defaultPanelPosition() {
  if (typeof window === "undefined") return { x: 24, y: 88 }
  const width = Math.min(PANEL_WIDTH, window.innerWidth - 16)
  const height = Math.min(PANEL_HEIGHT, window.innerHeight - 96)
  return clampPanelPosition(window.innerWidth - width - 20, 88, width, height)
}

function KindIcon({ kind }: { kind: NotificationKind }) {
  if (kind === "sos") return <ShieldAlert className="h-4 w-4" />
  if (kind === "geofence") return <MapPin className="h-4 w-4" />
  if (kind === "operations") return <ClipboardCheck className="h-4 w-4" />
  if (kind === "activity") return <Activity className="h-4 w-4" />
  if (kind === "status") return <Bell className="h-4 w-4" />
  if (kind === "connection") return <Wifi className="h-4 w-4" />
  return <Bell className="h-4 w-4" />
}

function MessageCard({
  notification,
  onOpen,
}: {
  notification: SocketNotification
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn("w-full text-left transition hover:opacity-95", kindCardClass(notification.kind, !notification.read))}
    >
      <div className="flex items-start gap-2">
        <div className="mt-0.5">
          <KindIcon kind={notification.kind} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold">{notification.title}</p>
            <span className={cn("shrink-0 text-[10px]", notification.kind === "sos" ? "text-white/80" : "text-muted-foreground")}>
              {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
            </span>
          </div>
          <p className={cn("mt-1 text-xs leading-relaxed", notification.kind === "sos" ? "text-white/90" : "text-muted-foreground")}>
            {notification.message}
          </p>
          {(notification.kind === "operations" || notification.kind === "activity") && notificationDestination(notification) ? (
            <span className="mt-1.5 inline-block text-[11px] font-semibold underline underline-offset-2">
              {notificationDestination(notification)?.label}
            </span>
          ) : null}
        </div>
      </div>
    </button>
  )
}

export function NotificationCenter({ variant = "floating" }: { variant?: "floating" | "page" }) {
  const router = useRouter()
  const pathname = usePathname()
  const {
    visibleNotifications,
    unreadCount,
    isSoundEnabled,
    prefs,
    isCenterOpen,
    incomingAlert,
    apiAvailable,
    markAsRead,
    markConversationRead,
    markAllAsRead,
    toggleSound,
    setKindVisible,
    setKindSound,
    setRepeatStatus,
    openCenter,
    closeCenter,
    dismissIncoming,
    selectedConversation,
    setSelectedConversation,
    previewKindSound,
  } = useSocketNotifications()

  const [showSettings, setShowSettings] = useState(false)
  const [panelPos, setPanelPos] = useState({ x: 24, y: 88 })
  const panelPosRef = useRef(panelPos)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    originX: number
    originY: number
  } | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)

  const updatePanelPos = (next: { x: number; y: number }) => {
    panelPosRef.current = next
    setPanelPos(next)
  }

  useEffect(() => {
    if (variant !== "floating") return
    try {
      const saved = localStorage.getItem(PANEL_POS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as { x: number; y: number }
        const width = panelRef.current?.offsetWidth || Math.min(PANEL_WIDTH, window.innerWidth - 16)
        const height = panelRef.current?.offsetHeight || Math.min(PANEL_HEIGHT, window.innerHeight - 96)
        updatePanelPos(clampPanelPosition(parsed.x, parsed.y, width, height))
        return
      }
    } catch {
      // Fall back to the default corner if saved position cannot be read.
    }
    updatePanelPos(defaultPanelPosition())
  }, [variant])

  useEffect(() => {
    if (variant !== "floating") return

    const handleResize = () => {
      const width = panelRef.current?.offsetWidth || Math.min(PANEL_WIDTH, window.innerWidth - 16)
      const height = panelRef.current?.offsetHeight || Math.min(PANEL_HEIGHT, window.innerHeight - 96)
      updatePanelPos(clampPanelPosition(panelPosRef.current.x, panelPosRef.current.y, width, height))
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [variant])

  const startDrag = (event: PointerEvent<HTMLDivElement> | ReactMouseEvent<HTMLDivElement>) => {
    if (variant !== "floating") return
    const target = event.target as HTMLElement
    if (target.closest("button, a, input, [role='switch']")) return

    dragRef.current = {
      pointerId: "pointerId" in event ? event.pointerId : 1,
      startX: event.clientX,
      startY: event.clientY,
      originX: panelPosRef.current.x,
      originY: panelPosRef.current.y,
    }
  }

  useEffect(() => {
    if (variant !== "floating") return

    const handleMove = (event: globalThis.MouseEvent) => {
      if (!dragRef.current) return
      const width = panelRef.current?.offsetWidth || PANEL_WIDTH
      const height = panelRef.current?.offsetHeight || PANEL_HEIGHT
      updatePanelPos(
        clampPanelPosition(
          dragRef.current.originX + (event.clientX - dragRef.current.startX),
          dragRef.current.originY + (event.clientY - dragRef.current.startY),
          width,
          height
        )
      )
    }

    const handleUp = () => {
      if (!dragRef.current) return
      dragRef.current = null
      try {
        localStorage.setItem(PANEL_POS_KEY, JSON.stringify(panelPosRef.current))
      } catch {
        // Position still works for this session if storage is unavailable.
      }
    }

    window.addEventListener("pointermove", handleMove)
    window.addEventListener("mousemove", handleMove)
    window.addEventListener("pointerup", handleUp)
    window.addEventListener("mouseup", handleUp)
    return () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("mousemove", handleMove)
      window.removeEventListener("pointerup", handleUp)
      window.removeEventListener("mouseup", handleUp)
    }
  }, [variant])

  const conversations = useMemo(() => {
    const map = new Map<
      string,
      { key: string; title: string; unread: number; last: SocketNotification }
    >()

    visibleNotifications.forEach((item) => {
      const existing = map.get(item.conversationKey)
      if (!existing) {
        map.set(item.conversationKey, {
          key: item.conversationKey,
          title: item.conversationTitle,
          unread: item.read ? 0 : 1,
          last: item,
        })
        return
      }
      if (!item.read) existing.unread += 1
      if (item.timestamp > existing.last.timestamp) existing.last = item
    })

    return Array.from(map.values()).sort((a, b) => {
      if (a.key === "sos") return -1
      if (b.key === "sos") return 1
      return b.last.timestamp.getTime() - a.last.timestamp.getTime()
    })
  }, [visibleNotifications])

  const activeKey = selectedConversation || conversations[0]?.key || null
  const thread = visibleNotifications
    .filter((item) => item.conversationKey === activeKey)
    .slice()
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())

  const openNotification = (notification: SocketNotification) => {
    markAsRead(notification.id)
    const destination = notificationDestination(notification)
    if (!destination) return
    router.push(destination.href)
    if (destination.href.startsWith("/guard-live-map")) {
      openCenter(notification.conversationKey)
    } else if (variant === "floating") {
      closeCenter()
    }
  }

  const panel = (
    <div
      ref={variant === "floating" ? panelRef : undefined}
      className={cn(
        "flex min-h-0 overflow-hidden border bg-background shadow-2xl",
        variant === "page"
          ? "h-[calc(100vh-8rem)] rounded-2xl"
          : "h-[min(70vh,520px)] w-[min(92vw,640px)] rounded-2xl"
      )}
    >
      <aside className="flex min-h-0 w-[220px] shrink-0 flex-col overflow-hidden border-r bg-muted/30">
        <div
          className={cn(
            "flex items-center justify-between border-b px-3 py-3",
            variant === "floating" && "cursor-grab touch-none active:cursor-grabbing"
          )}
          onPointerDown={startDrag}
          onMouseDown={startDrag}
        >
          <div className="flex items-center gap-1.5">
            {variant === "floating" && (
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            )}
            <div>
              <p className="text-sm font-semibold">Inbox</p>
              <p className="text-[11px] text-muted-foreground">
                {unreadCount} unread
                {variant === "floating" ? " · drag to move" : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleSound}>
              {isSoundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setShowSettings((value) => !value)}
            >
              <Settings2 className="h-4 w-4" />
            </Button>
            {variant === "floating" && (
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={closeCenter}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {showSettings ? (
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="space-y-3 p-3">
              <div className="rounded-xl border bg-background p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">All sounds</p>
                    <p className="text-[11px] text-muted-foreground">Master sound switch</p>
                  </div>
                  <Switch checked={isSoundEnabled} onCheckedChange={toggleSound} />
                </div>
              </div>

              {KIND_ORDER.map((kind) => (
                <div key={kind} className="rounded-xl border bg-background p-3">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{NOTIFICATION_KIND_META[kind].label}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {NOTIFICATION_KIND_META[kind].description}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-[11px]"
                      onClick={() => previewKindSound(kind)}
                    >
                      Preview
                    </Button>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-xs">Show these alerts</span>
                    <Switch
                      checked={prefs.visible[kind]}
                      onCheckedChange={(checked) => setKindVisible(kind, checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-xs">Play this sound</span>
                    <Switch
                      checked={prefs.sounds[kind]}
                      onCheckedChange={(checked) => setKindSound(kind, checked)}
                    />
                  </div>
                </div>
              ))}

              <div className="rounded-xl border bg-background p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">Repeat status</p>
                    <p className="text-[11px] text-muted-foreground">
                      Show another online/offline message even if the guard status did not change.
                    </p>
                  </div>
                  <Switch
                    checked={prefs.repeatStatus}
                    onCheckedChange={setRepeatStatus}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-1 p-2">
              {conversations.length === 0 ? (
                <div className="px-3 py-10 text-center text-xs text-muted-foreground">
                  No saved alerts yet. Guard activity, incidents, duty-area, SOS, and status messages will collect here.
                </div>
              ) : (
                conversations.map((conversation) => (
                  <button
                    key={conversation.key}
                    type="button"
                    onClick={() => {
                      setSelectedConversation(conversation.key)
                      markConversationRead(conversation.key)
                    }}
                    className={cn(
                      "w-full rounded-xl px-3 py-2 text-left transition",
                      activeKey === conversation.key ? "bg-background shadow-sm" : "hover:bg-background/70",
                      conversation.key === "sos" && "border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{conversation.title}</p>
                      {conversation.unread > 0 && (
                        <Badge className="h-5 min-w-5 justify-center px-1 text-[10px]">
                          {conversation.unread}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {conversation.last.message}
                    </p>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        )}
      </aside>

      <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold">
              {conversations.find((item) => item.key === activeKey)?.title || "Notifications"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {apiAvailable ? "Saved office history" : "Saved on this device until the live API is updated"}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              <CheckCheck className="mr-1 h-4 w-4" />
              Read all
            </Button>
          )}
        </div>

        <ScrollArea className="min-h-0 flex-1 bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.04),_transparent_45%)]">
          <div className="space-y-2 p-4">
            {thread.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center text-center text-sm text-muted-foreground">
                <BellOff className="mb-2 h-8 w-8 opacity-40" />
                Choose a conversation to read the saved messages.
              </div>
            ) : (
              thread.map((notification) => (
                <MessageCard
                  key={notification.id}
                  notification={notification}
                  onOpen={() => openNotification(notification)}
                />
              ))
            )}
          </div>
        </ScrollArea>
      </section>
    </div>
  )

  if (variant === "page") {
    return panel
  }

  const hideFloatingInbox = pathname?.startsWith("/notifications")
  const incomingDestination = incomingAlert ? notificationDestination(incomingAlert) : null

  return (
    <>
      {incomingAlert && prefs.visible[incomingAlert.kind] && !hideFloatingInbox && (
        <div className="pointer-events-none fixed right-4 top-16 z-[70] w-[min(92vw,360px)]">
          <div
            className={cn(
              "pointer-events-auto rounded-2xl border p-3 shadow-xl",
              incomingAlert.kind === "sos"
                ? "border-red-500 bg-red-600 text-white"
                : incomingAlert.kind === "geofence"
                  ? "border-amber-300 bg-amber-50 text-amber-950"
                  : "border-border bg-background"
            )}
          >
            <div className="flex items-start gap-2">
              <KindIcon kind={incomingAlert.kind} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{incomingAlert.title}</p>
                <p className="mt-1 text-xs opacity-90">{incomingAlert.message}</p>
                <div className="mt-2 flex gap-2">
                  <Button
                    size="sm"
                    variant={incomingAlert.kind === "sos" ? "secondary" : "outline"}
                    className="h-7"
                    onClick={() => {
                      openCenter(incomingAlert.conversationKey)
                      markAsRead(incomingAlert.id)
                      dismissIncoming()
                    }}
                  >
                    Open
                  </Button>
                  {incomingDestination ? (
                    <Button
                      size="sm"
                      variant={incomingAlert.kind === "sos" ? "secondary" : "outline"}
                      className="h-7"
                      onClick={() => {
                        router.push(incomingDestination.href)
                        markAsRead(incomingAlert.id)
                        dismissIncoming()
                      }}
                    >
                      {incomingDestination.label}
                    </Button>
                  ) : null}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className={cn("h-7 w-7", incomingAlert.kind === "sos" && "text-white hover:bg-red-500 hover:text-white")}
                onClick={dismissIncoming}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {!hideFloatingInbox && isCenterOpen && (
        <div
          className="fixed z-[80]"
          style={{ left: panelPos.x, top: panelPos.y }}
        >
          {panel}
        </div>
      )}
      {!hideFloatingInbox && (
      <Button
        type="button"
        onClick={() => (isCenterOpen ? closeCenter() : openCenter())}
        className={cn(
          "fixed bottom-5 right-5 z-[79] h-12 rounded-full px-4 shadow-lg",
          unreadCount > 0 && "bg-red-600 hover:bg-red-700",
          pathname?.startsWith("/guard-live-map") && "bottom-20"
        )}
      >
        <Bell className="mr-2 h-4 w-4" />
        Alerts
        {unreadCount > 0 && (
          <Badge className="ml-2 bg-white text-red-700 hover:bg-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        )}
      </Button>
      )}
    </>
  )
}
