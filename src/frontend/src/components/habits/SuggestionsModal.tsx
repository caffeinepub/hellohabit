import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { HabitSuggestion } from "../../backend.d";
import {
  useCreateOrEditHabit,
  useHabitSuggestions,
} from "../../hooks/useQueries";
import { getCategoryColor } from "../../utils/habitUtils";

const SUGGESTION_CATEGORIES = [
  "All",
  "Fitness",
  "Health",
  "Productivity",
  "Wellness",
  "Mindfulness",
];

interface SuggestionsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SuggestionsModal({ open, onClose }: SuggestionsModalProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addingId, setAddingId] = useState<string | null>(null);

  const { data: suggestions = [], isLoading } = useHabitSuggestions();
  const { mutateAsync: createHabit } = useCreateOrEditHabit();

  const filtered =
    selectedCategory === "All"
      ? suggestions
      : suggestions.filter(
          (s) => s.category.toLowerCase() === selectedCategory.toLowerCase(),
        );

  const handleAdd = async (suggestion: HabitSuggestion) => {
    const key = suggestion.name;
    setAddingId(key);
    try {
      await createHabit({
        id: null,
        habitDTO: {
          name: suggestion.name,
          emoji: suggestion.emoji,
          category: suggestion.category,
          type: suggestion.type as "good" | "bad",
          goalFrequency: 1n,
          goalValue: 1n,
          archived: false,
        },
      });
      toast.success(`"${suggestion.name}" added! 🎉`);
    } catch {
      toast.error("Failed to add habit");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg w-full rounded-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Habit Suggestions 💡
          </DialogTitle>
        </DialogHeader>

        {/* Category filter */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {SUGGESTION_CATEGORIES.map((cat) => (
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

        {/* Suggestions list */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_v, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders have no identity
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <p className="text-3xl mb-2">🔍</p>
              <p className="text-sm">No suggestions in this category</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filtered.map((suggestion, i) => (
                <motion.div
                  key={suggestion.name}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl group"
                >
                  <span className="text-2xl">{suggestion.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">
                        {suggestion.name}
                      </span>
                      <Badge
                        className={`text-xs px-2 py-0 flex-shrink-0 ${getCategoryColor(suggestion.category)}`}
                        variant="outline"
                      >
                        {suggestion.category}
                      </Badge>
                    </div>
                    {suggestion.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {suggestion.description}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleAdd(suggestion)}
                    disabled={addingId === suggestion.name}
                  >
                    {addingId === suggestion.name ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
