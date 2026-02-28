import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Flame, Loader2, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { ActivityEntry, Habit } from "../../backend.d";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useActivityEntries,
  useHabits,
  useLogActivity,
} from "../../hooks/useQueries";
import {
  calculateStreak,
  dateToNs,
  daysSinceLastActivity,
  isCompletedToday,
} from "../../utils/habitUtils";
import { getRoutineGroups } from "../../utils/journalStorage";
import { PageHeader } from "../common/PageHeader";
import { HabitDetailSheet } from "../habits/HabitDetailSheet";
import { HabitForm } from "../habits/HabitForm";

// Single habit row component
function HabitRow({
  habit,
  onTap,
  identity,
  onLog,
}: {
  habit: Habit;
  onTap: () => void;
  identity: ReturnType<typeof useInternetIdentity>["identity"];
  onLog: (habitId: string) => Promise<void>;
}) {
  const { data: entries = [] } = useActivityEntries(habit.id);
  const streak = habit.type === "good" ? calculateStreak(entries) : null;
  const daysSince =
    habit.type === "bad" ? daysSinceLastActivity(entries) : null;
  const done = isCompletedToday(entries);
  const [loading, setLoading] = useState(false);
  const [optimisticDone, setOptimisticDone] = useState(false);
  const isDone = done || optimisticDone;

  const handleCheck = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDone || loading || !identity || habit.type === "bad") return;
    setLoading(true);
    setOptimisticDone(true);
    try {
      await onLog(habit.id);
    } catch {
      setOptimisticDone(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-all duration-200 hover:bg-accent/30 ${
        isDone && habit.type === "good" ? "bg-success/5" : ""
      }`}
      onClick={onTap}
    >
      {/* Check button (only for good habits) */}
      {habit.type === "good" ? (
        <button
          type="button"
          onClick={handleCheck}
          disabled={isDone || loading}
          className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 flex-shrink-0 ${
            isDone
              ? "border-success bg-success text-white"
              : "border-border hover:border-primary hover:bg-primary/10 text-muted-foreground hover:text-primary"
          }`}
          aria-label={isDone ? "Completed" : "Mark complete"}
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : isDone ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <Check size={16} />
            </motion.div>
          ) : (
            <div className="w-4 h-4 rounded-full border border-current" />
          )}
        </button>
      ) : (
        <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
          <span className="text-lg">🚫</span>
        </div>
      )}

      <span className="text-2xl">{habit.emoji}</span>

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium truncate transition-colors ${
            isDone && habit.type === "good"
              ? "text-muted-foreground line-through"
              : "text-foreground"
          }`}
        >
          {habit.name}
        </p>
        <p className="text-xs text-muted-foreground">{habit.category}</p>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        {habit.type === "good" ? (
          <span
            className={`text-xs font-bold flex items-center gap-0.5 ${
              (streak ?? 0) > 0 ? "text-warning" : "text-muted-foreground"
            }`}
          >
            <Flame
              size={11}
              className={(streak ?? 0) > 0 ? "streak-glow" : ""}
            />
            {streak}
          </span>
        ) : (
          <span className="text-xs font-bold text-success">
            {daysSince === -1 ? "∞d" : `${daysSince}d`}
          </span>
        )}
      </div>
    </motion.div>
  );
}

export function TodayTab() {
  const { identity } = useInternetIdentity();
  const { data: allHabits = [], isLoading } = useHabits();
  const { mutateAsync: logActivity } = useLogActivity();
  const [selectedGroup, setSelectedGroup] = useState<string>("all");
  const [detailHabit, setDetailHabit] = useState<Habit | null>(null);
  const [editHabit, setEditHabit] = useState<Habit | null>(null);
  const [showForm, setShowForm] = useState(false);

  const routineGroups = getRoutineGroups();
  const activeHabits = allHabits.filter((h) => !h.archived);

  const filteredHabits =
    selectedGroup === "all"
      ? activeHabits
      : activeHabits.filter((h) => h.routineGroupId === selectedGroup);

  const today = new Date();
  const todayLabel = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const handleLog = useCallback(
    async (habitId: string) => {
      if (!identity) return;
      await logActivity({
        id: crypto.randomUUID(),
        habitId,
        owner: identity.getPrincipal(),
        date: dateToNs(new Date()),
        duration: 0n,
        notes: "",
        tags: [],
      });
      toast.success("Habit logged! 🎉");
    },
    [identity, logActivity],
  );

  return (
    <>
      <PageHeader
        title="Today"
        subtitle={todayLabel}
        actions={
          <Button
            size="sm"
            className="rounded-full shadow-primary text-xs"
            onClick={() => setShowForm(true)}
          >
            + Add Habit
          </Button>
        }
      />

      <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
        <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
          {/* Group filter */}
          {routineGroups.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedGroup("all")}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedGroup === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent"
                }`}
              >
                All
              </button>
              {routineGroups.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  onClick={() => setSelectedGroup(g.id)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                    selectedGroup === g.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent"
                  }`}
                >
                  <span>{g.emoji}</span>
                  <span>{g.name}</span>
                </button>
              ))}
            </div>
          )}

          {/* Habit list */}
          {isLoading ? (
            <div className="space-y-2">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 rounded-2xl" />
              ))}
            </div>
          ) : filteredHabits.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="text-5xl mb-4">🌱</div>
              <h3 className="font-display text-xl font-bold text-foreground mb-2">
                {activeHabits.length === 0
                  ? "No habits yet!"
                  : "No habits in this group"}
              </h3>
              <p className="text-muted-foreground text-sm mb-6">
                {activeHabits.length === 0
                  ? "Start building your routine today. Every great journey begins with one step!"
                  : "Add a habit to this routine group to see it here."}
              </p>
              {activeHabits.length === 0 && (
                <Button
                  className="rounded-full shadow-primary"
                  onClick={() => setShowForm(true)}
                >
                  Add Your First Habit
                </Button>
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Daily motivational greeting */}
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} className="text-primary" />
                <span className="text-sm font-medium text-muted-foreground">
                  {getGreeting()} Let's build some habits!
                </span>
              </div>

              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <AnimatePresence>
                  {filteredHabits.map((habit, i) => (
                    <div key={habit.id}>
                      {i > 0 && <div className="mx-4 h-px bg-border/50" />}
                      <HabitRow
                        habit={habit}
                        identity={identity}
                        onTap={() => setDetailHabit(habit)}
                        onLog={handleLog}
                      />
                    </div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      <HabitDetailSheet
        habit={detailHabit}
        onClose={() => setDetailHabit(null)}
        onEdit={(h) => {
          setDetailHabit(null);
          setEditHabit(h);
          setShowForm(true);
        }}
      />

      {showForm && (
        <HabitForm
          open={showForm}
          onClose={() => {
            setShowForm(false);
            setEditHabit(null);
          }}
          habit={editHabit}
        />
      )}
    </>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning! ☀️";
  if (hour < 17) return "Good afternoon! 🌤️";
  return "Good evening! 🌙";
}
