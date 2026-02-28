import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Habit } from "../../backend.d";
import { useCreateOrEditHabit } from "../../hooks/useQueries";
import {
  CATEGORIES,
  COMMON_EMOJIS,
  GOAL_FREQUENCIES,
} from "../../utils/habitUtils";
import { getRoutineGroups } from "../../utils/journalStorage";

interface HabitFormProps {
  open: boolean;
  onClose: () => void;
  habit?: Habit | null;
}

export function HabitForm({ open, onClose, habit }: HabitFormProps) {
  const isEdit = !!habit;
  const routineGroups = getRoutineGroups();

  const [name, setName] = useState(habit?.name ?? "");
  const [emoji, setEmoji] = useState(habit?.emoji ?? "🏃");
  const [category, setCategory] = useState(habit?.category ?? "Health");
  const [habitType, setHabitType] = useState<"good" | "bad">(
    (habit?.type as "good" | "bad") ?? "good",
  );
  const [goalFrequency, setGoalFrequency] = useState<bigint>(
    habit?.goalFrequency ?? 1n,
  );
  const [goalValue, setGoalValue] = useState<string>(
    habit?.goalValue?.toString() ?? "1",
  );
  const [routineGroupId, setRoutineGroupId] = useState<string>(
    habit?.routineGroupId ?? "",
  );
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const { mutateAsync, isPending } = useCreateOrEditHabit();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a habit name");
      return;
    }

    try {
      await mutateAsync({
        id: habit?.id ?? null,
        habitDTO: {
          name: name.trim(),
          emoji,
          category,
          type: habitType,
          goalFrequency,
          goalValue: BigInt(goalValue || "1"),
          routineGroupId: routineGroupId || undefined,
          archived: habit?.archived ?? false,
        },
      });
      toast.success(isEdit ? "Habit updated!" : "Habit created! 🎉");
      onClose();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-full rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isEdit ? "Edit Habit" : "Create New Habit"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          {/* Emoji + Name */}
          <div className="space-y-2">
            <Label>Habit Name</Label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="w-12 h-10 text-2xl flex items-center justify-center rounded-xl border border-border bg-muted hover:bg-accent transition-colors flex-shrink-0"
              >
                {emoji}
              </button>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Morning Run"
                className="flex-1"
                autoFocus
              />
            </div>

            {/* Emoji Picker */}
            {showEmojiPicker && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-card border border-border rounded-xl"
              >
                <div className="grid grid-cols-10 gap-1">
                  {COMMON_EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => {
                        setEmoji(e);
                        setShowEmojiPicker(false);
                      }}
                      className={`w-8 h-8 text-lg flex items-center justify-center rounded-lg hover:bg-accent transition-colors ${
                        emoji === e ? "bg-primary/15" : ""
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Habit Type Toggle */}
          <div className="space-y-2">
            <Label>Habit Type</Label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setHabitType("good")}
                className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium border transition-all ${
                  habitType === "good"
                    ? "bg-primary text-primary-foreground border-primary shadow-primary"
                    : "bg-card border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                ✅ Good Habit
              </button>
              <button
                type="button"
                onClick={() => setHabitType("bad")}
                className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium border transition-all ${
                  habitType === "bad"
                    ? "bg-destructive text-destructive-foreground border-destructive"
                    : "bg-card border-border text-muted-foreground hover:border-destructive/50"
                }`}
              >
                🚫 Bad Habit
              </button>
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Goal Frequency */}
          <div className="space-y-2">
            <Label>Goal Frequency</Label>
            <div className="flex gap-2 flex-wrap">
              {GOAL_FREQUENCIES.map((f) => (
                <Badge
                  key={f.label}
                  variant={goalFrequency === f.value ? "default" : "outline"}
                  className="cursor-pointer px-3 py-1.5 text-xs font-medium transition-all"
                  onClick={() => setGoalFrequency(f.value)}
                >
                  {f.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Goal Value */}
          <div className="space-y-2">
            <Label>Goal Value (times per frequency)</Label>
            <Input
              type="number"
              min="1"
              value={goalValue}
              onChange={(e) => setGoalValue(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Routine Group */}
          <div className="space-y-2">
            <Label>Routine Group (optional)</Label>
            <Select
              value={routineGroupId || "none"}
              onValueChange={(v) => setRoutineGroupId(v === "none" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="No group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No group</SelectItem>
                {routineGroups.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.emoji} {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 shadow-primary"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Habit"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
