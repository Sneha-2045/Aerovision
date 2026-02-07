import { motion } from 'framer-motion';
import { DroneData } from '@/types/drone';
import { cn } from '@/lib/utils';
import { Gauge, ArrowUp, Compass, Signal } from 'lucide-react';

interface BottomTelemetryStripProps {
  drone: DroneData;
}

export function BottomTelemetryStrip({ drone }: BottomTelemetryStripProps) {
  const telemetryItems = [
    { icon: ArrowUp, label: 'ALT', value: `${drone.altitude.toFixed(1)}m`, unit: '' },
    { icon: Gauge, label: 'SPD', value: `${drone.speed.toFixed(1)}`, unit: 'm/s' },
    { icon: Compass, label: 'HDG', value: `${drone.heading.toFixed(0)}°`, unit: '' },
    { icon: Signal, label: 'SIG', value: `${drone.signalStrength.toFixed(0)}`, unit: '%' },
  ];

  const formatCoord = (val: number, isLat: boolean) => {
    const dir = isLat ? (val >= 0 ? 'N' : 'S') : (val >= 0 ? 'E' : 'W');
    return `${Math.abs(val).toFixed(6)}° ${dir}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="h-16 glass-panel border-t border-border/50 flex items-center justify-between px-6"
    >
      {/* Left: Coordinates */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="telemetry-label">LAT</div>
            <div className="font-mono text-sm text-primary">{formatCoord(drone.position.lat, true)}</div>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="text-center">
            <div className="telemetry-label">LNG</div>
            <div className="font-mono text-sm text-primary">{formatCoord(drone.position.lng, false)}</div>
          </div>
        </div>
      </div>

      {/* Center: Key telemetry values */}
      <div className="flex items-center gap-8">
        {telemetryItems.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <item.icon className="w-4 h-4 text-primary" />
            <div>
              <div className="telemetry-label">{item.label}</div>
              <div className="font-mono text-sm text-foreground">
                {item.value}
                <span className="text-muted-foreground text-xs">{item.unit}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Right: Status indicators */}
      <div className="flex items-center gap-4">
        <div className={cn(
          "px-3 py-1.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider",
          drone.status === 'ACTIVE' && "bg-success/20 text-success",
          drone.status === 'IDLE' && "bg-muted text-muted-foreground",
          drone.status === 'RETURNING' && "bg-warning/20 text-warning",
          drone.status === 'EMERGENCY' && "bg-destructive/20 text-destructive animate-pulse"
        )}>
          {drone.status}
        </div>
        <div className={cn(
          "px-3 py-1.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider",
          drone.navigationMode === 'GPS' && "bg-success/20 text-success",
          drone.navigationMode !== 'GPS' && "bg-warning/20 text-warning"
        )}>
          {drone.navigationMode}
        </div>
      </div>
    </motion.div>
  );
}
