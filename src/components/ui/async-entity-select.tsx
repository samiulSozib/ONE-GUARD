"use client";

import { useMemo } from "react";
import {
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  MapPin,
  Package,
  Shield,
  Users,
  type LucideIcon,
} from "lucide-react";
import { SearchableDropdownWithIcon } from "@/components/ui/searchable-dropdown-with-icon";
import { usePaginatedLookup } from "@/hooks/use-paginated-lookup";
import { readString, type LookupRecord } from "@/lib/paginated-lookup";
import { cn } from "@/lib/utils";

export type AsyncEntityKind =
  | "client"
  | "site"
  | "site_location"
  | "guard"
  | "duty"
  | "duty_schedule"
  | "duty_time_type"
  | "client_contract_service";

interface EntityConfig {
  route: string;
  name: string;
  icon: LucideIcon;
  selectedRoute: (id: string) => string;
  label: (item: LookupRecord) => string;
}

function nestedName(item: LookupRecord, key: string, fields: string[]): string {
  const nested = item[key];
  if (!nested || typeof nested !== "object" || Array.isArray(nested)) return "";
  return readString(nested as LookupRecord, fields);
}

const ENTITY_CONFIG: Record<AsyncEntityKind, EntityConfig> = {
  client: {
    route: "/admin/clients",
    name: "client",
    icon: Users,
    selectedRoute: (id) => `/admin/clients/${id}/show`,
    label: (item) => {
      const company = readString(item, ["company_name"]);
      const person = readString(item, ["full_name", "name", "client_name"]);
      const code = readString(item, ["client_code"]);
      const name = company && person && company !== person
        ? `${company} — ${person}`
        : company || person;
      if (name && code) return `${name} (${code})`;
      return name || `Client #${item.id}`;
    },
  },
  site: {
    route: "/admin/sites",
    name: "site",
    icon: Building2,
    selectedRoute: (id) => `/admin/sites/${id}`,
    label: (item) =>
      readString(item, ["site_name", "title", "name"]) || `Site #${item.id}`,
  },
  site_location: {
    route: "/admin/site-locations",
    name: "site location",
    icon: MapPin,
    selectedRoute: (id) => `/admin/site-locations/${id}`,
    label: (item) =>
      readString(item, ["title", "location_name", "name", "address"]) ||
      `Location #${item.id}`,
  },
  guard: {
    route: "/admin/guards",
    name: "guard",
    icon: Shield,
    selectedRoute: (id) => `/admin/guards/${id}/show`,
    label: (item) => {
      const name = readString(item, ["full_name", "name", "guard_name"]) || `Guard #${item.id}`;
      const code = readString(item, ["guard_code"]);
      return code ? `${name} (${code})` : name;
    },
  },
  duty: {
    route: "/admin/duties",
    name: "duty",
    icon: Briefcase,
    selectedRoute: (id) => `/admin/duties/${id}/show`,
    label: (item) => {
      const title = readString(item, ["title", "name", "duty_name"]) || `Duty #${item.id}`;
      const site = nestedName(item, "site", ["site_name", "title", "name"]);
      const date = readString(item, ["duty_date"]);
      return `${title}${site ? ` - ${site}` : ""}${date ? ` (${date})` : ""}`;
    },
  },
  duty_schedule: {
    route: "/admin/duty-schedules",
    name: "shift schedule",
    icon: CalendarDays,
    selectedRoute: (id) => `/admin/duty-schedules/${id}`,
    label: (item) => {
      const title = readString(item, ["title", "name", "schedule_name"]) || `Schedule #${item.id}`;
      const freq = readString(item, ["recurrence_frequency"]);
      return freq ? `${title} - ${freq}` : title;
    },
  },
  duty_time_type: {
    route: "/admin/duty-time-types",
    name: "duty time type",
    icon: Clock,
    selectedRoute: (id) => `/admin/duty-time-types/${id}/show`,
    label: (item) => {
      const title = readString(item, ["title", "name"]) || `Type #${item.id}`;
      const start = readString(item, ["start_time"]);
      const end = readString(item, ["end_time"]);
      return start && end ? `${title} (${start} - ${end})` : title;
    },
  },
  client_contract_service: {
    route: "/admin/client-contract-services",
    name: "contract service",
    icon: Package,
    selectedRoute: (id) => `/admin/client-contract-services/${id}`,
    label: (item) => {
      const service = nestedName(item, "company_service", ["name", "title"]);
      const billing = nestedName(item, "billing_method", ["name", "title"]);
      const pricing = readString(item, ["pricing_type"]);
      const label = [service, pricing, billing ? `(${billing})` : ""]
        .filter(Boolean)
        .join(" ");
      return label || `Service #${item.id}`;
    },
  },
};

export interface AsyncEntitySelectProps {
  entity: AsyncEntityKind;
  value?: string | number | null;
  onChange: (value: string, item?: LookupRecord | null) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  extraParams?: Record<string, string | number | boolean | undefined>;
  allLabel?: string;
  selectedLabel?: string;
  enabled?: boolean;
  icon?: LucideIcon;
}

function normalizeValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "" || value === 0 || value === "0" || value === "all") {
    return "";
  }
  return String(value);
}

export function AsyncEntitySelect({
  entity,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  disabled = false,
  className,
  triggerClassName,
  extraParams,
  allLabel,
  selectedLabel,
  enabled = true,
  icon,
}: AsyncEntitySelectProps) {
  const config = ENTITY_CONFIG[entity];
  const selectedValue = normalizeValue(value);
  const lookup = usePaginatedLookup({
    route: config.route,
    enabled: enabled && !disabled,
    extraParams,
    selectedId: selectedValue,
    selectedRoute: config.selectedRoute,
  });

  const options = useMemo(() => {
    const mapped = lookup.items
      .map((item) => {
        const id = Number(item.id ?? item.client_id ?? item.site_id ?? item.guard_id);
        if (!Number.isFinite(id) || id <= 0) return null;
        return {
          value: String(id),
          label: config.label(item),
          item,
        };
      })
      .filter((option): option is { value: string; label: string; item: LookupRecord } => option !== null);

    const selected =
      lookup.selectedItem && selectedValue
        ? {
            value: selectedValue,
            label: selectedLabel || config.label(lookup.selectedItem),
            item: lookup.selectedItem,
          }
        : null;

    const withSelected =
      selected && !mapped.some((option) => option.value === selected.value)
        ? [selected, ...mapped]
        : mapped;

    if (!allLabel) return withSelected;
    return [{ value: "__all__", label: allLabel, item: {} as LookupRecord }, ...withSelected];
  }, [allLabel, config, lookup.items, lookup.selectedItem, selectedLabel, selectedValue]);

  const displayValue = selectedValue
    ? options.find((option) => option.value === selectedValue)?.label ||
      selectedLabel ||
      placeholder ||
      `Select ${config.name}`
    : allLabel || placeholder || `Select ${config.name}`;

  return (
    <SearchableDropdownWithIcon
      value={selectedValue || (allLabel ? "__all__" : "")}
      onValueChange={(next) => {
        const nextValue = String(next) === "__all__" ? "" : String(next);
        const match = lookup.items.find((item) => String(item.id) === nextValue)
          ?? (lookup.selectedItem && String(lookup.selectedItem.id) === nextValue
            ? lookup.selectedItem
            : null);
        onChange(nextValue, match);
      }}
      options={options}
      onSearch={lookup.setSearch}
      placeholder={allLabel || placeholder || `All ${config.name}s`}
      searchPlaceholder={searchPlaceholder || `Search ${config.name}s...`}
      emptyMessage={
        lookup.error
          ? `Unable to load ${config.name}s`
          : emptyMessage || `No ${config.name}s found`
      }
      disabled={disabled}
      isLoading={lookup.isLoading}
      isLoadingMore={lookup.isLoadingMore}
      hasMore={lookup.hasMore}
      onLoadMore={lookup.loadMore}
      remoteSearch
      totalCount={allLabel ? lookup.total + 1 : lookup.total}
      selectedLabel={displayValue}
      displayValue={() => displayValue}
      icon={icon || config.icon}
      iconPosition="left"
      className={className}
      triggerClassName={cn(triggerClassName)}
    />
  );
}

export default AsyncEntitySelect;
