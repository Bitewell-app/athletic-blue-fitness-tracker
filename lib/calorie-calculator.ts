// MET (Metabolic Equivalent) values for different activities
// MET values represent the energy cost of physical activities
// 1 MET = the energy you use when you're sitting quietly
const MET_VALUES: Record<string, number> = {
  running: 8.0,      // Running at 6 mph (10 min/mile)
  walking: 3.5,      // Walking at 3.5 mph (17 min/mile)
  cycling: 6.0,      // Cycling at 10-12 mph
  swimming: 7.0,     // Swimming moderate effort
  weightlifting: 6.0, // Weightlifting, vigorous effort
  yoga: 2.5,         // Yoga, general
  cardio: 7.0,       // Cardio circuit training
  sports: 8.0,       // Sports like basketball, soccer
  hiking: 6.0,       // Hiking, cross country
  dancing: 4.5,      // Dancing, aerobic
  other: 4.0         // Default for other activities
};

export interface ActivityCalorieInfo {
  activityType: string;
  duration: number; // in minutes
  userWeight?: number; // in kg, defaults to 70kg (154 lbs)
}

/**
 * Calculate calories burned based on MET formula:
 * Calories = MET × Weight (kg) × Time (hours)
 *
 * @param activity - Activity information
 * @returns Calories burned
 */
export function calculateCalories(activity: ActivityCalorieInfo): number {
  const met = MET_VALUES[activity.activityType] || MET_VALUES.other;
  const weight = activity.userWeight || 70; // Default 70kg (154 lbs)
  const durationInHours = activity.duration / 60;

  const calories = Math.round(met * weight * durationInHours);

  return Math.max(0, calories); // Ensure non-negative
}

/**
 * Get MET value for an activity type
 * @param activityType - Type of activity
 * @returns MET value
 */
export function getMetValue(activityType: string): number {
  return MET_VALUES[activityType] || MET_VALUES.other;
}

/**
 * Get all available activity types
 * @returns Array of activity types
 */
export function getActivityTypes(): string[] {
  return Object.keys(MET_VALUES);
}

/**
 * Estimate duration needed to burn target calories
 * @param activityType - Type of activity
 * @param targetCalories - Calories to burn
 * @param userWeight - User weight in kg (defaults to 70kg)
 * @returns Duration in minutes needed
 */
export function estimateDurationForCalories(
  activityType: string,
  targetCalories: number,
  userWeight: number = 70
): number {
  const met = getMetValue(activityType);
  const durationInHours = targetCalories / (met * userWeight);
  const durationInMinutes = Math.round(durationInHours * 60);

  return Math.max(1, durationInMinutes); // Minimum 1 minute
}