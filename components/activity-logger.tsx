"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Plus } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getActivityTypes } from "@/lib/calorie-calculator";

// Form validation schema
const activityFormSchema = z.object({
  activityType: z.enum([
    "running", "walking", "cycling", "swimming", "weightlifting",
    "yoga", "cardio", "sports", "hiking", "dancing", "other"
  ], {
    required_error: "Please select an activity type.",
  }),
  duration: z.number()
    .min(1, "Duration must be at least 1 minute.")
    .max(1440, "Duration cannot exceed 24 hours."),
  date: z.date({
    required_error: "Please select a date.",
  }),
  notes: z.string().max(500, "Notes cannot exceed 500 characters.").optional(),
  distance: z.number()
    .min(0, "Distance cannot be negative.")
    .max(1000, "Distance seems too high (max 1000km).")
    .optional(),
  userWeight: z.number()
    .min(20, "Weight must be at least 20kg.")
    .max(500, "Weight seems too high (max 500kg).")
    .optional(),
});

type ActivityFormData = z.infer<typeof activityFormSchema>;

interface ActivityLoggerProps {
  onSubmit?: (data: ActivityFormData) => Promise<void>;
  trigger?: React.ReactNode;
}

export function ActivityLogger({ onSubmit, trigger }: ActivityLoggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ActivityFormData>({
    resolver: zodResolver(activityFormSchema),
    defaultValues: {
      activityType: undefined,
      duration: undefined,
      date: new Date(),
      notes: "",
      distance: undefined,
      userWeight: undefined,
    },
  });

  const activityTypes = getActivityTypes();

  const handleSubmit = async (data: ActivityFormData) => {
    setIsSubmitting(true);

    try {
      if (onSubmit) {
        await onSubmit(data);
      } else {
        // Default API call if no custom onSubmit provided
        const response = await fetch("/api/activities", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...data,
            date: data.date.toISOString(),
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to create activity");
        }
      }

      toast.success("Activity logged successfully!");
      form.reset();
      setIsOpen(false);
    } catch (error) {
      console.error("Error logging activity:", error);
      toast.error(error instanceof Error ? error.message : "Failed to log activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedActivityType = form.watch("activityType");
  const duration = form.watch("duration");
  const userWeight = form.watch("userWeight");

  // Calculate estimated calories for display
  const getEstimatedCalories = () => {
    if (!selectedActivityType || !duration) return null;

    try {
      const calories = Math.round(
        (duration / 60) *
        (selectedActivityType === "running" ? 8 :
         selectedActivityType === "walking" ? 3.5 :
         selectedActivityType === "cycling" ? 6 :
         selectedActivityType === "swimming" ? 7 :
         selectedActivityType === "weightlifting" ? 6 :
         selectedActivityType === "yoga" ? 2.5 :
         selectedActivityType === "cardio" ? 7 :
         selectedActivityType === "sports" ? 8 :
         selectedActivityType === "hiking" ? 6 :
         selectedActivityType === "dancing" ? 4.5 : 4) *
        (userWeight || 70)
      );
      return calories;
    } catch {
      return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Log Activity
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Log Activity</DialogTitle>
          <DialogDescription>
            Record your physical activity to track your fitness progress.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="activityType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Activity Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an activity" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {activityTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="30"
                      min="1"
                      max="1440"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormDescription>
                    How long did you perform this activity?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="distance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Distance (kilometers) - Optional</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="5.5"
                      min="0"
                      max="1000"
                      step="0.1"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                    />
                  </FormControl>
                  <FormDescription>
                    For running, walking, cycling, etc.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="userWeight"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Weight (kg) - Optional</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="70"
                      min="20"
                      max="500"
                      step="0.1"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                    />
                  </FormControl>
                  <FormDescription>
                    Used for more accurate calorie calculations
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes - Optional</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="How did you feel? Any achievements?"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Add any additional notes about your activity.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {getEstimatedCalories() && (
              <div className="bg-muted p-3 rounded-md">
                <p className="text-sm font-medium">
                  Estimated calories burned: <span className="text-primary">{getEstimatedCalories()}</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  This is an estimate based on your activity, duration, and weight.
                </p>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Logging..." : "Log Activity"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}