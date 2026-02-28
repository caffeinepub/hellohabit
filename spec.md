# HelloHabit

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add

**Habit Tracker**
- Create, edit, delete custom habits with name, icon/emoji, category, type (good/bad), and goal frequency (daily/weekly/monthly/yearly)
- Log activity entries for any date (past or current) with optional notes and duration
- Streak tracking (current streak, longest streak, total completions)
- Statistics per habit: completion rate, history heatmap/calendar, records
- Bad habit mode: track duration since last occurrence, celebrate milestones
- Routine groups: organize habits into named groups (Morning, Evening, Work, etc.)
- Habit suggestions library with categories (fitness, health, productivity, wellness)

**Focus Timer**
- Stopwatch mode (count up) and countdown timer mode
- Timer can be linked to a specific habit
- Visual display of elapsed/remaining time
- Start, pause, reset controls
- On countdown completion, auto-log activity entry for linked habit

**Journal**
- Rich text journal entries linked to habit activity logs or standalone
- Search journal entries by text
- Labels/tags on entries for filtering
- Centralized view showing habit activity alongside journal notes

**Schedule / Reminders**
- Reminders per habit: one-time, daily, weekly, or monthly
- Multiple reminders per habit
- Calendar view (daily/weekly/monthly) showing scheduled reminders and logged activities
- In-app reminder display (no email/push; UI-based schedule)

**Settings & Platform**
- Dark mode toggle
- User profile/account settings
- Sample habits seeded for new users

### Modify
- None (new project)

### Remove
- None (new project)

## Implementation Plan

**Backend (Motoko)**
1. User data model: profile, preferences (dark mode, etc.)
2. Habit model: id, userId, name, emoji, category, type (good/bad), goalFrequency, goalValue, goalUnit, routineGroup, createdAt
3. ActivityEntry model: id, habitId, userId, date, durationSeconds, notes, tags
4. Reminder model: id, habitId, userId, type (one-time/daily/weekly/monthly), time, dayOfWeek, dayOfMonth, label
5. JournalEntry model: id, userId, activityEntryId (optional), date, content (rich text), tags
6. RoutineGroup model: id, userId, name, habitIds
7. CRUD APIs for all models
8. Streak computation: query entries by habitId, compute current/longest streak
9. Stats queries: completion rate by period, total count
10. Habit suggestions: static list of suggested habits by category
11. Bad habit tracking: last occurrence date, compute duration since last

**Frontend**
1. Navigation: bottom tab bar or sidebar — Habits, Timer, Journal, Schedule, Settings
2. Habits screen: habit list grouped by routine, check-off today, streak badges
3. Habit detail screen: stats, heatmap, activity log, reminders, edit
4. Add/Edit habit flow: name, emoji picker, category, type, goal, routine group
5. Habit suggestions modal/screen
6. Timer screen: stopwatch/countdown, habit link selector, completion action
7. Journal screen: entry list with search + tag filter, entry editor (rich text)
8. Schedule screen: calendar (daily/weekly/monthly), reminder list, add reminder
9. Settings screen: dark mode, profile
10. Seed sample habits for new users
