import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createActivity, getUserActivities, ActivityInput } from "@/lib/db/activities";

// Validation schema for creating activities
const createActivitySchema = z.object({
  activityType: z.enum(["running", "walking", "cycling", "swimming", "weightlifting", "yoga", "cardio", "sports", "hiking", "dancing", "other"]),
  duration: z.number().min(1).max(1440), // 1 minute to 24 hours
  date: z.string().datetime(),
  notes: z.string().max(500).optional(),
  distance: z.number().min(0).max(1000).optional(), // up to 1000km
  userWeight: z.number().min(20).max(500).optional(), // 20kg to 500kg
  caloriesBurned: z.number().min(0).max(10000).optional(), // allow manual override
});

// Validation schema for querying activities
const queryActivitiesSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  offset: z.coerce.number().min(0).optional(),
});

/**
 * GET /api/activities - Get user's activities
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
    const queryResult = queryActivitiesSchema.safeParse({
      startDate: searchParams.get("startDate") || undefined,
      endDate: searchParams.get("endDate") || undefined,
      limit: searchParams.get("limit") || undefined,
      offset: searchParams.get("offset") || undefined,
    });

    if (!queryResult.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: queryResult.error.errors },
        { status: 400 }
      );
    }

    const activities = await getUserActivities(session.user.id, {
      startDate: queryResult.data.startDate ? new Date(queryResult.data.startDate) : undefined,
      endDate: queryResult.data.endDate ? new Date(queryResult.data.endDate) : undefined,
      limit: queryResult.data.limit,
      offset: queryResult.data.offset,
    });

    return NextResponse.json({
      success: true,
      data: activities,
      count: activities.length,
    });
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/activities - Create a new activity
 */
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const validationResult = createActivitySchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid activity data", details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const activityData: ActivityInput = {
      ...validationResult.data,
      date: new Date(validationResult.data.date),
    };

    const activity = await createActivity(session.user.id, activityData);

    return NextResponse.json({
      success: true,
      data: activity,
      message: "Activity created successfully",
    }, { status: 201 });
  } catch (error) {
    console.error("Error creating activity:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}