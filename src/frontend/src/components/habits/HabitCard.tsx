import { Badge } from "@/components/ui/badge";
import { ChevronRight, Flame, Loader2, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { ActivityEntry, Habit } from "../../backend.d";
import { useDeleteHabit } from "../../hooks/useQueries";
import { frequencyLabel, getCategoryColor } from "../../utils/habitUtils";

interface HabitCardProps {
  habit: Habit;
  entries: ActivityEntry[];
  streak: number;
  daysSince: number | null;
  isCompletedToday: boolean;
  onTap: () => void;
  showDelete?: boolean;
}

export function HabitCard({
  habit,
  streak,
  daysSince,
  isCompletedToday,
  onTap,
  showDelete = false,
}: HabitCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { mutateAsync: deleteHabit } = useDeleteHabit();

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Delete "${habit.name}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    try {
      await deleteHabit(habit.id);
      toast.success("Habit deleted");
    } catch {
      toast.error("Failed to delete habit");
      setIsDeleting(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileTap={{ scale: 0.98 }}
      onClick={onTap}
      className="bg-card border border-border rounded-2xl p-4 cursor-pointer hover:border-primary/30 hover:shadow-card transition-all duration-200 habit-blob relative group"
    >
      <div className="flex items-center gap-3">
        {/* Emoji */}
        <div className="relative">
          <span className="text-3xl">{habit.emoji}</span>
          {isCompletedToday && habit.type === "good" && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -bottom-1 -right-1 w-4 h-4 bg-success rounded-full flex items-center justify-center"
            >
              <span className="text-[8px] text-white font-bold">✓</span>
            </motion.div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm text-foreground truncate">
              {habit.name}
            </h3>
            <Badge
              variant="outline"
              className={`text-xs py-0 px-1.5 flex-shrink-0 ${getCategoryColor(habit.category)}`}
            >
              {habit.category}
            </Badge>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-muted-foreground">
              {frequencyLabel(habit.goalFrequency)} ·{" "}
              {habit.goalValue.toString()}×
            </span>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {habit.type === "good" ? (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${
                streak > 0
                  ? "bg-warning/15 text-warning"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <Flame size={12} className={streak > 0 ? "streak-glow" : ""} />
              {streak}
            </div>
          ) : (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold bg-success/15 text-success">
              {daysSince === -1 ? "∞" : `${daysSince}d`}
            </div>
          )}

          {showDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
              aria-label="Delete habit"
            >
              {isDeleting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Trash2 size={14} />
              )}
            </button>
          ) : (
            <ChevronRight size={16} className="text-muted-foreground/50" />
          )}
        </div>
      </div>
    </motion.div>
  );
}
