import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Wifi, 
  Battery, 
  Satellite, 
  Radio, 
  Clock, 
  Shield,
  ChevronDown
} from 'lucide-react';
import { DroneData } from '@/types/drone';
import { cn } from '@/lib/utils';

interface TopStatusBarProps {
  drones: DroneData[];
  selectedDrone: DroneData;
  selectedDroneId: string;
  onSelectDrone: (id: string) => void;
}

export function TopStatusBar({ 
  drones, 
  selectedDrone, 
  selectedDroneId, 
  onSelectDrone 
}: TopStatusBarProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="h-14 glass-panel border-b border-border/50 flex items-center justify-between px-4"
    >
      {/* Left: Brand + Fleet Selector */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold tracking-tight">
            <span className="text-primary text-glow">AERO</span>
            <span className="text-foreground">VISION</span>
          </h1>
          <div className="h-4 w-px bg-border" />
          <span className="text-xs text-muted-foreground uppercase tracking-widest">Control</span>
        </div>

        {/* Fleet Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/50 border border-border/50 hover:bg-secondary transition-colors"
          >
            <div className={cn(
              "w-2 h-2 rounded-full",
              selectedDrone.status === 'ACTIVE' ? 'status-dot-active' : 
              selectedDrone.status === 'RETURNING' ? 'status-dot-warning' : 
              'bg-muted-foreground'
            )} />
            <span className="text-sm font-medium">{selectedDrone.name}</span>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </button>

          {showDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 mt-2 w-48 glass-panel rounded-xl border border-border/50 py-1 z-50"
            >
              {drones.map(drone => (
                <button
                  key={drone.id}
                  onClick={() => {
                    onSelectDrone(drone.id);
                    setShowDropdown(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 hover:bg-secondary/50 transition-colors",
                    drone.id === selectedDroneId && "bg-primary/10"
                  )}
                >
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    drone.status === 'ACTIVE' ? 'status-dot-active' : 
                    drone.status === 'RETURNING' ? 'status-dot-warning' : 
                    drone.status === 'EMERGENCY' ? 'status-dot-critical' :
                    'bg-muted-foreground'
                  )} />
                  <span className="text-sm">{drone.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {drone.battery.toFixed(0)}%
                  </span>
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Center: Quick Stats */}
      <div className="hidden lg:flex items-center gap-6">
        <StatusItem 
          icon={Satellite} 
          label="GPS"
          value={selectedDrone.gpsStatus}
          status={selectedDrone.gpsStatus === 'CONNECTED' ? 'success' : selectedDrone.gpsStatus === 'JAMMED' ? 'critical' : 'warning'}
        />
        <StatusItem 
          icon={Wifi} 
          label="Signal"
          value={`${selectedDrone.signalStrength.toFixed(0)}%`}
          status={selectedDrone.signalStrength > 70 ? 'success' : selectedDrone.signalStrength > 40 ? 'warning' : 'critical'}
        />
        <StatusItem 
          icon={Battery} 
          label="Battery"
          value={`${selectedDrone.battery.toFixed(0)}%`}
          status={selectedDrone.battery > 30 ? 'success' : selectedDrone.battery > 15 ? 'warning' : 'critical'}
        />
        <StatusItem 
          icon={Radio} 
          label="Mode"
          value={selectedDrone.navigationMode === 'ML_PREDICTED' ? 'ML/AI' : selectedDrone.navigationMode}
          status={selectedDrone.navigationMode === 'GPS' ? 'success' : 'warning'}
        />
      </div>

      {/* Right: Time + Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-success">
          <Shield className="w-4 h-4" />
          <span className="text-xs font-medium uppercase tracking-wider">Secure Link</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <div className="text-right">
            <div className="text-sm font-mono text-foreground">{formatTime(currentTime)}</div>
            <div className="text-[10px] uppercase tracking-wider">{formatDate(currentTime)}</div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

interface StatusItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  status: 'success' | 'warning' | 'critical';
}

function StatusItem({ icon: Icon, label, value, status }: StatusItemProps) {
  return (
    <div className="flex items-center gap-2">
      <Icon className={cn(
        "w-4 h-4",
        status === 'success' && "text-success",
        status === 'warning' && "text-warning",
        status === 'critical' && "text-destructive animate-pulse"
      )} />
      <div className="text-right">
        <div className={cn(
          "text-xs font-mono font-semibold",
          status === 'success' && "text-success",
          status === 'warning' && "text-warning text-glow-warning",
          status === 'critical' && "text-destructive text-glow-critical"
        )}>
          {value}
        </div>
        <div className="text-[9px] uppercase tracking-widest text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}
