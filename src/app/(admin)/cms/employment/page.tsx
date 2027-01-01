// app/employment/page.tsx
"use client";

import { EmploymentDataTable } from "@/components/employment/employment-data.table";


export default function EmploymentPage() {
  return (
    <div className="flex flex-1 flex-col h-full">
      <div className="@container/main flex flex-1 flex-col gap-2 h-full">
        <div className="py-2 px-4 md:px-6">
          <EmploymentDataTable />
        </div>
      </div>
    </div>
  );
}