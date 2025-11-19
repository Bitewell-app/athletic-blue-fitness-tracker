import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { FitnessSummaryCards } from "@/components/fitness-summary-cards";
import { FitnessChart } from "@/components/fitness-chart";
import { FitnessDataTable } from "@/components/fitness-data-table";
import { ActivityLogButton } from "@/components/activity-log-button";
import { ActivityLogFab } from "@/components/activity-log-fab";
import { getCurrentWeekStart, getCurrentWeekEnd } from "@/lib/date-utils";
import { getUserActivities, getActivitySummary, getWeeklyActivityData } from "@/lib/db/activities";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    redirect("/login");
  }

  const weekStart = getCurrentWeekStart();
  const weekEnd = getCurrentWeekEnd();

  try {
    // Fetch user's activity data
    const [
      recentActivities,
      weeklySummary,
      weeklyChartData,
      previousWeekSummary
    ] = await Promise.all([
      getUserActivities(session.user.id, { limit: 20 }),
      getActivitySummary(session.user.id, weekStart, weekEnd),
      getWeeklyActivityData(session.user.id, weekStart),
      // Get previous week data for comparison
      getActivitySummary(
        session.user.id,
        new Date(weekStart.getTime() - 7 * 24 * 60 * 60 * 1000),
        new Date(weekEnd.getTime() - 7 * 24 * 60 * 60 * 1000)
      ).catch(() => null) // Don't fail if no previous data
    ]);

    return (
      <>
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            {/* Header with action button */}
            <div className="px-4 lg:px-6 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Fitness Dashboard</h1>
                <p className="text-muted-foreground">
                  Track your fitness progress and stay motivated
                </p>
              </div>
              <ActivityLogButton />
            </div>

            {/* Fitness Summary Cards */}
            <FitnessSummaryCards
              weeklyData={weeklySummary}
              previousWeekData={previousWeekSummary || undefined}
            />

            {/* Weekly Chart */}
            <div className="px-4 lg:px-6">
              <FitnessChart
                data={weeklyChartData}
                weekStart={weekStart}
              />
            </div>

            {/* Recent Activities Table */}
            <div className="px-4 lg:px-6">
              <FitnessDataTable data={recentActivities} />
            </div>

            {/* Empty state if no activities */}
            {recentActivities.length === 0 && (
              <div className="px-4 lg:px-6">
                <div className="text-center py-12">
                  <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
                    <svg className="w-12 h-12 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No activities yet</h3>
                  <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                    Start tracking your fitness journey by logging your first activity.
                    Your progress will appear here once you begin.
                  </p>
                  <ActivityLogButton />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile FAB */}
        <ActivityLogFab />
      </>
    );
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    return (
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="px-4 lg:px-6">
            <div className="text-center py-12">
              <h3 className="text-xl font-semibold mb-2">Unable to load fitness data</h3>
              <p className="text-muted-foreground">
                Please try refreshing the page or contact support if the issue persists.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
}