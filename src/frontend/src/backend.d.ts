import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Reminder {
    id: string;
    active: boolean;
    owner: Principal;
    time: Time;
    habitId: string;
    reminderType: string;
}
export interface HabitDTO {
    name: string;
    type: string;
    goalValue: bigint;
    emoji: string;
    category: string;
    routineGroupId?: string;
    goalFrequency: bigint;
    archived: boolean;
}
export interface Habit {
    id: string;
    owner: Principal;
    name: string;
    type: string;
    goalValue: bigint;
    emoji: string;
    category: string;
    routineGroupId?: string;
    goalFrequency: bigint;
    archived: boolean;
}
export interface ActivityEntry {
    id: string;
    duration: bigint;
    owner: Principal;
    date: Time;
    tags: Array<string>;
    habitId: string;
    notes: string;
}
export interface UserProfile {
    displayName: string;
    darkMode: boolean;
}
export interface HabitSuggestion {
    name: string;
    type: string;
    description: string;
    emoji: string;
    category: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addReminder(reminder: Reminder): Promise<void>;
    archiveHabit(habitId: string, archived: boolean): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrEditHabit(id: string | null, habitDTO: HabitDTO): Promise<void>;
    deleteHabit(id: string): Promise<void>;
    getActivityEntriesByHabit(habitId: string): Promise<Array<ActivityEntry>>;
    getAllHabits(): Promise<Array<Habit>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getHabitById(id: string): Promise<Habit | null>;
    getHabitStats(id: string): Promise<bigint>;
    getHabitSuggestions(): Promise<Array<HabitSuggestion>>;
    getRemindersByHabit(habitId: string): Promise<Array<Reminder>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    logActivity(activity: ActivityEntry): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
