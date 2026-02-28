import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActivityEntry,
  Habit,
  HabitDTO,
  HabitSuggestion,
  Reminder,
  UserProfile,
} from "../backend.d";
import { useActor } from "./useActor";

// ─── Habits ───────────────────────────────────────────────────────────────────

export function useHabits() {
  const { actor, isFetching } = useActor();
  return useQuery<Habit[]>({
    queryKey: ["habits"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllHabits();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useHabitSuggestions() {
  const { actor, isFetching } = useActor();
  return useQuery<HabitSuggestion[]>({
    queryKey: ["habitSuggestions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHabitSuggestions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useHabitStats(habitId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["habitStats", habitId],
    queryFn: async () => {
      if (!actor) return 0n;
      return actor.getHabitStats(habitId);
    },
    enabled: !!actor && !isFetching && !!habitId,
  });
}

export function useActivityEntries(habitId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<ActivityEntry[]>({
    queryKey: ["activityEntries", habitId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActivityEntriesByHabit(habitId);
    },
    enabled: !!actor && !isFetching && !!habitId,
  });
}

export function useReminders(habitId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Reminder[]>({
    queryKey: ["reminders", habitId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRemindersByHabit(habitId);
    },
    enabled: !!actor && !isFetching && !!habitId,
  });
}

// ─── User Profile ────────────────────────────────────────────────────────────

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Mutations ───────────────────────────────────────────────────────────────

export function useCreateOrEditHabit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      habitDTO,
    }: {
      id: string | null;
      habitDTO: HabitDTO;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.createOrEditHabit(id, habitDTO);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["habits"] });
    },
  });
}

export function useDeleteHabit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (habitId: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteHabit(habitId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["habits"] });
    },
  });
}

export function useArchiveHabit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      habitId,
      archived,
    }: {
      habitId: string;
      archived: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.archiveHabit(habitId, archived);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["habits"] });
    },
  });
}

export function useLogActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (activity: ActivityEntry) => {
      if (!actor) throw new Error("Not connected");
      await actor.logActivity(activity);
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["activityEntries", variables.habitId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["habitStats", variables.habitId],
      });
    },
  });
}

export function useAddReminder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reminder: Reminder) => {
      if (!actor) throw new Error("Not connected");
      await actor.addReminder(reminder);
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["reminders", variables.habitId],
      });
    },
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}
