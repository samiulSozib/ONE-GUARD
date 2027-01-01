"use client";

import { TestimonialDataTable } from "@/components/testimonial/testimonial-data-table";





export default function page() {
  return (
    <div className="flex flex-1 flex-col h-full">
      <div className="@container/main flex flex-1 flex-col gap-2 h-full">
        
        <div className="py-2 px-4 md:px-6">
            <TestimonialDataTable/>
        </div>
      </div>


    </div>
  );
}
