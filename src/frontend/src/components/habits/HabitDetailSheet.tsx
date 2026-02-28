import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Archive, Bell, Calendar, Flame, Loader2, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Habit } from "../../backend.d";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useActivityEntries,
  useAddReminder,
  useArchiveHabit,
  useReminders,
} from "../../hooks/useQueries";
import {
  calculateStreak,
  daysSinceLastActivity,
  frequencyLabel,
  getCategoryColor,
  nsToDate,
} from "../../utils/habitUtils";

interface HabitDetailSheetProps {
  habit: Habit | null;
  onClose: () => void;
  onEdit: (habit: Habit) => void;
}

export function HabitDetailSheet({
  habit,
  onClose,
  onEdit,
}: HabitDetailSheetProps) {
  const { identity } = useInternetIdentity();
  const [reminderTime, setReminderTime] = useState("08:00");
  const [reminderType, setReminderType] = useState("daily");

  const { data: entries = [], isLoading: entriesLoading } = useActivityEntries(
    habit?.id ?? "",
  );
  const { data: reminders = [], isLoading: remindersLoading } = useReminders(
    habit?.id ?? "",
  );

  const { mutateAsync: addReminder, isPending: addingReminder } =
    useAddReminder();
  const { mutateAsync: archiveHabit, isPending: archiving } = useArchiveHabit();

  if (!habit) return null;

  const streak = habit.type === "good" ? calculateStreak(entries) : null;
  const daysSince =
    habit.type === "bad" ? daysSinceLastActivity(entries) : null;

  const handleAddReminder = async () => {
    if (!identity) {
      toast.error("Please log in to add reminders");
      return;
    }
    const [hours, minutes] = reminderTime.split(":").map(Number);
    const time = new Date();
    time.setHours(hours, minutes, 0, 0);

    try {
      await addReminder({
        id: crypto.randomUUID(),
        habitId: habit.id,
        owner: identity.getPrincipal(),
        reminderType,
        time: BigInt(time.getTime()) * 1_000_000n,
        active: true,
      });
      toast.success("Reminder added!");
    } catch {
      toast.error("Failed to add reminder");
    }
  };

  const handleArchive = async () => {
    try {
      await archiveHabit({
        habitId: habit.id,
        archived: !habit.archived,
      });
      toast.success(habit.archived ? "Habit unarchived" : "Habit archived");
      onClose();
    } catch {
      toast.error("Failed to update habit");
    }
  };

  return (
    <Sheet open={!!habit} onOpenChange={() => onClose()}>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl max-h-[90vh] overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle className="flex items-center gap-3 font-display text-xl">
            <span className="text-3xl">{habit.emoji}</span>
            <div className="text-left">
              <div>{habit.name}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge
                  variant="outline"
                  className={`text-xs ${getCategoryColor(habit.category)}`}
                >
                  {habit.category}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {frequencyLabel(habit.goalFrequency)} ·{" "}
                  {habit.goalValue.toString()} times
                </span>
              </div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-5 mt-4">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card border border-border rounded-xl p-3 text-center">
              <div className="text-2xl font-bold font-display text-primary">
                {entries.length}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Total Logs
              </div>
            </div>
            {habit.type === "good" ? (
              <div className="bg-card border border-border rounded-xl p-3 text-center">
                <div className="text-2xl font-bold font-display text-warning flex items-center justify-center gap-1">
                  <Flame size={18} className="streak-glow" />
                  {streak}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Day Streak
                </div>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-xl p-3 text-center">
                <div className="text-2xl font-bold font-display text-success">
                  {daysSince === -1 ? "∞" : daysSince}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Days Clean
                </div>
              </div>
            )}
            <div className="bg-card border border-border rounded-xl p-3 text-center">
              <div className="text-2xl font-bold font-display text-foreground">
                {habit.goalValue.toString()}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Goal / {frequencyLabel(habit.goalFrequency)}
              </div>
            </div>
          </div>

          <Separator />

          {/* Recent Activity */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
              <Calendar size={14} />
              Recent Activity
            </h3>
            {entriesLoading ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 rounded-xl" />
                ))}
              </div>
            ) : entries.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground text-sm">
                No activity logged yet
              </div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {[...entries]
                  .sort((a, b) => Number(b.date - a.date))
                  .slice(0, 10)
                  .map((entry) => {
                    const date = nsToDate(entry.date);
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center gap-3 p-2.5 bg-muted/50 rounded-xl"
                      >
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                          ✓
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-foreground">
                            {date.toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            })}
                          </div>
                          {entry.notes && (
                            <div className="text-xs text-muted-foreground truncate">
                              {entry.notes}
                            </div>
                          )}
                        </div>
                        {entry.duration > 0n && (
                          <span className="text-xs text-muted-foreground">
                            {Math.floor(Number(entry.duration) / 60)}m
                          </span>
                        )}
                        {entry.tags.length > 0 && (
                          <div className="flex gap-1">
                            {entry.tags.slice(0, 2).map((tag) => (
                              <Badge
                                key={tag}
                                variant="outline"
                                className="text-xs py-0 px-1"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          <Separator />

          {/* Reminders */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
              <Bell size={14} />
              Reminders
            </h3>

            {remindersLoading ? (
              <Skeleton className="h-12 rounded-xl" />
            ) : (
              <div className="space-y-1.5 mb-3">
                {reminders.map((reminder) => {
                  const time = new Date(Number(reminder.time / 1_000_000n));
                  return (
                    <div
                      key={reminder.id}
                      className="flex items-center gap-2 text-sm text-foreground bg-muted/50 rounded-xl px-3 py-2"
                    >
                      <span className="text-primary">⏰</span>
                      <span>
                        {time.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <Badge variant="outline" className="text-xs py-0">
                        {reminder.reminderType}
                      </Badge>
                      <span
                        className={`ml-auto text-xs ${reminder.active ? "text-success" : "text-muted-foreground"}`}
                      >
                        {reminder.active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add reminder */}
            <div className="flex gap-2 items-end">
              <div className="flex-1 space-y-1">
                <Label className="text-xs">Time</Label>
                <Input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="h-9"
                />
              </div>
              <div className="flex-1 space-y-1">
                <Label className="text-xs">Frequency</Label>
                <Select value={reminderType} onValueChange={setReminderType}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="one-time">One-time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                size="sm"
                className="h-9"
                onClick={handleAddReminder}
                disabled={addingReminder}
              >
                {addingReminder ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex gap-2 pb-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                onClose();
                onEdit(habit);
              }}
            >
              ✏️ Edit
            </Button>
            <Button
              variant="outline"
              className="flex-shrink-0"
              onClick={handleArchive}
              disabled={archiving}
            >
              {archiving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Archive size={16} />
              )}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
