"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { NotificationCenter } from "@/components/notifications/notification-center"
import {
  adminNotificationService,
  AdminSosItem,
} from "@/service/adminNotification.service"

export default function NotificationsPage() {
  const [sosItems, setSosItems] = useState<AdminSosItem[]>([])
  const [activeCount, setActiveCount] = useState(0)
  const [sosAvailable, setSosAvailable] = useState(false)
  const [resolvingId, setResolvingId] = useState<number | null>(null)

  const loadSos = () => {
    adminNotificationService
      .listSos({ per_page: 20 })
      .then((body) => {
        setSosAvailable(true)
        setSosItems(body.items || [])
        setActiveCount(body.active_count || 0)
      })
      .catch(() => {
        setSosAvailable(false)
        setSosItems([])
        setActiveCount(0)
      })
  }

  useEffect(() => {
    loadSos()
  }, [])

  const resolveSos = async (id: number) => {
    setResolvingId(id)
    try {
      await adminNotificationService.resolveSos(id)
      loadSos()
    } finally {
      setResolvingId(null)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-semibold">Notifications</h1>
        <p className="text-sm text-muted-foreground">
          Saved office alerts, SOS follow-up, and the same controls as the floating inbox.
        </p>
      </div>

      <div className="rounded-2xl border bg-background p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-red-600" />
            <p className="font-medium">SOS alerts</p>
            {activeCount > 0 && <Badge variant="destructive">{activeCount} active</Badge>}
          </div>
          <Button variant="outline" size="sm" onClick={loadSos}>
            Refresh
          </Button>
        </div>

        {!sosAvailable ? (
          <p className="text-sm text-muted-foreground">
            SOS history will appear here after the live API is updated. Incoming SOS cards still save on this device.
          </p>
        ) : sosItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">No SOS alerts yet.</p>
        ) : (
          <div className="space-y-2">
            {sosItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/20 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold">
                    {item.guard_name || `Guard #${item.guard_id}`} · {item.status}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.site_name || "No site attached"}
                    {item.started_at ? ` · ${new Date(item.started_at).toLocaleString()}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/guard-live-map?guardId=${item.guard_id}`}>Live map</Link>
                  </Button>
                  {item.status === "active" && (
                    <Button
                      size="sm"
                      onClick={() => resolveSos(item.id)}
                      disabled={resolvingId === item.id}
                    >
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <NotificationCenter variant="page" />
    </div>
  )
}
