import {
    pgTable,
    text,
    integer,
    timestamp,
    decimal,
    pgEnum,
    index
} from "drizzle-orm/pg-core";

export const activityTypeEnum = pgEnum("activity_type", [
    "running",
    "walking",
    "cycling",
    "swimming",
    "weightlifting",
    "yoga",
    "cardio",
    "sports",
    "hiking",
    "dancing",
    "other"
]);

export const activities = pgTable("activities", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    activityType: activityTypeEnum("activity_type").notNull(),
    duration: integer("duration").notNull(), // in minutes
    caloriesBurned: integer("calories_burned").notNull(),
    distance: decimal("distance", { precision: 10, scale: 2 }), // in kilometers, optional
    date: timestamp("date").notNull(),
    notes: text("notes"), // optional user notes
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    userIdIdx: index("activities_user_id_idx").on(table.userId),
    dateIdx: index("activities_date_idx").on(table.date),
    userDateIdx: index("activities_user_date_idx").on(table.userId, table.date),
}));

// Import user from auth schema
import { user } from "./auth";