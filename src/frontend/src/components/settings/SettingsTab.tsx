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
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Loader2, LogOut, Plus, Trash2, User } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useSaveUserProfile, useUserProfile } from "../../hooks/useQueries";
import {
  type RoutineGroup,
  deleteRoutineGroup,
  getRoutineGroups,
  saveRoutineGroup,
} from "../../utils/journalStorage";
import { PageHeader } from "../common/PageHeader";

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <div className="text-sm font-medium text-foreground">{label}</div>
        {description && (
          <div className="text-xs text-muted-foreground mt-0.5">
            {description}
          </div>
        )}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

interface GroupFormProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
}

function GroupForm({ open, onClose, onSave }: GroupFormProps) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("⭐");
  const EMOJIS = ["🌅", "☀️", "🌙", "⭐", "🌿", "💪", "🎯", "📚", "🧘", "🏃"];

  const handleSave = () => {
    if (!name.trim()) {
      toast.error("Please enter a group name");
      return;
    }
    saveRoutineGroup({
      id: crypto.randomUUID(),
      name: name.trim(),
      emoji,
    });
    toast.success(`"${name}" group created!`);
    setName("");
    onSave();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display">New Routine Group</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Emoji</Label>
            <div className="flex gap-1.5 flex-wrap">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`w-9 h-9 text-xl rounded-xl flex items-center justify-center transition-all ${
                    emoji === e
                      ? "bg-primary/20 ring-2 ring-primary"
                      : "bg-muted hover:bg-accent"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <Label>Group Name</Label>
            <Input
              placeholder="e.g. Morning Routine"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1 shadow-primary" onClick={handleSave}>
            Create Group
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SettingsTab() {
  const { identity, clear } = useInternetIdentity();
  const { data: profile, isLoading } = useUserProfile();
  const { mutateAsync: saveProfile, isPending } = useSaveUserProfile();

  const [displayName, setDisplayName] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [routineGroups, setRoutineGroups] =
    useState<RoutineGroup[]>(getRoutineGroups);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [deleteGroupId, setDeleteGroupId] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setDarkMode(profile.darkMode);
      // Apply dark mode
      if (profile.darkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [profile]);

  const handleDarkModeToggle = async (enabled: boolean) => {
    setDarkMode(enabled);
    if (enabled) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    // Auto-save dark mode preference
    try {
      await saveProfile({
        displayName: displayName || "Friend",
        darkMode: enabled,
      });
    } catch {
      // Silently fail for auto-save
    }
  };

  const handleSave = async () => {
    try {
      await saveProfile({
        displayName: displayName.trim() || "Friend",
        darkMode,
      });
      toast.success("Profile saved!");
    } catch {
      toast.error("Failed to save profile");
    }
  };

  const handleDeleteGroup = () => {
    if (!deleteGroupId) return;
    deleteRoutineGroup(deleteGroupId);
    setRoutineGroups(getRoutineGroups());
    setDeleteGroupId(null);
    toast.success("Group deleted");
  };

  const refreshGroups = () => {
    setRoutineGroups(getRoutineGroups());
  };

  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}...${principal.slice(-5)}`
    : null;

  return (
    <>
      <PageHeader title="Settings" />

      <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
        <div className="max-w-2xl mx-auto px-4 py-4 space-y-1">
          {/* Profile section */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-2xl overflow-hidden mb-4"
          >
            <div className="px-4 py-3 border-b border-border">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <User size={12} />
                Profile
              </h2>
            </div>
            <div className="px-4 divide-y divide-border/50">
              {identity && (
                <SettingRow
                  label="Account"
                  description={shortPrincipal ?? undefined}
                >
                  <Badge
                    variant="outline"
                    className="text-xs text-success border-success/30"
                  >
                    Connected
                  </Badge>
                </SettingRow>
              )}
              <div className="py-3.5 space-y-2">
                <Label>Display Name</Label>
                {isLoading ? (
                  <div className="h-9 bg-muted rounded-xl animate-pulse" />
                ) : (
                  <Input
                    placeholder="Your name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="rounded-xl"
                  />
                )}
              </div>
              <div className="py-2">
                <Button
                  className="w-full rounded-xl shadow-primary"
                  onClick={handleSave}
                  disabled={isPending || isLoading}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Profile"
                  )}
                </Button>
              </div>
            </div>
          </motion.section>

          {/* Appearance */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-card border border-border rounded-2xl overflow-hidden mb-4"
          >
            <div className="px-4 py-3 border-b border-border">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Appearance
              </h2>
            </div>
            <div className="px-4 divide-y divide-border/50">
              <SettingRow
                label="Dark Mode"
                description="Easier on the eyes at night"
              >
                <Switch
                  checked={darkMode}
                  onCheckedChange={handleDarkModeToggle}
                />
              </SettingRow>
            </div>
          </motion.section>

          {/* Routine Groups */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-2xl overflow-hidden mb-4"
          >
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Routine Groups
              </h2>
              <button
                type="button"
                onClick={() => setShowGroupForm(true)}
                className="text-primary hover:text-primary/80 transition-colors"
                aria-label="Add group"
              >
                <Plus size={16} />
              </button>
            </div>
            <div className="px-4 py-3 space-y-2">
              {routineGroups.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No groups yet
                </p>
              ) : (
                routineGroups.map((group) => (
                  <div
                    key={group.id}
                    className="flex items-center gap-3 py-1.5"
                  >
                    <span className="text-lg">{group.emoji}</span>
                    <span className="flex-1 text-sm font-medium text-foreground">
                      {group.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDeleteGroupId(group.id)}
                      className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Delete group"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.section>

          {/* About */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card border border-border rounded-2xl overflow-hidden mb-4"
          >
            <div className="px-4 py-3 border-b border-border">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                About HelloHabit
              </h2>
            </div>
            <div className="px-4 divide-y divide-border/50">
              <SettingRow label="Version">
                <span className="text-sm text-muted-foreground">1.0.0</span>
              </SettingRow>
              <SettingRow label="Habit Tracker">
                <span className="text-xs text-muted-foreground">
                  Streaks, goals & timers
                </span>
              </SettingRow>
              <SettingRow label="Journal">
                <span className="text-xs text-muted-foreground">
                  Rich notes & reflection
                </span>
              </SettingRow>
              <SettingRow label="Schedule">
                <span className="text-xs text-muted-foreground">
                  Smart reminders
                </span>
              </SettingRow>
            </div>
          </motion.section>

          {/* Logout */}
          {identity && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Button
                variant="outline"
                className="w-full rounded-2xl border-destructive/30 text-destructive hover:bg-destructive/10"
                onClick={() => setShowLogoutConfirm(true)}
              >
                <LogOut size={14} className="mr-2" />
                Sign Out
              </Button>
            </motion.div>
          )}

          {/* Footer */}
          <div className="text-center pt-4 pb-2">
            <p className="text-xs text-muted-foreground/50">
              © {new Date().getFullYear()} HelloHabit. Built with ❤️{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-muted-foreground transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </main>

      <GroupForm
        open={showGroupForm}
        onClose={() => setShowGroupForm(false)}
        onSave={refreshGroups}
      />

      <AlertDialog
        open={!!deleteGroupId}
        onOpenChange={() => setDeleteGroupId(null)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this group?</AlertDialogTitle>
            <AlertDialogDescription>
              The group will be removed. Habits in this group won't be deleted
              but will no longer be grouped.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteGroup}
              className="bg-destructive text-destructive-foreground rounded-xl"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out?</AlertDialogTitle>
            <AlertDialogDescription>
              You'll need to sign in again to access your habits and data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Stay</AlertDialogCancel>
            <AlertDialogAction
              onClick={clear}
              className="bg-destructive text-destructive-foreground rounded-xl"
            >
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
