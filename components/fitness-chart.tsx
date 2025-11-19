"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { format, subDays, startOfWeek, addDays } from "date-fns";

interface WeeklyActivityData {
  date: string;
  calories: number;
  duration: number;
  activities: number;
}

interface FitnessChartProps {
  data: WeeklyActivityData[];
  weekStart: Date;
}

const chartConfig = {
  calories: {
    label: "Calories Burned",
    color: "hsl(211, 98%, 52%)", // Blue color
  },
  activities: {
    label: "Activities",
    color: "hsl(142, 76%, 36%)", // Green color
  },
};

export function FitnessChart({ data, weekStart }: FitnessChartProps) {
  // Generate full week data with zeros for missing days
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const currentDate = addDays(weekStart, i);
    const dateStr = currentDate.toISOString().split('T')[0];
    const dayData = data.find(d => d.date === dateStr);

    return {
      date: format(currentDate, 'EEE'),
      fullDate: dateStr,
      calories: dayData?.calories || 0,
      activities: dayData?.activities || 0,
      duration: dayData?.duration || 0,
    };
  });

  const totalCalories = weekData.reduce((sum, day) => sum + day.calories, 0);
  const maxCalories = Math.max(...weekData.map(d => d.calories), 100);

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Weekly Progress</CardTitle>
        <CardDescription>
          Your fitness activity for the week of {format(weekStart, 'MMM d, yyyy')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Summary Stats */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 bg-blue-600 rounded-full"></div>
              <span>Calories: {totalCalories.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 bg-green-600 rounded-full"></div>
              <span>Activities: {weekData.reduce((sum, day) => sum + day.activities, 0)}</span>
            </div>
          </div>

          {/* Chart */}
          <div className="h-[300px] w-full">
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[300px] w-full"
            >
              <AreaChart data={weekData}>
                <defs>
                  <linearGradient id="fillCalories" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="hsl(211, 98%, 52%)"
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(211, 98%, 52%)"
                      stopOpacity={0.1}
                    />
                  </linearGradient>
                  <linearGradient id="fillActivities" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="hsl(142, 76%, 36%)"
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(142, 76%, 36%)"
                      stopOpacity={0.1}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={32}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  domain={[0, maxCalories]}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(label) => {
                        const dayData = weekData.find(d => d.date === label);
                        return dayData ? format(new Date(dayData.fullDate), 'EEEE, MMM d') : label;
                      }}
                      formatter={(value, name) => {
                        if (name === 'calories') return [`${Number(value).toLocaleString()} cal`, 'Calories Burned'];
                        if (name === 'activities') return [`${Number(value).toLocaleString()} activities`, 'Activities Completed'];
                        return [value, name];
                      }}
                    />
                  }
                />
                <Area
                  dataKey="calories"
                  type="bump"
                  fill="url(#fillCalories)"
                  fillOpacity={0.4}
                  stroke="hsl(211, 98%, 52%)"
                  stackId="a"
                />
                <Area
                  dataKey="activities"
                  type="bump"
                  fill="url(#fillActivities)"
                  fillOpacity={0.3}
                  stroke="hsl(142, 76%, 36%)"
                  stackId="b"
                />
              </AreaChart>
            </ChartContainer>
          </div>

          {/* Day-by-day breakdown */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 text-center">
            {weekData.map((day) => (
              <div key={day.date} className="p-2 rounded-lg bg-muted/50">
                <div className="font-medium text-xs">{day.date}</div>
                <div className="text-lg font-bold text-blue-600">
                  {day.calories > 0 ? day.calories : '-'}
                </div>
                {day.activities > 0 && (
                  <div className="text-xs text-muted-foreground">
                    {day.activities} {day.activities === 1 ? 'activity' : 'activities'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}