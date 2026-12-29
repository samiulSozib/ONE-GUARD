"use client";

import React, { useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { PlusIcon } from "lucide-react";
import { DutyScheduleCreateForm } from "@/components/duty-schedule/duty-schedule-create-form";
import MobilePatrolCreateDialog, { ShiftTypeChoice } from "@/components/mobile-patrol/mobile-patrol-create-dialog";
import Link from "next/link";

const DutyScheduleTopCard = () => {
  const [choiceOpen, setChoiceOpen] = useState(false);
  const [stationaryOpen, setStationaryOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Card className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between p-2 lg:p-4">
      <span className="text-lg font-bold dark:text-white">Shift Schedules</span>
      <div className="flex flex-row gap-2 w-full md:w-auto">
        <Button asChild variant="outline" className="text-xs sm:text-sm">
          <Link href="/mobile-patrol-operations">Mobile Patrol Operations</Link>
        </Button>
        <DutyScheduleCreateForm
          isOpen={stationaryOpen}
          onOpenChange={setStationaryOpen}
          trigger={<span className="hidden" />}
        />
        <Button
          className="flex-1 xs:flex-initial justify-center text-xs sm:text-sm bg-[#5F0015] hover:bg-blue-700 text-white"
          onClick={() => setChoiceOpen(true)}
        >
          <PlusIcon className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
          <span>Add Schedule</span>
        </Button>
        <ShiftTypeChoice
          open={choiceOpen}
          onOpenChange={setChoiceOpen}
          onStationary={() => {
            setChoiceOpen(false);
            setStationaryOpen(true);
          }}
          onMobile={() => {
            setChoiceOpen(false);
            setMobileOpen(true);
          }}
        />
        <MobilePatrolCreateDialog open={mobileOpen} onOpenChange={setMobileOpen} />
      </div>
    </Card>
  );
};

export default DutyScheduleTopCard;
