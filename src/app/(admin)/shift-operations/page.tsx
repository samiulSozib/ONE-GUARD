"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ShiftOperationsManagement from "@/components/shift-operations/shift-operations-management";

function ShiftOperationsRoute() {
  const params = useSearchParams();
  const assignmentId = Number(params.get("assignmentId"));
  return (
    <ShiftOperationsManagement
      linkedAssignmentId={Number.isInteger(assignmentId) && assignmentId > 0 ? assignmentId : null}
      linkedTab={params.get("tab")}
    />
  );
}

export default function ShiftOperationsPage() {
  return (
    <Suspense fallback={null}>
      <ShiftOperationsRoute />
    </Suspense>
  );
}
