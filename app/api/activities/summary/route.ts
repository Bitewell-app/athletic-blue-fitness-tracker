import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getActivitySummary, getWeeklyActivityData } from "@/lib/db/activities";

// Validation schema for summary requests
const summarySchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

const weeklySchema = z.object({
  weekStart: z.string().datetime(),
});

/**
 * GET /api/activities/summary - Get activity summary for a date range
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");

    if (type === "weekly") {
      // Handle weekly data request
      const weekStart = searchParams.get("weekStart");
      if (!weekStart) {
        return NextResponse.json(
          { error: "Missing weekStart parameter for weekly summary" },
          { status: 400 }
        );
      }

      const validationResult = weeklySchema.safeParse({ weekStart });
      if (!validationResult.success) {
        return NextResponse.json(
          { error: "Invalid weekStart parameter", details: validationResult.error.errors },
          { status: 400 }
        );
      }

      const weeklyData = await getWeeklyActivityData(
        session.user.id,
        new Date(validationResult.data.weekStart)
      );

      return NextResponse.json({
        success: true,
        data: weeklyData,
      });
    } else {
      // Handle date range summary request
      const startDate = searchParams.get("startDate");
      const endDate = searchParams.get("endDate");

      if (!startDate || !endDate) {
        return NextResponse.json(
          { error: "Missing startDate or endDate parameters" },
          { status: 400 }
        );
      }

      const validationResult = summarySchema.safeParse({ startDate, endDate });
      if (!validationResult.success) {
        return NextResponse.json(
          { error: "Invalid date parameters", details: validationResult.error.errors },
          { status: 400 }
        );
      }

      const summary = await getActivitySummary(
        session.user.id,
        new Date(validationResult.data.startDate),
        new Date(validationResult.data.endDate)
      );

      return NextResponse.json({
        success: true,
        data: summary,
      });
    }
  } catch (error) {
    console.error("Error fetching activity summary:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}