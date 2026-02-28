import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";

export function LoginScreen() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-[-10%] right-[-10%] w-80 h-80 rounded-full opacity-20"
          style={{
            background:
              "radial-gradient(circle, oklch(var(--primary)) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-[-5%] left-[-10%] w-64 h-64 rounded-full opacity-15"
          style={{
            background:
              "radial-gradient(circle, oklch(var(--warning)) 0%, transparent 70%)",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center gap-8 max-w-sm w-full text-center"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5, ease: "backOut" }}
        >
          <img
            src="/assets/generated/hellohabit-logo.dim_120x120.png"
            alt="HelloHabit"
            className="w-20 h-20 mx-auto mb-2"
          />
        </motion.div>

        <div className="space-y-2">
          <h1 className="font-display text-4xl font-bold text-foreground tracking-tight">
            Hello<span className="text-primary">Habit</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Simple habit tracking, made easy.
          </p>
          <p className="text-muted-foreground/70 text-sm">
            Build habits. Achieve success. Onrise!
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full">
          {[
            { emoji: "✅", text: "Track daily habits & streaks" },
            { emoji: "⏱️", text: "Focus timer with habit logging" },
            { emoji: "📓", text: "Reflective journal & notes" },
            { emoji: "📅", text: "Reminders & schedule" },
          ].map((feature) => (
            <div
              key={feature.text}
              className="flex items-center gap-3 text-left bg-card border border-border rounded-xl px-4 py-3"
            >
              <span className="text-xl">{feature.emoji}</span>
              <span className="text-sm text-foreground/80">{feature.text}</span>
            </div>
          ))}
        </div>

        <Button
          size="lg"
          className="w-full text-base py-6 rounded-2xl font-semibold shadow-primary transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          onClick={login}
          disabled={isLoggingIn}
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Get Started — It's Free"
          )}
        </Button>

        <p className="text-xs text-muted-foreground/60">
          Secure sign-in • Your data stays private
        </p>
      </motion.div>
    </div>
  );
}
