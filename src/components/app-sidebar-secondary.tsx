"use client"

import {
  AlertTriangle,
  AudioWaveform,
  BadgeCheck,
  BarChart3,
  Calendar,
  CalendarCheck,
  ClipboardList,
  Clock,
  FolderKanban,
  Footprints,
  GalleryVerticalEnd,
  LayoutDashboard,
  LocateIcon,
  MapPin,
  MessageSquareWarning,
  Phone,
  Send,
  Settings,
  Settings2,
  Shield,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  FileSpreadsheet,
  Bell,
} from "lucide-react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

import { cn } from "@/lib/utils"
import { TeamSwitcher } from "./team-switcher"

const data = {
  user: {
    name: "OGS",
  },

  teams: [
    {
      name: "OGS Security",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
  ],
}

const navGroups = [
  {
    label: "Main",
    items: [
      {
        title: "Dashboard",
        url: "/",
        icon: LayoutDashboard,
      },
      {
        title: "Settings",
        url: "/settings",
        icon: Settings2,
      },
      {
        title: "Attendance Policy",
        url: "/attendance-policy",
        icon: Settings2,
      },
    ],
  },

  {
    label: "Workforce",
    items: [
      {
        title: "Security Officers",
        url: "/guards",
        icon: Shield,
      },
      {
        title: "Client Accounts",
        url: "/clients",
        icon: Users,
      },
      {
        title: "Client Contracts",
        url: "/client-contracts",
        icon: MessageSquareWarning,
      },
      {
        title: "Client Contract Services",
        url: "/client-contract-services",
        icon: MessageSquareWarning,
      },
      {
        title: "Contract Services Components",
        url: "/client-contract-service-components",
        icon: MessageSquareWarning,
      },
      {
        title: "Time Off",
        url: "/leave",
        icon: CalendarCheck,
      },
      {
        title: "Officers Classification",
        url: "/guard-type",
        icon: BadgeCheck,
      },
      {
        title: "Officers Assignment",
        url: "/guard-assignment",
        icon: UserPlus,
      },
      {
        title: "Assignment Plans",
        url: "/assignment-plans",
        icon: Calendar,
      },
      {
        title: "Contacts",
        url: "/contacts",
        icon: Phone,
      },
      {
        title: "Location Tracking",
        url: "/location-tracking",
        icon: LocateIcon,
      },
    ],
  },

  {
    label: "Operations",
    items: [
      {
        title: "Guard Live Map",
        url: "/guard-live-map",
        icon: MapPin,
      },
      {
        title: "Notifications",
        url: "/notifications",
        icon: Bell,
      },
      {
        title: "Shift List",
        url: "/duty",
        icon: ClipboardList,
      },
      {
        title: "Shift Schedules",
        url: "/duty-schedules",
        icon: AudioWaveform,
      },
      {
        title: "Shift Change Requests",
        url: "/shift-change-requests",
        icon: ClipboardList,
      },
      {
        title: "Scheduling Settings",
        url: "/scheduling-settings",
        icon: Settings,
      },
      {
        title: "Shift Type",
        url: "/duty-time-type",
        icon: Clock,
      },
      {
        title: "Time & Attendance",
        url: "/duty-attendance",
        icon: UserCheck,
      },
      {
        title: "Timesheet",
        url: "/timesheet",
        icon: FileSpreadsheet,
      },
      {
        title: "Patrol Visits",
        url: "/patrol-visits",
        icon: Footprints,
      },
      {
        title: "Mobile Patrol Operations",
        url: "/mobile-patrol-operations",
        icon: MapPin,
      },
      {
        title: "Shift Status Reports",
        url: "/duty-status-report",
        icon: BarChart3,
      },
      {
        title: "Shift Logs",
        url: "/shift-logs",
        icon: BarChart3,
      },
      {
        title: "Telegram Management",
        url: "/telegram",
        icon: Send,
      },
    ],
  },

  {
    label: "Finance",
    items: [
      {
        title: "Expense Categories",
        url: "/expense-category",
        icon: FolderKanban,
      },
      {
        title: "Expenses",
        url: "/expense",
        icon: Wallet,
      },
      {
        title: "Expense Approvals",
        url: "/expense-review",
        icon: Wallet,
      },
    ],
  },

  {
    label: "Issues",
    items: [
      {
        title: "Client Concerns",
        url: "/complaint",
        icon: MessageSquareWarning,
      },
      {
        title: "Incidents",
        url: "/incident",
        icon: AlertTriangle,
      },
      {
        title: "Shift Instruction",
        url: "/shift-instruction",
        icon: AlertTriangle,
      },
    ],
  },

  {
    label: "Jobs",
    items: [
      {
        title: "Job Categories",
        url: "/job-categories",
        icon: MessageSquareWarning,
      },
      {
        title: "Jobs",
        url: "/jobs",
        icon: AlertTriangle,
      },
      {
        title: "Job Applications",
        url: "/job-applications",
        icon: AlertTriangle,
      },
    ],
  },

  {
    label: "Email Templates",
    items: [
      {
        title: "Email Templates",
        url: "/email-template-settings",
        icon: MessageSquareWarning,
      },
      {
        title: "Email Logs",
        url: "/email-logs",
        icon: MessageSquareWarning,
      },
    ],
  },

  {
    label: "Company Service",
    items: [
      {
        title: "Service Category",
        url: "/company-service-categories",
        icon: MessageSquareWarning,
      },
      {
        title: "Service Unit Types",
        url: "/company-service-unit-types",
        icon: MessageSquareWarning,
      },
      {
        title: "Billing Methods",
        url: "/company-service-billing-method",
        icon: MessageSquareWarning,
      },
      {
        title: "Company Service",
        url: "/company-service",
        icon: MessageSquareWarning,
      },
      {
        title: "Service Component",
        url: "/company-service-component",
        icon: MessageSquareWarning,
      },
    ],
  },
]

export function AppSidebarSecondary({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-zinc-200/80"
      style={
        {
          "--sidebar-background": "#ffffff",
          "--sidebar-foreground": "#3f3f46",
          "--sidebar-border": "#e4e4e7",
          "--sidebar-accent": "#f4f4f5",
          "--sidebar-accent-foreground": "#18181b",
          "--sidebar-primary": "#18181b",
          "--sidebar-primary-foreground": "#ffffff",
          "--sidebar-ring": "#18181b",
        } as React.CSSProperties
      }
      {...props}
    >
      <SidebarHeader className="border-b border-zinc-100 px-3 py-3">
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>

      <SidebarContent className="px-2 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {navGroups.map((group, gi) => (
          <SidebarGroup
            key={group.label}
            className={cn(
              "px-0",
              gi > 0 && "mt-4"
            )}
          >
            <div className="mb-1 flex items-center gap-2 px-2 group-data-[collapsible=icon]:hidden">
              <span className="h-px flex-1 bg-zinc-100" />

              <SidebarGroupLabel className="px-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                {group.label}
              </SidebarGroupLabel>

              <span className="h-px flex-1 bg-zinc-100" />
            </div>

            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.url

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.title}
                        className={cn(
                          "group/btn relative h-8 rounded-md px-2.5 text-[13px] font-medium transition-all duration-100",

                          !isActive &&
                          "text-black hover:bg-zinc-50 hover:text-zinc-800",

                          isActive &&
                          "bg-zinc-900 text-white hover:bg-zinc-800 hover:text-white"
                        )}
                      >
                        <Link
                          href={item.url}
                          className="flex items-center gap-2.5"
                        >
                          <item.icon
                            className={cn(
                              "h-[14px] w-[14px] shrink-0",

                              isActive
                                ? "text-white"
                                : "text-zinc-400 group-hover/btn:text-zinc-600"
                            )}
                            strokeWidth={
                              isActive ? 2.2 : 1.8
                            }
                          />

                          <span className="truncate group-data-[collapsible=icon]:hidden">
                            {item.title}
                          </span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-zinc-100 p-2" />

      <SidebarRail />
    </Sidebar>
  )
}