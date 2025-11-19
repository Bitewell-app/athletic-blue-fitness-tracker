"use client";

import { IconTrendingUp, IconTrendingDown, IconActivity, IconFlame } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ActivitySummary } from "@/lib/db/activities";

interface FitnessSummaryCardsProps {
  weeklyData: ActivitySummary;
  previousWeekData?: ActivitySummary;
}

export function FitnessSummaryCards({ weeklyData, previousWeekData }: FitnessSummaryCardsProps) {
  const calculateTrend = (current: number, previous: number | undefined) => {
    if (previous === undefined || previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    return {
      change: Math.abs(change),
      isUp: change > 0,
      text: `${change > 0 ? '+' : ''}${change.toFixed(1)}%`
    };
  };

  const caloriesTrend = calculateTrend(weeklyData.totalCalories, previousWeekData?.totalCalories);
  const activitiesTrend = calculateTrend(weeklyData.totalActivities, previousWeekData?.totalActivities);
  const durationTrend = calculateTrend(weeklyData.totalDuration, previousWeekData?.totalDuration);

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {/* Total Calories Card */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Weekly Calories</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {weeklyData.totalCalories.toLocaleString()}
          </CardTitle>
          <CardAction>
            {caloriesTrend ? (
              <Badge variant="outline">
                {caloriesTrend.isUp ? <IconTrendingUp className="size-4" /> : <IconTrendingDown className="size-4" />}
                {caloriesTrend.text}
              </Badge>
            ) : (
              <Badge variant="outline">New week</Badge>
            )}
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {weeklyData.averageCaloriesPerActivity} avg per activity <IconFlame className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Total calories burned this week
          </div>
        </CardFooter>
      </Card>

      {/* Total Activities Card */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Activities</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {weeklyData.totalActivities}
          </CardTitle>
          <CardAction>
            {activitiesTrend ? (
              <Badge variant="outline">
                {activitiesTrend.isUp ? <IconTrendingUp className="size-4" /> : <IconTrendingDown className="size-4" />}
                {activitiesTrend.text}
              </Badge>
            ) : (
              <Badge variant="outline">New week</Badge>
            )}
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {weeklyData.totalActivities > 0 ?
              `${Math.round(weeklyData.totalActivities / 7)} activities per day` :
              'No activities logged yet'
            }
            <IconActivity className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Activities completed this week
          </div>
        </CardFooter>
      </Card>

      {/* Total Duration Card */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Duration</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {Math.round(weeklyData.totalDuration / 60)}h {weeklyData.totalDuration % 60}m
          </CardTitle>
          <CardAction>
            {durationTrend ? (
              <Badge variant="outline">
                {durationTrend.isUp ? <IconTrendingUp className="size-4" /> : <IconTrendingDown className="size-4" />}
                {durationTrend.text}
              </Badge>
            ) : (
              <Badge variant="outline">New week</Badge>
            )}
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {weeklyData.averageDurationPerActivity} min avg <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Total exercise time this week
          </div>
        </CardFooter>
      </Card>

      {/* Daily Average Card */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Daily Average</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {weeklyData.totalActivities > 0 ?
              Math.round(weeklyData.totalCalories / 7) :
              0
            } cal
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconFlame className="size-4" />
              Per day
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {weeklyData.totalActivities > 0 ?
              `Great consistency!` :
              `Start logging activities`
            }
            <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Average daily calories burned
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}