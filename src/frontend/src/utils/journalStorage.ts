// Journal entries stored in localStorage

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  content: string;
  title: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEY = "hellohabit_journal";

export function getJournalEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as JournalEntry[];
  } catch {
    return [];
  }
}

export function saveJournalEntry(entry: JournalEntry): void {
  const entries = getJournalEntries();
  const idx = entries.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.unshift(entry);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function deleteJournalEntry(id: string): void {
  const entries = getJournalEntries().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ─── Routine Groups ──────────────────────────────────────────────────────────

export interface RoutineGroup {
  id: string;
  name: string;
  emoji: string;
}

const GROUPS_KEY = "hellohabit_groups";

const DEFAULT_GROUPS: RoutineGroup[] = [
  { id: "morning", name: "Morning", emoji: "🌅" },
  { id: "afternoon", name: "Afternoon", emoji: "☀️" },
  { id: "evening", name: "Evening", emoji: "🌙" },
];

export function getRoutineGroups(): RoutineGroup[] {
  try {
    const raw = localStorage.getItem(GROUPS_KEY);
    if (!raw) return DEFAULT_GROUPS;
    return JSON.parse(raw) as RoutineGroup[];
  } catch {
    return DEFAULT_GROUPS;
  }
}

export function saveRoutineGroup(group: RoutineGroup): void {
  const groups = getRoutineGroups();
  const idx = groups.findIndex((g) => g.id === group.id);
  if (idx >= 0) {
    groups[idx] = group;
  } else {
    groups.push(group);
  }
  localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
}

export function deleteRoutineGroup(id: string): void {
  const groups = getRoutineGroups().filter((g) => g.id !== id);
  localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
}
