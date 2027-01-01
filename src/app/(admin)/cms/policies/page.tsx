"use client";

import { PolicyDataTable } from '@/components/policies/policy-data-table';





export default function page() {
  return (
    <div className="flex flex-1 flex-col h-full">
      <div className="@container/main flex flex-1 flex-col gap-2 h-full">

        <div className="py-2 px-4 md:px-6">
            <PolicyDataTable/>
        </div>
      </div>


    </div>
  );
}
