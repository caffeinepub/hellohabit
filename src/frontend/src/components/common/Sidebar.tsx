import { BookOpen, Home, ListChecks, Settings, Timer } from "lucide-react";
import { motion } from "motion/react";
import type { Tab } from "./BottomNav";

const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "today", label: "Today", icon: <Home size={18} /> },
  { id: "habits", label: "Habits", icon: <ListChecks size={18} /> },
  { id: "timer", label: "Timer", icon: <Timer size={18} /> },
  { id: "journal", label: "Journal", icon: <BookOpen size={18} /> },
  { id: "settings", label: "Settings", icon: <Settings size={18} /> },
];

interface SidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="hidden md:flex flex-col w-60 min-h-screen bg-sidebar border-r border-sidebar-border sticky top-0 p-4 gap-1">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-3 py-3 mb-4">
        <img
          src="/assets/generated/hellohabit-logo.dim_120x120.png"
          alt=""
          className="w-8 h-8"
        />
        <span className="font-display text-xl font-bold">
          Hello<span className="text-primary">Habit</span>
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-left"
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebarActive"
                  className="absolute inset-0 bg-sidebar-primary/10 rounded-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span
                className={`relative z-10 transition-colors duration-150 ${
                  isActive
                    ? "text-sidebar-primary"
                    : "text-sidebar-foreground/60"
                }`}
              >
                {item.icon}
              </span>
              <span
                className={`relative z-10 transition-colors duration-150 ${
                  isActive
                    ? "text-sidebar-primary font-semibold"
                    : "text-sidebar-foreground/70"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto px-3 pb-2">
        <p className="text-xs text-sidebar-foreground/40">
          © {new Date().getFullYear()} HelloHabit
        </p>
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-sidebar-foreground/30 hover:text-sidebar-foreground/60 transition-colors"
        >
          Built with ❤️ caffeine.ai
        </a>
      </div>
    </aside>
  );
}
