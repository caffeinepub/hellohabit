import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Pencil, Plus, Search, Tag, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  type JournalEntry,
  deleteJournalEntry,
  getJournalEntries,
  saveJournalEntry,
} from "../../utils/journalStorage";
import { PageHeader } from "../common/PageHeader";

const SAMPLE_ENTRIES: JournalEntry[] = [
  {
    id: "sample-1",
    date: new Date().toISOString().slice(0, 10),
    title: "First day of building habits",
    content:
      "Today I started tracking my morning routine. Woke up early, meditated for 10 minutes, and went for a 20-minute walk. It felt great to start the day intentionally. I'm excited to keep this going!",
    tags: ["morning", "motivation", "new-start"],
    createdAt: Date.now() - 1000 * 60 * 30,
    updatedAt: Date.now() - 1000 * 60 * 30,
  },
  {
    id: "sample-2",
    date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
    title: "Consistency is key",
    content:
      "Missed my morning run today due to rain, but I did an indoor workout instead. Adapting to circumstances is part of the journey. The important thing is showing up, even when it's not perfect.",
    tags: ["consistency", "adaptability", "fitness"],
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: "sample-3",
    date: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
    title: "Week in review",
    content:
      "Looking back at this week — completed 5/7 days of exercise, read every night before bed, and drank 8 glasses of water most days. Progress isn't perfection, it's direction. Proud of this week!",
    tags: ["reflection", "weekly-review", "progress"],
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
  },
];

function ensureSampleEntries() {
  const existing = getJournalEntries();
  if (existing.length === 0) {
    for (const e of SAMPLE_ENTRIES) saveJournalEntry(e);
  }
}

ensureSampleEntries();

interface EntryFormProps {
  entry?: JournalEntry | null;
  open: boolean;
  onClose: () => void;
  onSave: () => void;
}

function EntryForm({ entry, open, onClose, onSave }: EntryFormProps) {
  const isEdit = !!entry;
  const today = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState(entry?.title ?? "");
  const [date, setDate] = useState(entry?.date ?? today);
  const [content, setContent] = useState(entry?.content ?? "");
  const [tagsInput, setTagsInput] = useState(entry?.tags.join(", ") ?? "");

  const handleSave = () => {
    if (!content.trim() && !title.trim()) {
      toast.error("Please add some content to your entry");
      return;
    }

    const now = Date.now();
    const newEntry: JournalEntry = {
      id: entry?.id ?? crypto.randomUUID(),
      title: title.trim() || `Entry - ${date}`,
      date,
      content: content.trim(),
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      createdAt: entry?.createdAt ?? now,
      updatedAt: now,
    };

    saveJournalEntry(newEntry);
    toast.success(isEdit ? "Entry updated!" : "Entry saved! ✍️");
    onSave();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg w-full rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isEdit ? "Edit Entry" : "New Journal Entry"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="space-y-1">
            <Label>Title</Label>
            <Input
              placeholder="Give your entry a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>
          <div className="space-y-1">
            <Label>Date</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={today}
            />
          </div>
          <div className="space-y-1">
            <Label>Your thoughts</Label>
            <Textarea
              placeholder="What's on your mind today? How are your habits going? Any reflections or notes..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="resize-none rounded-xl min-h-[180px]"
              rows={7}
            />
          </div>
          <div className="space-y-1">
            <Label className="flex items-center gap-1">
              <Tag size={12} /> Tags (comma-separated)
            </Label>
            <Input
              placeholder="e.g. morning, fitness, reflection"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter className="gap-2 mt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1 shadow-primary" onClick={handleSave}>
            {isEdit ? "Save Changes" : "Save Entry ✍️"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function JournalTab() {
  const [entries, setEntries] = useState<JournalEntry[]>(() =>
    getJournalEntries().sort((a, b) => b.createdAt - a.createdAt),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [editEntry, setEditEntry] = useState<JournalEntry | null>(null);
  const [deleteEntry, setDeleteEntry] = useState<JournalEntry | null>(null);

  const refresh = () => {
    setEntries(getJournalEntries().sort((a, b) => b.createdAt - a.createdAt));
  };

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const e of entries) {
      for (const t of e.tags) tags.add(t);
    }
    return Array.from(tags);
  }, [entries]);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      const matchesSearch =
        !searchQuery ||
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesTag = !selectedTag || e.tags.includes(selectedTag);
      return matchesSearch && matchesTag;
    });
  }, [entries, searchQuery, selectedTag]);

  const handleDelete = () => {
    if (!deleteEntry) return;
    deleteJournalEntry(deleteEntry.id);
    toast.success("Entry deleted");
    setDeleteEntry(null);
    refresh();
  };

  const formatEntryDate = (dateStr: string) => {
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const getExcerpt = (content: string) => {
    if (content.length <= 120) return content;
    return `${content.slice(0, 120)}…`;
  };

  return (
    <>
      <PageHeader
        title="Journal"
        subtitle={`${entries.length} entr${entries.length !== 1 ? "ies" : "y"}`}
        actions={
          <Button
            size="sm"
            className="rounded-full shadow-primary text-xs"
            onClick={() => {
              setEditEntry(null);
              setShowForm(true);
            }}
          >
            <Plus size={13} className="mr-1" />
            New
          </Button>
        }
      />

      <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
        <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              placeholder="Search journal entries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 rounded-xl"
            />
          </div>

          {/* Tag filter */}
          {allTags.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedTag("")}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                  !selectedTag
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent"
                }`}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? "" : tag)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                    selectedTag === tag
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent"
                  }`}
                >
                  <span>#</span>
                  {tag}
                </button>
              ))}
            </div>
          )}

          {/* Entries */}
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              {searchQuery || selectedTag ? (
                <>
                  <div className="text-4xl mb-3">🔍</div>
                  <p className="font-medium text-foreground">
                    No entries found
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Try a different search or tag
                  </p>
                </>
              ) : (
                <>
                  <div className="text-5xl mb-4">📓</div>
                  <h3 className="font-display text-xl font-bold text-foreground mb-2">
                    Start your journal
                  </h3>
                  <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
                    Reflect on your habits, track your progress, and document
                    your journey to becoming your best self.
                  </p>
                  <Button
                    className="rounded-full shadow-primary"
                    onClick={() => setShowForm(true)}
                  >
                    Write Your First Entry
                  </Button>
                </>
              )}
            </motion.div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {filtered.map((entry, i) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-card border border-border rounded-2xl p-4 group hover:border-primary/30 hover:shadow-card transition-all duration-200"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-foreground truncate">
                          {entry.title}
                        </h3>
                        <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                          <Calendar size={10} />
                          {formatEntryDate(entry.date)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => {
                            setEditEntry(entry);
                            setShowForm(true);
                          }}
                          className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Edit entry"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteEntry(entry)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          aria-label="Delete entry"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Content excerpt */}
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {getExcerpt(entry.content)}
                    </p>

                    {/* Tags */}
                    {entry.tags.length > 0 && (
                      <div className="flex gap-1 mt-3 flex-wrap">
                        {entry.tags.slice(0, 5).map((tag) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="text-xs py-0 px-2 cursor-pointer hover:bg-primary/10 hover:border-primary/30 transition-colors"
                            onClick={() => setSelectedTag(tag)}
                          >
                            #{tag}
                          </Badge>
                        ))}
                        {entry.tags.length > 5 && (
                          <span className="text-xs text-muted-foreground">
                            +{entry.tags.length - 5}
                          </span>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      <EntryForm
        entry={editEntry}
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditEntry(null);
        }}
        onSave={refresh}
      />

      <AlertDialog
        open={!!deleteEntry}
        onOpenChange={() => setDeleteEntry(null)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription>
              "{deleteEntry?.title}" will be permanently deleted. This can't be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground rounded-xl"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
