"use client";

import { Plus } from "lucide-react";
import { ActivityLogger } from "@/components/activity-logger";

export function ActivityLogFab() {
  return (
    <ActivityLogger
      trigger={
        <div className="fixed bottom-6 right-6 z-50 md:hidden">
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
            aria-label="Log activity"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>
      }
    />
  );
}