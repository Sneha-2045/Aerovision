import { motion } from 'framer-motion';
import { 
  Battery, 
  Satellite, 
  Navigation, 
  Gauge, 
  Timer, 
  MapPin 
} from 'lucide-react';
import { DroneData } from '@/types/drone';
import { cn } from '@/lib/utils';

interface StatusCardsProps {
  drone: DroneData;
}

export function StatusCards({ drone }: StatusCardsProps) {
  const formatFlightTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const cards: Array<{
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    status: 'normal' | 'warning' | 'critical';
    progress?: number;
  }> = [
    {
      icon: Battery,
      label: 'Battery',
      value: `${drone.battery.toFixed(0)}%`,
      status: drone.battery > 30 ? 'normal' : drone.battery > 15 ? 'warning' : 'critical',
      progress: drone.battery,
    },
    {
      icon: Satellite,
      label: 'GPS Status',
      value: drone.gpsStatus,
      status: drone.gpsStatus === 'CONNECTED' ? 'normal' : drone.gpsStatus === 'DEGRADED' ? 'warning' : 'critical',
    },
    {
      icon: Navigation,
      label: 'Nav Mode',
      value: drone.navigationMode === 'ML_PREDICTED' ? 'ML/AI' : drone.navigationMode,
      status: drone.navigationMode === 'GPS' ? 'normal' : drone.navigationMode === 'ML_PREDICTED' ? 'warning' : 'warning',
    },
    {
      icon: Gauge,
      label: 'Altitude',
      value: `${drone.altitude.toFixed(0)}m`,
      status: 'normal' as const,
    },
    {
      icon: Timer,
      label: 'Flight Time',
      value: formatFlightTime(drone.flightTime),
      status: 'normal' as const,
    },
    {
      icon: MapPin,
      label: 'Distance',
      value: `${drone.distanceFromHome}m`,
      status: drone.distanceFromHome < 1500 ? 'normal' : 'warning',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="grid grid-cols-2 gap-2"
    >
      {cards.map((card, index) => (
        <StatusCard key={card.label} {...card} index={index} />
      ))}
    </motion.div>
  );
}

interface StatusCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  status: 'normal' | 'warning' | 'critical';
  progress?: number;
  index: number;
}

function StatusCard({ icon: Icon, label, value, status, progress, index }: StatusCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={cn(
        "glass-panel rounded-xl p-3 relative overflow-hidden",
        status === 'warning' && "glow-border-warning",
        status === 'critical' && "glow-border-critical"
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <Icon className={cn(
          "w-4 h-4",
          status === 'normal' && "text-primary",
          status === 'warning' && "text-warning",
          status === 'critical' && "text-destructive"
        )} />
        <span className="telemetry-label">{label}</span>
      </div>
      
      <div className={cn(
        "telemetry-value",
        status === 'normal' && "text-foreground",
        status === 'warning' && "text-warning text-glow-warning",
        status === 'critical' && "text-destructive text-glow-critical"
      )}>
        {value}
      </div>

      {/* Progress bar for battery */}
      {progress !== undefined && (
        <div className="mt-2 h-1 bg-secondary rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, delay: 0.5 }}
            className={cn(
              "h-full rounded-full",
              status === 'normal' && "bg-primary",
              status === 'warning' && "bg-warning",
              status === 'critical' && "bg-destructive"
            )}
          />
        </div>
      )}
    </motion.div>
  );
}
