import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { BottomNav, type Tab } from "./components/common/BottomNav";
import { LoginScreen } from "./components/common/LoginScreen";
import { Sidebar } from "./components/common/Sidebar";
import { HabitsTab } from "./components/habits/HabitsTab";
import { JournalTab } from "./components/journal/JournalTab";
import { SettingsTab } from "./components/settings/SettingsTab";
import { TimerTab } from "./components/timer/TimerTab";
import { TodayTab } from "./components/today/TodayTab";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useUserProfile } from "./hooks/useQueries";

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>("today");
  const { data: profile } = useUserProfile();

  // Apply dark mode from profile
  useEffect(() => {
    if (profile?.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [profile?.darkMode]);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar (desktop) */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="flex flex-col flex-1"
          >
            {activeTab === "today" && <TodayTab />}
            {activeTab === "habits" && <HabitsTab />}
            {activeTab === "timer" && <TimerTab />}
            {activeTab === "journal" && <JournalTab />}
            {activeTab === "settings" && <SettingsTab />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom nav (mobile) */}
      <div className="md:hidden">
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.5 }}
          className="flex flex-col items-center gap-3"
        >
          <img
            src="/assets/generated/hellohabit-logo.dim_120x120.png"
            alt=""
            className="w-12 h-12 opacity-70"
          />
          <span className="text-sm text-muted-foreground font-medium">
            Loading HelloHabit...
          </span>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {!identity ? <LoginScreen /> : <AppContent />}
      <Toaster richColors position="top-center" />
    </>
  );
}
