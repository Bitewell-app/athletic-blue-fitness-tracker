import { db } from "@/db";
import { activities, ActivityType } from "@/db/schema";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";
import { calculateCalories, ActivityCalorieInfo } from "@/lib/calorie-calculator";

export type Activity = typeof activities.$inferSelect;
export type NewActivity = typeof activities.$inferInsert;

export interface ActivityInput extends Omit<NewActivity, 'id' | 'createdAt' | 'updatedAt' | 'userId' | 'caloriesBurned'> {
  userWeight?: number; // Optional user weight for calorie calculation
}

/**
 * Create a new activity for a user
 * Calculates calories automatically based on activity type and duration
 */
export async function createActivity(
  userId: string,
  activityData: ActivityInput
): Promise<Activity> {
  // Calculate calories if not provided
  let caloriesBurned = activityData.caloriesBurned;
  if (caloriesBurned === undefined || caloriesBurned === 0) {
    caloriesBurned = calculateCalories({
      activityType: activityData.activityType,
      duration: activityData.duration,
      userWeight: activityData.userWeight
    });
  }

  const newActivity: NewActivity = {
    ...activityData,
    userId,
    caloriesBurned,
    id: crypto.randomUUID(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const [created] = await db.insert(activities).values(newActivity).returning();
  return created;
}

/**
 * Get all activities for a user with optional date range filtering
 */
export async function getUserActivities(
  userId: string,
  options?: {
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }
): Promise<Activity[]> {
  const query = db
    .select()
    .from(activities)
    .where(eq(activities.userId, userId));

  // Add date range filtering if provided
  if (options?.startDate || options?.endDate) {
    const conditions = [eq(activities.userId, userId)];

    if (options?.startDate) {
      conditions.push(gte(activities.date, options.startDate));
    }

    if (options?.endDate) {
      conditions.push(lte(activities.date, options.endDate));
    }

    query.where(and(...conditions));
  }

  query.orderBy(desc(activities.date));

  if (options?.limit) {
    query.limit(options.limit);
  }

  if (options?.offset) {
    query.offset(options.offset);
  }

  return query.execute();
}

/**
 * Get a specific activity by ID (ensures user ownership)
 */
export async function getActivityById(
  userId: string,
  activityId: string
): Promise<Activity | null> {
  const [activity] = await db
    .select()
    .from(activities)
    .where(and(
      eq(activities.id, activityId),
      eq(activities.userId, userId)
    ))
    .limit(1)
    .execute();

  return activity || null;
}

/**
 * Update an existing activity (ensures user ownership)
 */
export async function updateActivity(
  userId: string,
  activityId: string,
  updates: Partial<ActivityInput>
): Promise<Activity | null> {
  // Recalculate calories if activity type or duration changed
  let caloriesBurned = updates.caloriesBurned;
  if ((updates.activityType || updates.duration) && (caloriesBurned === undefined || caloriesBurned === 0)) {
    // First get the current activity to get missing info
    const currentActivity = await getActivityById(userId, activityId);
    if (!currentActivity) return null;

    caloriesBurned = calculateCalories({
      activityType: updates.activityType || currentActivity.activityType,
      duration: updates.duration || currentActivity.duration,
      userWeight: updates.userWeight
    });
  }

  const [updated] = await db
    .update(activities)
    .set({
      ...updates,
      ...(caloriesBurned !== undefined && { caloriesBurned }),
      updatedAt: new Date(),
    })
    .where(and(
      eq(activities.id, activityId),
      eq(activities.userId, userId)
    ))
    .returning();

  return updated || null;
}

/**
 * Delete an activity (ensures user ownership)
 */
export async function deleteActivity(
  userId: string,
  activityId: string
): Promise<boolean> {
  const result = await db
    .delete(activities)
    .where(and(
      eq(activities.id, activityId),
      eq(activities.userId, userId)
    ));

  return result.rowCount > 0;
}

/**
 * Get activity summary for a date range
 */
export async function getActivitySummary(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<{
  totalActivities: number;
  totalCalories: number;
  totalDuration: number; // in minutes
  averageCaloriesPerActivity: number;
  averageDurationPerActivity: number;
}> {
  const result = await db
    .select({
      count: sql<number>`count(*)`.mapWith(Number),
      totalCalories: sql<number>`sum(${activities.caloriesBurned})`.mapWith(Number),
      totalDuration: sql<number>`sum(${activities.duration})`.mapWith(Number),
    })
    .from(activities)
    .where(and(
      eq(activities.userId, userId),
      gte(activities.date, startDate),
      lte(activities.date, endDate)
    ))
    .execute();

  const summary = result[0] || {
    count: 0,
    totalCalories: 0,
    totalDuration: 0,
  };

  const averageCaloriesPerActivity = summary.count > 0 ?
    Math.round(summary.totalCalories / summary.count) : 0;

  const averageDurationPerActivity = summary.count > 0 ?
    Math.round(summary.totalDuration / summary.count) : 0;

  return {
    totalActivities: summary.count,
    totalCalories: summary.totalCalories || 0,
    totalDuration: summary.totalDuration || 0,
    averageCaloriesPerActivity,
    averageDurationPerActivity,
  };
}

/**
 * Get weekly activity data for charts
 */
export async function getWeeklyActivityData(
  userId: string,
  weekStart: Date
): Promise<Array<{
  date: string;
  calories: number;
  duration: number;
  activities: number;
}>> {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const dailyActivities = await db
    .select({
      date: sql<string>`DATE(${activities.date})`.as('date'),
      calories: sql<number>`SUM(${activities.caloriesBurned})`.mapWith(Number),
      duration: sql<number>`SUM(${activities.duration})`.mapWith(Number),
      activities: sql<number>`COUNT(*)`.mapWith(Number),
    })
    .from(activities)
    .where(and(
      eq(activities.userId, userId),
      gte(activities.date, weekStart),
      lte(activities.date, weekEnd)
    ))
    .groupBy(sql`DATE(${activities.date})`)
    .orderBy(sql`DATE(${activities.date})`)
    .execute();

  return dailyActivities;
}