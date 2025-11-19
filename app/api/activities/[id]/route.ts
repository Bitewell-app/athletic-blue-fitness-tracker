import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  getActivityById,
  updateActivity,
  deleteActivity,
  ActivityInput
} from "@/lib/db/activities";

// Validation schema for updating activities (all fields optional)
const updateActivitySchema = z.object({
  activityType: z.enum(["running", "walking", "cycling", "swimming", "weightlifting", "yoga", "cardio", "sports", "hiking", "dancing", "other"]).optional(),
  duration: z.number().min(1).max(1440).optional(), // 1 minute to 24 hours
  date: z.string().datetime().optional(),
  notes: z.string().max(500).optional(),
  distance: z.number().min(0).max(1000).optional(), // up to 1000km
  userWeight: z.number().min(20).max(500).optional(), // 20kg to 500kg
  caloriesBurned: z.number().min(0).max(10000).optional(), // allow manual override
});

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/activities/[id] - Get a specific activity
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const activity = await getActivityById(session.user.id, id);

    if (!activity) {
      return NextResponse.json(
        { error: "Activity not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: activity,
    });
  } catch (error) {
    console.error("Error fetching activity:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/activities/[id] - Update a specific activity
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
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
    const validationResult = updateActivitySchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid activity data", details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const updateData: Partial<ActivityInput> = {};

    // Only include fields that were actually provided
    if (validationResult.data.activityType !== undefined) {
      updateData.activityType = validationResult.data.activityType;
    }
    if (validationResult.data.duration !== undefined) {
      updateData.duration = validationResult.data.duration;
    }
    if (validationResult.data.date !== undefined) {
      updateData.date = new Date(validationResult.data.date);
    }
    if (validationResult.data.notes !== undefined) {
      updateData.notes = validationResult.data.notes;
    }
    if (validationResult.data.distance !== undefined) {
      updateData.distance = validationResult.data.distance;
    }
    if (validationResult.data.userWeight !== undefined) {
      updateData.userWeight = validationResult.data.userWeight;
    }
    if (validationResult.data.caloriesBurned !== undefined) {
      updateData.caloriesBurned = validationResult.data.caloriesBurned;
    }

    const activity = await updateActivity(session.user.id, id, updateData);

    if (!activity) {
      return NextResponse.json(
        { error: "Activity not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: activity,
      message: "Activity updated successfully",
    });
  } catch (error) {
    console.error("Error updating activity:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/activities/[id] - Delete a specific activity
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const success = await deleteActivity(session.user.id, id);

    if (!success) {
      return NextResponse.json(
        { error: "Activity not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Activity deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting activity:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}