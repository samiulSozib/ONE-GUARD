"use client"

import { Bell, BellOff, BellRing } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useSocketNotifications } from "@/components/contexts/SocketNotificationContext"

export function SocketNotificationBell() {
  const {
    unreadCount,
    isNotificationVisible,
    isCenterOpen,
    openCenter,
    closeCenter,
  } = useSocketNotifications()

  return (
    <Button
      variant="ghost"
      size="sm"
      className="relative h-8 w-8 rounded-full p-0 hover:bg-muted/50 sm:h-9 sm:w-9"
      onClick={() => (isCenterOpen ? closeCenter() : openCenter())}
    >
      {isNotificationVisible ? (
        unreadCount > 0 ? (
          <>
            <BellRing className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
            <Badge className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center border-0 bg-red-500 p-0 text-[8px] ring-2 ring-background sm:h-5 sm:w-5 sm:text-[10px]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          </>
        ) : (
          <Bell className="h-4 w-4 text-muted-foreground sm:h-[18px] sm:w-[18px]" />
        )
      ) : (
        <BellOff className="h-4 w-4 text-muted-foreground sm:h-[18px] sm:w-[18px]" />
      )}
      <span className="sr-only">Notifications</span>
    </Button>
  )
}
