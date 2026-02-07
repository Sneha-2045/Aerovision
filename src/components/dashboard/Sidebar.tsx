import { motion } from 'framer-motion';
import { 
  Plane, 
  Map, 
  BarChart3, 
  Settings, 
  AlertTriangle, 
  Radio, 
  History,
  Compass,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navItems = [
  { id: 'overview', icon: Compass, label: 'Overview' },
  { id: 'map', icon: Map, label: 'Mission Map' },
  { id: 'fleet', icon: Plane, label: 'Fleet' },
  { id: 'telemetry', icon: BarChart3, label: 'Telemetry' },
  { id: 'alerts', icon: AlertTriangle, label: 'Alerts' },
  { id: 'comms', icon: Radio, label: 'Comms' },
  { id: 'logs', icon: History, label: 'Flight Logs' },
];

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <motion.aside 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="w-16 lg:w-20 h-full glass-panel border-r border-border/50 flex flex-col items-center py-4 gap-2"
    >
      {/* Logo */}
      <div className="mb-6 p-2">
        <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center glow-border">
          <Zap className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col gap-1 w-full px-2">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "relative w-full aspect-square rounded-xl flex items-center justify-center transition-all duration-300 group",
                isActive 
                  ? "bg-primary/20 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-primary/10 border border-primary/30"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <item.icon className={cn(
                "w-5 h-5 relative z-10 transition-transform group-hover:scale-110",
                isActive && "text-glow"
              )} />
              
              {/* Tooltip */}
              <div className="absolute left-full ml-2 px-2 py-1 bg-card border border-border rounded-md text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {item.label}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Settings */}
      <button className="w-full px-2">
        <div className="w-full aspect-square rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all duration-300">
          <Settings className="w-5 h-5" />
        </div>
      </button>
    </motion.aside>
  );
}
