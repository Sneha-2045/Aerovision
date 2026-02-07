import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  Home, 
  Square, 
  AlertOctagon,
  Navigation
} from 'lucide-react';
import { DroneData } from '@/types/drone';
import { cn } from '@/lib/utils';

interface MissionControlProps {
  drone: DroneData;
  onCommand: (command: string, droneId: string) => void;
}

const commands = [
  { id: 'START', label: 'Start Mission', icon: Play, variant: 'primary' as const },
  { id: 'PAUSE', label: 'Pause', icon: Pause, variant: 'warning' as const },
  { id: 'RTH', label: 'Return Home', icon: Home, variant: 'primary' as const },
  { id: 'HOVER', label: 'Hover', icon: Navigation, variant: 'primary' as const },
  { id: 'ABORT', label: 'Emergency Abort', icon: AlertOctagon, variant: 'danger' as const },
];

export function MissionControl({ drone, onCommand }: MissionControlProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="glass-panel rounded-2xl p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Mission Control
        </h3>
        <div className={cn(
          "px-2 py-1 rounded-md text-xs font-mono font-bold uppercase",
          drone.status === 'ACTIVE' && "bg-success/20 text-success",
          drone.status === 'IDLE' && "bg-muted text-muted-foreground",
          drone.status === 'RETURNING' && "bg-warning/20 text-warning",
          drone.status === 'EMERGENCY' && "bg-destructive/20 text-destructive animate-pulse"
        )}>
          {drone.status}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {commands.slice(0, 4).map((cmd) => (
          <CommandButton
            key={cmd.id}
            {...cmd}
            onClick={() => onCommand(cmd.id, drone.id)}
          />
        ))}
      </div>

      {/* Emergency abort - full width */}
      <div className="mt-2">
        <CommandButton
          {...commands[4]}
          fullWidth
          onClick={() => onCommand('ABORT', drone.id)}
        />
      </div>
    </motion.div>
  );
}

interface CommandButtonProps {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  variant: 'primary' | 'warning' | 'danger';
  onClick: () => void;
  fullWidth?: boolean;
}

function CommandButton({ label, icon: Icon, variant, onClick, fullWidth }: CommandButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "relative overflow-hidden group",
        "flex items-center justify-center gap-2 px-3 py-3 rounded-xl",
        "font-semibold text-xs uppercase tracking-wide",
        "transition-all duration-300",
        "border",
        fullWidth && "col-span-2",
        variant === 'primary' && "command-btn-primary",
        variant === 'warning' && "command-btn-warning",
        variant === 'danger' && "command-btn-danger"
      )}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
      
      {/* Hover effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
    </motion.button>
  );
}
