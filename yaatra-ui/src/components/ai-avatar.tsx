import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Minimize2, Maximize2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AIRole } from "@shared/schema";

interface AIAvatarProps {
  role: AIRole;
  isSpeaking?: boolean;
  isThinking?: boolean;
}

const roleAvatars: Record<AIRole, { emoji: string; color: string; name: string }> = {
  travel_companion: { emoji: "", color: "from-amber-400 to-orange-500", name: "Yatri" },
  cultural_expert: { emoji: "", color: "from-purple-400 to-indigo-500", name: "Pandit Ji" },
  spiritual_guide: { emoji: "", color: "from-yellow-300 to-amber-500", name: "Guru" },
  eco_advocate: { emoji: "", color: "from-green-400 to-emerald-500", name: "Prakruti" },
  travel_planner: { emoji: "", color: "from-blue-400 to-cyan-500", name: "Navigator" },
};

export function AIAvatar({ role, isSpeaking = false, isThinking = false }: AIAvatarProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const avatar = roleAvatars[role];

  if (isMinimized) {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-4 right-4 z-50 md:relative md:bottom-auto md:right-auto"
      >
        <Button
          onClick={() => setIsMinimized(false)}
          className={`h-14 w-14 rounded-full bg-gradient-to-br ${avatar.color} shadow-lg`}
          data-testid="button-avatar-expand"
        >
          <span className="text-2xl">{avatar.emoji}</span>
        </Button>
      </motion.div>
    );
  }

  return (
    <Card className="relative overflow-visible border-0 bg-gradient-to-br from-card to-muted/50 p-4">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">{avatar.name}</span>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setIsMuted(!isMuted)}
            data-testid="button-avatar-mute"
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setIsMinimized(true)}
            data-testid="button-avatar-minimize"
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex justify-center">
        <motion.div
          className={`relative flex h-32 w-32 items-center justify-center rounded-2xl bg-gradient-to-br ${avatar.color} shadow-xl`}
          animate={isSpeaking ? { scale: [1, 1.02, 1] } : isThinking ? { rotate: [0, 5, -5, 0] } : {}}
          transition={{ duration: 0.5, repeat: isSpeaking || isThinking ? Infinity : 0 }}
        >
          <span className="text-6xl drop-shadow-lg">{avatar.emoji}</span>
          
          <AnimatePresence>
            {isSpeaking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute -bottom-2 left-1/2 -translate-x-1/2"
              >
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="h-2 w-2 rounded-full bg-white"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 0.5, delay: i * 0.15, repeat: Infinity }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isThinking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute -right-2 -top-2"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="h-5 w-5 text-white" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-sm text-muted-foreground">
          {isThinking ? "Thinking..." : isSpeaking ? "Speaking..." : "Ready to guide you"}
        </p>
      </div>
    </Card>
  );
}
