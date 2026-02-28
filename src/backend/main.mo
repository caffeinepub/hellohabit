import Array "mo:core/Array";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Int "mo:core/Int";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Data Types
  public type Habit = {
    id : Text;
    owner : Principal;
    name : Text;
    emoji : Text;
    category : Text;
    type_ : Text;
    goalFrequency : Nat;
    goalValue : Nat;
    archived : Bool;
    routineGroupId : ?Text;
  };

  public type HabitDTO = {
    name : Text;
    emoji : Text;
    category : Text;
    type_ : Text;
    goalFrequency : Nat;
    goalValue : Nat;
    archived : Bool;
    routineGroupId : ?Text;
  };

  public type ActivityEntry = {
    id : Text;
    owner : Principal;
    habitId : Text;
    date : Time.Time;
    duration : Nat;
    notes : Text;
    tags : [Text];
  };

  public type Reminder = {
    id : Text;
    owner : Principal;
    habitId : Text;
    reminderType : Text;
    time : Time.Time;
    active : Bool;
  };

  public type HabitInput = {
    name : Text;
    emoji : Text;
    category : Text;
    type_ : Text;
    goalFrequency : Nat;
    goalValue : Nat;
    archived : Bool;
    routineGroupId : ?Text;
  };

  // Habit Suggestions
  public type HabitSuggestion = {
    name : Text;
    emoji : Text;
    category : Text;
    type_ : Text;
    description : Text;
  };

  // Profile
  public type UserProfile = {
    displayName : Text;
    darkMode : Bool;
  };

  module Habit {
    public func compare(entry1 : Habit, entry2 : Habit) : Order.Order {
      Text.compare(entry1.id, entry2.id);
    };
  };

  module ActivityEntry {
    public func compare(entry1 : ActivityEntry, entry2 : ActivityEntry) : Order.Order {
      Int.compare(entry1.date, entry2.date);
    };
  };

  module Reminder {
    public func compare(reminder1 : Reminder, reminder2 : Reminder) : Order.Order {
      if (reminder1.habitId < reminder2.habitId) { #greater } else {
        if (reminder1.habitId > reminder2.habitId) { #less } else {
          Text.compare(reminder1.id, reminder2.id);
        };
      };
    };
  };

  let habits = Map.empty<Text, Habit>();
  let activityEntries = Map.empty<Text, ActivityEntry>();
  let reminders = Map.empty<Text, Reminder>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Static Habit Suggestions
  let habitSuggestions : [HabitSuggestion] = [
    {
      name = "drink_water";
      emoji = "💧";
      category = "Health";
      type_ = "positive";
      description = "Stay hydrated throughout the day";
    },
    {
      name = "morning_run";
      emoji = "🏃‍♂️";
      category = "Fitness";
      type_ = "positive";
      description = "Start your day with a brisk run";
    },
    {
      name = "no_late_snacking";
      emoji = "🥦";
      category = "Diet";
      type_ = "negative";
      description = "Avoid eating snacks late at night";
    },
    {
      name = "reading_time";
      emoji = "📚";
      category = "Learning";
      type_ = "positive";
      description = "Dedicate time daily to read books";
    },
    {
      name = "sleep_before_11pm";
      emoji = "🕚";
      category = "Lifestyle";
      type_ = "positive";
      description = "Aim to sleep before 11 PM for better rest";
    },
    {
      name = "screen_time_limit";
      emoji = "📵";
      category = "Productivity";
      type_ = "negative";
      description = "Limit screen time to maintain focus";
    },
    {
      name = "daily_meditation";
      emoji = "🧘";
      category = "Mindfulness";
      type_ = "positive";
      description = "Practice daily meditation for mindfulness";
    },
    {
      name = "no_sugar_drinks";
      emoji = "🥤";
      category = "Health";
      type_ = "negative";
      description = "Avoid sugary drinks for better health";
    },
    {
      name = "gratitude_journaling";
      emoji = "📝";
      category = "Mental Health";
      type_ = "positive";
      description = "Write daily gratitude entries in your journal";
    },
    {
      name = "workout_sessions";
      emoji = "🏋️‍♂️";
      category = "Fitness";
      type_ = "positive";
      description = "Schedule regular workout sessions";
    },
  ];

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Operations
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Habit Operations
  public shared ({ caller }) func createOrEditHabit(id : ?Text, habitDTO : HabitDTO) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create or edit habits");
    };

    let habitId = switch (id) {
      case (?existingId) {
        // Editing existing habit - verify ownership
        switch (habits.get(existingId)) {
          case (null) { Runtime.trap("Habit does not exist") };
          case (?existingHabit) {
            if (existingHabit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Can only edit your own habits");
            };
          };
        };
        existingId;
      };
      case (null) {
        // Creating new habit - generate ID
        habitDTO.name # "_" # caller.toText() # "_" # Time.now().toText();
      };
    };

    let habit : Habit = {
      id = habitId;
      owner = caller;
      name = habitDTO.name;
      emoji = habitDTO.emoji;
      category = habitDTO.category;
      type_ = habitDTO.type_;
      goalFrequency = habitDTO.goalFrequency;
      goalValue = habitDTO.goalValue;
      archived = habitDTO.archived;
      routineGroupId = habitDTO.routineGroupId;
    };

    habits.add(habitId, habit);
  };

  public query ({ caller }) func getAllHabits() : async [Habit] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view habits");
    };

    // Users can only see their own habits, admins can see all
    if (AccessControl.isAdmin(accessControlState, caller)) {
      habits.values().toArray().sort();
    } else {
      habits.values().toArray().filter(func(h : Habit) : Bool { h.owner == caller }).sort();
    };
  };

  public shared ({ caller }) func archiveHabit(habitId : Text, archived : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can archive habits");
    };

    let habit = switch (habits.get(habitId)) {
      case (null) { Runtime.trap("Habit does not exist") };
      case (?habit) { habit };
    };

    if (habit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only archive your own habits");
    };

    if (archived == habit.archived) {
      Runtime.trap("Habit is already " # (if (archived) { "archived" } else { "active" }));
    };

    habits.add(
      habit.id,
      {
        id = habit.id;
        owner = habit.owner;
        name = habit.name;
        emoji = habit.emoji;
        category = habit.category;
        type_ = habit.type_;
        goalFrequency = habit.goalFrequency;
        goalValue = habit.goalValue;
        archived;
        routineGroupId = habit.routineGroupId;
      },
    );
  };

  public shared ({ caller }) func deleteHabit(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete habits");
    };

    let habit = switch (habits.get(id)) {
      case (null) { Runtime.trap("Habit does not exist") };
      case (?habit) { habit };
    };

    if (habit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only delete your own habits");
    };

    habits.remove(id);
  };

  public query ({ caller }) func getHabitById(id : Text) : async ?Habit {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view habits");
    };

    switch (habits.get(id)) {
      case (null) { null };
      case (?habit) {
        if (habit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own habits");
        };
        ?habit;
      };
    };
  };

  public query ({ caller }) func getHabitStats(id : Text) : async Int {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view habit stats");
    };

    switch (habits.get(id)) {
      case (null) { Runtime.trap("Habit does not exist") };
      case (?habit) {
        if (habit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view stats for your own habits");
        };
        100;
      };
    };
  };

  // Activity Entries
  public shared ({ caller }) func logActivity(activity : ActivityEntry) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can log activities");
    };

    switch (habits.get(activity.habitId)) {
      case (null) { Runtime.trap("Habit does not exist") };
      case (?habit) {
        if (habit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only log activities for your own habits");
        };

        let activityWithOwner : ActivityEntry = {
          id = activity.id;
          owner = caller;
          habitId = activity.habitId;
          date = activity.date;
          duration = activity.duration;
          notes = activity.notes;
          tags = activity.tags;
        };

        activityEntries.add(activity.id, activityWithOwner);
      };
    };
  };

  public query ({ caller }) func getActivityEntriesByHabit(habitId : Text) : async [ActivityEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view activity entries");
    };

    switch (habits.get(habitId)) {
      case (null) { Runtime.trap("Habit does not exist") };
      case (?habit) {
        if (habit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view activities for your own habits");
        };

        activityEntries.values().toArray().filter(func(entry : ActivityEntry) : Bool {
          entry.habitId == habitId and (entry.owner == caller or AccessControl.isAdmin(accessControlState, caller))
        }).sort();
      };
    };
  };

  // Reminders
  public shared ({ caller }) func addReminder(reminder : Reminder) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add reminders");
    };

    switch (habits.get(reminder.habitId)) {
      case (null) { Runtime.trap("Habit does not exist") };
      case (?habit) {
        if (habit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only add reminders for your own habits");
        };

        let reminderWithOwner : Reminder = {
          id = reminder.id;
          owner = caller;
          habitId = reminder.habitId;
          reminderType = reminder.reminderType;
          time = reminder.time;
          active = reminder.active;
        };

        reminders.add(reminder.id, reminderWithOwner);
      };
    };
  };

  public query ({ caller }) func getRemindersByHabit(habitId : Text) : async [Reminder] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reminders");
    };

    switch (habits.get(habitId)) {
      case (null) { Runtime.trap("Habit does not exist") };
      case (?habit) {
        if (habit.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view reminders for your own habits");
        };

        reminders.values().toArray().filter(func(reminder : Reminder) : Bool {
          reminder.habitId == habitId and (reminder.owner == caller or AccessControl.isAdmin(accessControlState, caller))
        }).sort();
      };
    };
  };

  // Habit Suggestions - Public, no authentication required
  public query ({ caller }) func getHabitSuggestions() : async [HabitSuggestion] {
    habitSuggestions;
  };
};
