// src/components/contexts/SocketContext.tsx

"use client"

import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react"

import echo, {
  LocationUpdateEvent,
  StatusChangeEvent,
} from "@/lib/echo"
import { AdminInboxItem } from "@/service/adminNotification.service"

import { useAppDispatch } from "@/hooks/useAppDispatch"
import { useAppSelector } from "@/hooks/useAppSelector"

import {
  updateGuardLocation,
  updateGuardStatus,
} from "@/store/slices/liveTrackingSlice"

import { useSocketNotifications } from "./SocketNotificationContext"

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface SocketContextType {
  isConnected: boolean
  lastEvent: LocationUpdateEvent | StatusChangeEvent | null
  onlineCount: number
}

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

const SocketContext = createContext<SocketContextType | undefined>(
  undefined
)

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const mapStatus = (
  status: string
): "online" | "offline" | "pending" => {
  switch (status) {
    case "online":
      return "online"

    case "offline":
      return "offline"

    case "away":
    case "busy":
    case "pending":
    default:
      return "pending"
  }
}

function readStoredMap<T>(key: string): Record<number, T> {
  if (typeof window === "undefined") return {}
  try {
    const saved = localStorage.getItem(key)
    return saved ? (JSON.parse(saved) as Record<number, T>) : {}
  } catch {
    return {}
  }
}

function writeStoredMap(key: string, value: Record<number, unknown>) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage failures; in-memory tracking still works for this session.
  }
}

const formatDistance = (
  distance: number | null | undefined
): string => {
  if (
    distance === null ||
    distance === undefined ||
    Number.isNaN(Number(distance))
  ) {
    return "Unknown distance"
  }

  const numericDistance = Number(distance)

  if (numericDistance >= 1000) {
    return `${(numericDistance / 1000).toFixed(2)} km`
  }

  return `${Math.round(numericDistance)} m`
}

/* -------------------------------------------------------------------------- */
/* Provider                                                                   */
/* -------------------------------------------------------------------------- */

export function SocketProvider({
  children,
}: {
  children: ReactNode
}) {
  const [isConnected, setIsConnected] =
    useState(false)

  const [lastEvent, setLastEvent] =
    useState<
      LocationUpdateEvent | StatusChangeEvent | null
    >(null)

  const dispatch = useAppDispatch()

  const {
    addNotification,
    ingestApiNotification,
    prefs,
    apiAvailable,
  } = useSocketNotifications()

  const lastStatusRef = React.useRef<Record<number, string>>(
    readStoredMap<string>("admin_notification_last_status")
  )
  const lastStatusAtRef = React.useRef<Record<number, number>>(
    readStoredMap<number>("admin_notification_last_status_at")
  )
  const outsideRef = React.useRef<Record<number, boolean>>(
    readStoredMap<boolean>("admin_notification_outside")
  )
  const lastLeaveAlertAtRef = React.useRef<Record<number, number>>(
    readStoredMap<number>("admin_notification_leave_alert_at")
  )
  const addNotificationRef = React.useRef(addNotification)
  const ingestApiNotificationRef = React.useRef(ingestApiNotification)
  const prefsRef = React.useRef(prefs)
  const apiAvailableRef = React.useRef(apiAvailable)

  addNotificationRef.current = addNotification
  ingestApiNotificationRef.current = ingestApiNotification
  prefsRef.current = prefs
  apiAvailableRef.current = apiAvailable

  /* ------------------------------------------------------------------------ */
  /* WebSocket / Laravel Echo                                                 */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    if (!echo) {
      console.warn("Echo not initialized")
      return
    }

    const channel = echo.channel("live-tracking")

    /* ---------------------------------------------------------------------- */
    /* Guard Location Updated                                                 */
    /* ---------------------------------------------------------------------- */

    channel.listen(
      ".guard.location.updated",
      (event: LocationUpdateEvent) => {
        console.log(
          "📍 Guard location updated:",
          event
        )

        setLastEvent(event)

        const speed =
          event.speed === null ||
            event.speed === undefined
            ? null
            : Number(event.speed)

        const isMoving =
          speed !== null && speed > 0

        const distance =
          event.distance_from_duty_meters ===
            null ||
            event.distance_from_duty_meters ===
            undefined
            ? null
            : Number(
              event.distance_from_duty_meters
            )

        dispatch(
          updateGuardLocation({
            guard_id: event.guard_id,

            latitude: Number(event.latitude),
            longitude: Number(event.longitude),

            accuracy:
              event.accuracy === null ||
                event.accuracy === undefined
                ? null
                : Number(event.accuracy),

            speed,
            is_moving: isMoving,

            /**
             * IMPORTANT:
             *
             * Laravel is authoritative for geofence
             * validation.
             *
             * React must NOT calculate its own radius
             * threshold.
             */
            duty_location_match:
              event.duty_location_match,

            distance_from_duty_meters:
              distance,

            battery_level:
              event.battery_level === null ||
                event.battery_level === undefined
                ? null
                : Number(event.battery_level),

            updated_at: event.updated_at,
          })
        )

        /*
         * GPS pings stay on the live map only.
         * Duty-area alerts fire once when a guard first leaves.
         */
        if (event.duty_location_match === true) {
          outsideRef.current[event.guard_id] = false
          writeStoredMap("admin_notification_outside", outsideRef.current)
        }

        if (
          event.duty_location_match === false &&
          !outsideRef.current[event.guard_id]
        ) {
          outsideRef.current[event.guard_id] = true
          writeStoredMap("admin_notification_outside", outsideRef.current)

          const lastLeaveAt = lastLeaveAlertAtRef.current[event.guard_id] || 0
          const cooledDown = Date.now() - lastLeaveAt > 5 * 60 * 1000

          if (!apiAvailableRef.current && cooledDown) {
            lastLeaveAlertAtRef.current[event.guard_id] = Date.now()
            writeStoredMap("admin_notification_leave_alert_at", lastLeaveAlertAtRef.current)
            addNotificationRef.current({
              type: "admin_guard_left_duty_area",
              kind: "geofence",
              title: `${event.full_name} left the duty area`,
              message:
                distance !== null
                  ? `${event.full_name} is ${formatDistance(distance)} from the assigned post.`
                  : `${event.full_name} is outside the assigned duty location.`,
              data: {
                ...(event as unknown as Record<string, unknown>),
                category: "geofence",
                conversation_key: `guard:${event.guard_id}`,
                conversation_title: event.full_name,
              },
            })
          }
        }
      }
    )

    /* ---------------------------------------------------------------------- */
    /* Guard Online Status Changed                                            */
    /* ---------------------------------------------------------------------- */

    channel.listen(
      ".admin.notification.created",
      (event: AdminInboxItem & { user_id?: number }) => {
        ingestApiNotificationRef.current(event)
      }
    )

    channel.listen(
      ".guard.status.changed",
      (event: StatusChangeEvent) => {
        console.log(
          "🟢 Guard status changed:",
          event
        )

        setLastEvent(event)

        const mappedStatus =
          mapStatus(event.status)

        dispatch(
          updateGuardStatus({
            guard_id: event.guard_id,
            status: mappedStatus,
            last_ping_at:
              event.last_ping_at ?? null,
          })
        )

        const previousStatus = lastStatusRef.current[event.guard_id]
        const lastAt = lastStatusAtRef.current[event.guard_id] || 0
        const firstObservation = previousStatus === undefined
        const statusChanged = !firstObservation && previousStatus !== mappedStatus
        const repeatAllowed =
          !firstObservation &&
          prefsRef.current.repeatStatus &&
          previousStatus === mappedStatus &&
          Date.now() - lastAt > 60000

        lastStatusRef.current[event.guard_id] = mappedStatus
        writeStoredMap("admin_notification_last_status", lastStatusRef.current)

        if (firstObservation) {
          lastStatusAtRef.current[event.guard_id] = Date.now()
          writeStoredMap("admin_notification_last_status_at", lastStatusAtRef.current)
        }

        if (statusChanged || repeatAllowed) {
          lastStatusAtRef.current[event.guard_id] = Date.now()
          writeStoredMap("admin_notification_last_status_at", lastStatusAtRef.current)

          addNotificationRef.current({
            type: "status",
            kind: "status",
            title: `${event.full_name} is ${mappedStatus}`,
            message: `${event.full_name} is now ${mappedStatus}.`,
            data: {
              ...(event as unknown as Record<string, unknown>),
              category: "status",
              conversation_key: `guard:${event.guard_id}`,
              conversation_title: event.full_name,
            },
          })
        }
      }
    )

    /* ---------------------------------------------------------------------- */
    /* Connection Events                                                      */
    /* ---------------------------------------------------------------------- */

    const connection =
      echo.connector?.pusher?.connection

    const handleConnected = () => {
      console.log(
        "✅ WebSocket connected"
      )

      setIsConnected(true)

      addNotificationRef.current({
        type: "connection",
        kind: "connection",
        title: "Live tracking connected",
        message: "The office is receiving live guard updates.",
        data: {
          connection: "established",
          category: "connection",
          conversation_key: "operations",
          conversation_title: "Operations",
        },
      })
    }

    const handleDisconnected = () => {
      console.log(
        "❌ WebSocket disconnected"
      )

      setIsConnected(false)

      addNotificationRef.current({
        type: "connection",
        kind: "connection",
        title: "Live tracking disconnected",
        message: "Realtime guard updates paused. The map will retry automatically.",
        data: {
          connection: "lost",
          category: "connection",
          conversation_key: "operations",
          conversation_title: "Operations",
        },
      })
    }

    const handleError = (
      error: Error
    ) => {
      console.error(
        "WebSocket error:",
        error
      )

      setIsConnected(false)

      addNotificationRef.current({
        type: "connection",
        kind: "connection",
        title: "Live tracking error",
        message: "Realtime connection error. Retrying...",
        data: {
          error: error?.message ?? "Unknown WebSocket error",
          category: "connection",
          conversation_key: "operations",
          conversation_title: "Operations",
        },
      })
    }

    if (connection) {
      connection.bind(
        "connected",
        handleConnected
      )

      connection.bind(
        "disconnected",
        handleDisconnected
      )

      connection.bind(
        "error",
        handleError
      )

      /**
       * Echo may already be connected before this
       * React provider mounts.
       */
      if (
        connection.state === "connected"
      ) {
        setIsConnected(true)
      }
    }

    /* ---------------------------------------------------------------------- */
    /* Cleanup                                                                */
    /* ---------------------------------------------------------------------- */

    return () => {
      channel.stopListening(
        ".guard.location.updated"
      )

      channel.stopListening(
        ".guard.status.changed"
      )

      channel.stopListening(
        ".admin.notification.created"
      )

      if (connection) {
        connection.unbind(
          "connected",
          handleConnected
        )

        connection.unbind(
          "disconnected",
          handleDisconnected
        )

        connection.unbind(
          "error",
          handleError
        )
      }

      echo?.leaveChannel(
        "live-tracking"
      )
    }
  }, [dispatch])

  /* ------------------------------------------------------------------------ */
  /* Derived Values                                                           */
  /* ------------------------------------------------------------------------ */

  const { guards } = useAppSelector(
    (state) => state.liveTracking
  )

  const onlineCount =
    guards.filter(
      (guard) =>
        guard.online_status === "online"
    ).length

  /* ------------------------------------------------------------------------ */
  /* Provider                                                                 */
  /* ------------------------------------------------------------------------ */

  return (
    <SocketContext.Provider
      value={{
        isConnected,
        lastEvent,
        onlineCount,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

/* -------------------------------------------------------------------------- */
/* Hook                                                                       */
/* -------------------------------------------------------------------------- */

export function useSocket() {
  const context =
    useContext(SocketContext)

  if (context === undefined) {
    throw new Error(
      "useSocket must be used within a SocketProvider"
    )
  }

  return context
}