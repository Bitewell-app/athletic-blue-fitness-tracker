"use client";

import { Plus, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActivityLogger } from "@/components/activity-logger";

export function ActivityLogButton() {
  return (
    <ActivityLogger
      trigger={
        <Button
          size="lg"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium gap-2 shadow-lg"
        >
          <Activity className="h-5 w-5" />
          Log Activity
          <Plus className="h-4 w-4" />
        </Button>
      }
    />
  );
}