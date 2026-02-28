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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Link, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useHabits, useLogActivity } from "../../hooks/useQueries";
import { dateToNs, formatTime } from "../../utils/habitUtils";
import { PageHeader } from "../common/PageHeader";

type Mode = "stopwatch" | "countdown";

export function TimerTab() {
  const { identity } = useInternetIdentity();
  const { data: habits = [] } = useHabits();
  const { mutateAsync: logActivity } = useLogActivity();

  const [mode, setMode] = useState<Mode>("stopwatch");
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [countdownTarget, setCountdownTarget] = useState(25 * 60); // 25 min Pomodoro
  const [linkedHabitId, setLinkedHabitId] = useState<string>("");
  const [showLogDialog, setShowLogDialog] = useState(false);
  const [logNotes, setLogNotes] = useState("");
  const [logTags, setLogTags] = useState("");
  const [elapsedAtStop, setElapsedAtStop] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activeHabits = habits.filter((h) => !h.archived);
  const linkedHabit = activeHabits.find((h) => h.id === linkedHabitId);

  const displaySeconds =
    mode === "stopwatch" ? seconds : Math.max(0, countdownTarget - seconds);

  const isFinished =
    mode === "countdown" && displaySeconds === 0 && seconds > 0;

  const startTimer = useCallback(() => {
    if (isFinished) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setSeconds((prev) => {
        if (mode === "countdown" && prev >= countdownTarget) {
          setIsRunning(false);
          clearInterval(intervalRef.current!);
          toast.success("⏰ Timer complete! Great work!");
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  }, [mode, countdownTarget, isFinished]);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, []);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSeconds(0);
  }, []);

  const handleStop = useCallback(() => {
    pauseTimer();
    setElapsedAtStop(seconds);
    if (linkedHabit) {
      setShowLogDialog(true);
    }
  }, [pauseTimer, seconds, linkedHabit]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Reset when mode changes
  useEffect(() => {
    resetTimer();
  }, [resetTimer]);

  const handleLog = async () => {
    if (!identity || !linkedHabit) return;
    const duration = BigInt(elapsedAtStop);
    const tags = logTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await logActivity({
        id: crypto.randomUUID(),
        habitId: linkedHabit.id,
        owner: identity.getPrincipal(),
        date: dateToNs(new Date()),
        duration,
        notes: logNotes,
        tags,
      });
      toast.success(
        `Logged ${formatTime(elapsedAtStop)} to ${linkedHabit.name}! 🎯`,
      );
      setShowLogDialog(false);
      setLogNotes("");
      setLogTags("");
      resetTimer();
    } catch {
      toast.error("Failed to log activity");
    }
  };

  const progressPct =
    mode === "countdown" && countdownTarget > 0
      ? Math.min(100, (seconds / countdownTarget) * 100)
      : 0;

  return (
    <>
      <PageHeader title="Focus Timer" subtitle="Stay in the zone" />

      <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
        <div className="max-w-sm mx-auto px-4 py-6 space-y-6">
          {/* Mode Toggle */}
          <div className="flex gap-1 bg-muted rounded-xl p-1">
            {(["stopwatch", "countdown"] as Mode[]).map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setMode(m)}
                disabled={isRunning}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                  mode === m
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "stopwatch" ? "⏱ Stopwatch" : "⏳ Countdown"}
              </button>
            ))}
          </div>

          {/* Countdown settings */}
          <AnimatePresence>
            {mode === "countdown" && !isRunning && seconds === 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3"
              >
                <div>
                  <Label className="text-xs mb-2 block">
                    Duration: {Math.floor(countdownTarget / 60)} min
                  </Label>
                  <Slider
                    min={1}
                    max={120}
                    step={1}
                    value={[countdownTarget / 60]}
                    onValueChange={([v]) => setCountdownTarget(v * 60)}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>1 min</span>
                    <span>2 hrs</span>
                  </div>
                </div>
                {/* Quick presets */}
                <div className="flex gap-2 flex-wrap">
                  {[5, 10, 15, 25, 30, 45, 60].map((min) => (
                    <button
                      type="button"
                      key={min}
                      onClick={() => setCountdownTarget(min * 60)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        countdownTarget === min * 60
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-accent"
                      }`}
                    >
                      {min}m
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Timer Display */}
          <div className="relative flex items-center justify-center">
            {mode === "countdown" && (
              <svg
                aria-hidden="true"
                className="absolute w-56 h-56 -rotate-90"
                viewBox="0 0 200 200"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="90"
                  fill="none"
                  stroke="oklch(var(--border))"
                  strokeWidth="6"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="90"
                  fill="none"
                  stroke="oklch(var(--primary))"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 90}`}
                  strokeDashoffset={`${2 * Math.PI * 90 * (1 - progressPct / 100)}`}
                  className="transition-all duration-1000"
                />
              </svg>
            )}
            <motion.div
              key={Math.floor(displaySeconds / 60)}
              initial={{ opacity: 0.7, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center z-10"
            >
              <div
                className={`font-display font-bold tracking-tight leading-none ${
                  displaySeconds >= 3600 ? "text-5xl" : "text-7xl"
                } ${
                  isFinished
                    ? "text-success"
                    : isRunning
                      ? "text-foreground"
                      : "text-muted-foreground"
                }`}
              >
                {formatTime(displaySeconds)}
              </div>
              {mode === "countdown" && seconds === 0 && (
                <p className="text-xs text-muted-foreground mt-2">
                  {Math.floor(countdownTarget / 60)} minute session
                </p>
              )}
              {isRunning && (
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
                  className="text-xs text-primary mt-2 font-medium"
                >
                  {linkedHabit
                    ? `Tracking: ${linkedHabit.emoji} ${linkedHabit.name}`
                    : "Focus mode active"}
                </motion.div>
              )}
              {isFinished && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm font-medium text-success mt-2"
                >
                  🎉 Session complete!
                </motion.p>
              )}
            </motion.div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="lg"
              className="rounded-full w-14 h-14"
              onClick={resetTimer}
              disabled={seconds === 0 && !isRunning}
            >
              <RotateCcw size={18} />
            </Button>

            <Button
              size="lg"
              className="rounded-full w-20 h-20 text-lg shadow-primary"
              onClick={isRunning ? handleStop : startTimer}
              disabled={isFinished}
            >
              {isRunning ? (
                <Pause size={24} fill="currentColor" />
              ) : (
                <Play size={24} fill="currentColor" className="ml-1" />
              )}
            </Button>

            <div className="w-14 h-14 flex items-center justify-center">
              <Timer
                size={18}
                className={`${isRunning ? "text-primary animate-pulse" : "text-muted-foreground"}`}
              />
            </div>
          </div>

          {/* Link to habit */}
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Link size={14} className="text-primary" />
              Link to Habit
            </div>
            <Select
              value={linkedHabitId || "none"}
              onValueChange={(v) => setLinkedHabitId(v === "none" ? "" : v)}
            >
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select a habit (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No habit</SelectItem>
                {activeHabits.map((h) => (
                  <SelectItem key={h.id} value={h.id}>
                    {h.emoji} {h.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {linkedHabit && (
              <p className="text-xs text-muted-foreground">
                When you stop the timer, you'll be prompted to log this
                activity.
              </p>
            )}
          </div>

          {/* Manual log button */}
          {linkedHabit && !isRunning && seconds > 0 && (
            <Button
              variant="outline"
              className="w-full rounded-xl"
              onClick={() => {
                setElapsedAtStop(seconds);
                setShowLogDialog(true);
              }}
            >
              Log Activity ({formatTime(seconds)})
            </Button>
          )}
        </div>
      </main>

      {/* Log Activity Dialog */}
      <Dialog open={showLogDialog} onOpenChange={setShowLogDialog}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              Log Activity{" "}
              {linkedHabit
                ? `for ${linkedHabit.emoji} ${linkedHabit.name}`
                : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="bg-primary/8 rounded-xl px-4 py-3 text-center">
              <div className="font-display text-3xl font-bold text-primary">
                {formatTime(elapsedAtStop)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Time tracked
              </div>
            </div>
            <div className="space-y-1">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="How did it go? Any reflections..."
                value={logNotes}
                onChange={(e) => setLogNotes(e.target.value)}
                className="rounded-xl resize-none"
                rows={3}
              />
            </div>
            <div className="space-y-1">
              <Label>Tags (comma-separated)</Label>
              <Input
                placeholder="e.g. morning, outdoor, great"
                value={logTags}
                onChange={(e) => setLogTags(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowLogDialog(false)}
            >
              Skip
            </Button>
            <Button className="flex-1 shadow-primary" onClick={handleLog}>
              Log It! 🎯
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
