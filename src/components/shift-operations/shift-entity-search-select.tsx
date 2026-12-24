"use client";

import { AsyncEntitySelect, type AsyncEntityKind } from "@/components/ui/async-entity-select";

type EntityField =
  | "client_id"
  | "site_id"
  | "site_location_id"
  | "guard_id"
  | "duty_schedule_id"
  | "duty_id";

interface Props {
  field: EntityField;
  value: string;
  onChange: (value: string) => void;
  clientId?: string;
  siteId?: string;
}

const FIELD_ENTITY: Record<EntityField, AsyncEntityKind> = {
  client_id: "client",
  site_id: "site",
  site_location_id: "site_location",
  guard_id: "guard",
  duty_schedule_id: "duty_schedule",
  duty_id: "duty",
};

const FIELD_ALL_LABEL: Record<EntityField, string> = {
  client_id: "All clients",
  site_id: "All sites",
  site_location_id: "All site locations",
  guard_id: "All officers",
  duty_schedule_id: "All shift schedules",
  duty_id: "All duties",
};

export default function ShiftEntitySearchSelect({
  field,
  value,
  onChange,
  clientId = "",
  siteId = "",
}: Props) {
  const extraParams: Record<string, string | number | boolean | undefined> = {};
  if (field === "site_id" && clientId) extraParams.client_id = clientId;
  if (field === "site_location_id" && siteId) extraParams.site_id = siteId;
  if ((field === "duty_id" || field === "duty_schedule_id") && siteId) {
    extraParams.site_id = siteId;
  }

  const disabled = field === "site_location_id" && !siteId;

  return (
    <div className="min-w-0 space-y-1">
      <AsyncEntitySelect
        entity={FIELD_ENTITY[field]}
        value={value}
        onChange={onChange}
        extraParams={extraParams}
        allLabel={disabled ? "Select site first" : FIELD_ALL_LABEL[field]}
        placeholder={disabled ? "Select site first" : FIELD_ALL_LABEL[field]}
        disabled={disabled}
        enabled={!disabled}
        triggerClassName="h-9"
      />
    </div>
  );
}
