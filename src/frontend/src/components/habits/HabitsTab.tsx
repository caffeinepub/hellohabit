import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Archive, Lightbulb, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { ActivityEntry, Habit } from "../../backend.d";
import { useActivityEntries, useHabits } from "../../hooks/useQueries";
import {
  CATEGORIES,
  calculateStreak,
  daysSinceLastActivity,
  getCategoryColor,
  isCompletedToday,
} from "../../utils/habitUtils";
import { PageHeader } from "../common/PageHeader";
import { HabitCard } from "./HabitCard";
import { HabitDetailSheet } from "./HabitDetailSheet";
import { HabitForm } from "./HabitForm";
import { SuggestionsModal } from "./SuggestionsModal";

function HabitCardWrapper({
  habit,
  onTap,
}: {
  habit: Habit;
  onTap: () => void;
}) {
  const { data: entries = [] } = useActivityEntries(habit.id);
  const streak = habit.type === "good" ? calculateStreak(entries) : 0;
  const daysSince =
    habit.type === "bad" ? daysSinceLastActivity(entries) : null;
  const done = isCompletedToday(entries);

  return (
    <HabitCard
      habit={habit}
      entries={entries}
      streak={streak}
      daysSince={daysSince}
      isCompletedToday={done}
      onTap={onTap}
      showDelete={true}
    />
  );
}

export function HabitsTab() {
  const { data: habits = [], isLoading } = useHabits();
  const [showForm, setShowForm] = useState(false);
  const [editHabit, setEditHabit] = useState<Habit | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [detailHabit, setDetailHabit] = useState<Habit | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [showArchived, setShowArchived] = useState(false);

  const activeHabits = habits.filter((h) => !h.archived);
  const archivedHabits = habits.filter((h) => h.archived);

  const usedCategories = useMemo(() => {
    const cats = new Set(activeHabits.map((h) => h.category));
    return ["All", ...CATEGORIES.filter((c) => cats.has(c))];
  }, [activeHabits]);

  const filtered =
    selectedCategory === "All"
      ? activeHabits
      : activeHabits.filter((h) => h.category === selectedCategory);

  const grouped = useMemo(() => {
    const groups: Record<string, Habit[]> = {};
    for (const h of filtered) {
      if (!groups[h.category]) groups[h.category] = [];
      groups[h.category].push(h);
    }
    return groups;
  }, [filtered]);

  return (
    <>
      <PageHeader
        title="Habits"
        subtitle={`${activeHabits.length} active habit${activeHabits.length !== 1 ? "s" : ""}`}
        actions={
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="rounded-full text-xs"
              onClick={() => setShowSuggestions(true)}
            >
              <Lightbulb size={13} className="mr-1" />
              Ideas
            </Button>
            <Button
              size="sm"
              className="rounded-full shadow-primary text-xs"
              onClick={() => {
                setEditHabit(null);
                setShowForm(true);
              }}
            >
              <Plus size={13} className="mr-1" />
              New
            </Button>
          </div>
        }
      />

      <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
        <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
          {/* Category filter */}
          {usedCategories.length > 2 && (
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {usedCategories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Habits list */}
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[68px] rounded-2xl" />
              ))}
            </div>
          ) : filtered.length === 0 && activeHabits.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="text-5xl mb-4">🎯</div>
              <h3 className="font-display text-xl font-bold text-foreground mb-2">
                No habits yet — let's start building!
              </h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
                Create your first habit or browse hundreds of suggestions for
                fitness, health, and productivity.
              </p>
              <div className="flex gap-3 justify-center">
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setShowSuggestions(true)}
                >
                  <Lightbulb size={14} className="mr-1" />
                  Browse Ideas
                </Button>
                <Button
                  className="rounded-full shadow-primary"
                  onClick={() => setShowForm(true)}
                >
                  <Plus size={14} className="mr-1" />
                  Create Habit
                </Button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-5">
              {Object.entries(grouped).map(([category, categoryHabits]) => (
                <div key={category}>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge
                      className={`text-xs ${getCategoryColor(category)}`}
                      variant="outline"
                    >
                      {category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {categoryHabits.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {categoryHabits.map((habit) => (
                        <HabitCardWrapper
                          key={habit.id}
                          habit={habit}
                          onTap={() => setDetailHabit(habit)}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              ))}

              {/* Archived section */}
              {archivedHabits.length > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowArchived(!showArchived)}
                    className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors mb-2"
                  >
                    <Archive size={12} />
                    {showArchived ? "Hide" : "Show"} archived (
                    {archivedHabits.length})
                  </button>
                  <AnimatePresence>
                    {showArchived &&
                      archivedHabits.map((habit) => (
                        <motion.div
                          key={habit.id}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-2 opacity-60"
                        >
                          <HabitCardWrapper
                            habit={habit}
                            onTap={() => setDetailHabit(habit)}
                          />
                        </motion.div>
                      ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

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

      <SuggestionsModal
        open={showSuggestions}
        onClose={() => setShowSuggestions(false)}
      />

      <HabitDetailSheet
        habit={detailHabit}
        onClose={() => setDetailHabit(null)}
        onEdit={(h) => {
          setDetailHabit(null);
          setEditHabit(h);
          setShowForm(true);
        }}
      />
    </>
  );
}
