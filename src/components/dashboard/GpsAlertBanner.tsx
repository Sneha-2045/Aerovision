import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Radio, Navigation } from 'lucide-react';

interface GpsAlertBannerProps {
  visible: boolean;
}

export function GpsAlertBanner({ visible }: GpsAlertBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="absolute top-16 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="glass-panel glow-border-critical rounded-2xl px-6 py-4 flex items-center gap-4 max-w-xl">
            {/* Animated warning icon */}
            <div className="relative">
              <div className="absolute inset-0 bg-destructive/30 rounded-full animate-ping" />
              <div className="relative w-12 h-12 bg-destructive/20 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
            </div>

            {/* Alert content */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Radio className="w-4 h-4 text-destructive animate-pulse" />
                <span className="text-sm font-bold text-destructive uppercase tracking-wider">
                  GPS Signal Lost
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Switching to{' '}
                <span className="text-warning font-semibold">Vision-Inertial Navigation</span>
                {' '}mode. Position accuracy may be reduced.
              </p>
            </div>

            {/* Mode indicator */}
            <div className="flex flex-col items-center gap-1 px-4 py-2 bg-warning/10 rounded-xl border border-warning/30">
              <Navigation className="w-5 h-5 text-warning" />
              <span className="text-[10px] uppercase tracking-widest text-warning font-semibold">
                Vision
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
