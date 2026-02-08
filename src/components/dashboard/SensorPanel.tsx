import { motion } from 'framer-motion';
import { 
  Eye, 
  Wind, 
  Thermometer, 
  Cpu, 
  ShieldCheck, 
  AlertTriangle,
  Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SensorPanelProps {
  gpsJammed: boolean;
}

export function SensorPanel({ gpsJammed }: SensorPanelProps) {
  const sensors: Array<{
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    status: 'normal' | 'warning' | 'critical' | 'active' | 'standby';
    value: string;
    detail: string;
  }> = [
    { 
      icon: Eye, 
      label: 'Vision System', 
      status: gpsJammed ? 'active' : 'standby',
      value: gpsJammed ? '98%' : 'Standby',
      detail: 'Confidence'
    },
    { 
      icon: Brain, 
      label: 'ML/AI Navigation', 
      status: gpsJammed ? 'active' : 'standby',
      value: gpsJammed ? 'Active' : 'Standby',
      detail: gpsJammed ? 'Object Detection' : 'GPS Mode'
    },
    { 
      icon: Wind, 
      label: 'Wind Estimate', 
      status: 'normal' as const,
      value: '12 kts',
      detail: 'NE Direction'
    },
    { 
      icon: Thermometer, 
      label: 'Temp / IMU', 
      status: 'normal' as const,
      value: '42°C',
      detail: 'Nominal'
    },
    { 
      icon: Cpu, 
      label: 'Processor', 
      status: 'normal' as const,
      value: '34%',
      detail: 'Load'
    },
    { 
      icon: ShieldCheck, 
      label: 'Obstacle Detect', 
      status: 'normal' as const,
      value: 'Clear',
      detail: 'All Sectors'
    },
    { 
      icon: AlertTriangle, 
      label: 'Anomaly', 
      status: gpsJammed ? 'warning' : 'normal',
      value: gpsJammed ? 'GPS Loss' : 'None',
      detail: gpsJammed ? 'Vision Active' : 'Monitoring'
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="glass-panel rounded-2xl p-4"
    >
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
        Sensor Intelligence
      </h3>

      <div className="space-y-3">
        {sensors.map((sensor, index) => (
          <SensorItem key={sensor.label} {...sensor} index={index} />
        ))}
      </div>
    </motion.div>
  );
}

interface SensorItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  status: 'normal' | 'warning' | 'critical' | 'active' | 'standby';
  value: string;
  detail: string;
  index: number;
}

function SensorItem({ icon: Icon, label, status, value, detail, index }: SensorItemProps) {
  const getStatusStyles = () => {
    switch (status) {
      case 'normal':
        return { dot: 'bg-success', text: 'text-success', badge: 'NORMAL' };
      case 'warning':
        return { dot: 'bg-warning animate-pulse', text: 'text-warning', badge: 'WARNING' };
      case 'critical':
        return { dot: 'bg-destructive animate-pulse', text: 'text-destructive', badge: 'CRITICAL' };
      case 'active':
        return { dot: 'bg-primary animate-pulse', text: 'text-primary', badge: 'ACTIVE' };
      case 'standby':
        return { dot: 'bg-muted-foreground', text: 'text-muted-foreground', badge: 'STANDBY' };
    }
  };

  const styles = getStatusStyles();

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
    >
      <div className="flex items-center gap-3">
        <Icon className={cn("w-4 h-4", styles.text)} />
        <div>
          <div className="text-xs font-medium text-foreground">{label}</div>
          <div className="text-[10px] text-muted-foreground">{detail}</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className={cn("text-xs font-mono font-semibold", styles.text)}>
          {value}
        </span>
        <div className={cn("w-2 h-2 rounded-full", styles.dot)} />
      </div>
    </motion.div>
  );
}
