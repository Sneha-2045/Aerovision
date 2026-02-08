import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle2, 
  XCircle,
  Battery,
  Navigation,
  Radio,
  Zap,
  Clock,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: number;
  droneId: string;
  droneName: string;
  acknowledged: boolean;
}

export default function Alerts() {
  const { drones } = useDroneSimulation();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');

  useEffect(() => {
    // Generate alerts based on drone status
    const newAlerts: Alert[] = [];
    
    drones.forEach(drone => {
      // GPS issues
      if (drone.gpsStatus === 'JAMMED') {
        newAlerts.push({
          id: `gps-${drone.id}`,
          type: 'critical',
          title: 'GPS Signal Lost',
          message: `${drone.name} has lost GPS signal. Vision-based navigation activated.`,
          timestamp: Date.now() - Math.random() * 3600000,
          droneId: drone.id,
          droneName: drone.name,
          acknowledged: false,
        });
      } else if (drone.gpsStatus === 'DEGRADED') {
        newAlerts.push({
          id: `gps-degraded-${drone.id}`,
          type: 'warning',
          title: 'GPS Signal Degraded',
          message: `${drone.name} has degraded GPS signal. Monitoring closely.`,
          timestamp: Date.now() - Math.random() * 1800000,
          droneId: drone.id,
          droneName: drone.name,
          acknowledged: false,
        });
      }

      // Battery warnings
      if (drone.battery < 20) {
        newAlerts.push({
          id: `battery-${drone.id}`,
          type: 'critical',
          title: 'Low Battery',
          message: `${drone.name} battery is at ${drone.battery.toFixed(0)}%. Return to home recommended.`,
          timestamp: Date.now() - Math.random() * 600000,
          droneId: drone.id,
          droneName: drone.name,
          acknowledged: false,
        });
      } else if (drone.battery < 30) {
        newAlerts.push({
          id: `battery-warn-${drone.id}`,
          type: 'warning',
          title: 'Battery Warning',
          message: `${drone.name} battery is at ${drone.battery.toFixed(0)}%.`,
          timestamp: Date.now() - Math.random() * 300000,
          droneId: drone.id,
          droneName: drone.name,
          acknowledged: false,
        });
      }

      // Signal strength
      if (drone.signalStrength < 50) {
        newAlerts.push({
          id: `signal-${drone.id}`,
          type: 'warning',
          title: 'Weak Signal',
          message: `${drone.name} has weak radio signal (${drone.signalStrength.toFixed(0)}%).`,
          timestamp: Date.now() - Math.random() * 900000,
          droneId: drone.id,
          droneName: drone.name,
          acknowledged: false,
        });
      }

      // Emergency status
      if (drone.status === 'EMERGENCY') {
        newAlerts.push({
          id: `emergency-${drone.id}`,
          type: 'critical',
          title: 'EMERGENCY',
          message: `${drone.name} is in emergency state. Immediate attention required!`,
          timestamp: Date.now() - Math.random() * 120000,
          droneId: drone.id,
          droneName: drone.name,
          acknowledged: false,
        });
      }

      // Returning home
      if (drone.status === 'RETURNING') {
        newAlerts.push({
          id: `rth-${drone.id}`,
          type: 'info',
          title: 'Returning to Home',
          message: `${drone.name} is returning to home base.`,
          timestamp: Date.now() - Math.random() * 180000,
          droneId: drone.id,
          droneName: drone.name,
          acknowledged: false,
        });
      }
    });

    // Add some success alerts
    newAlerts.push({
      id: 'mission-complete-1',
      type: 'success',
      title: 'Mission Completed',
      message: 'Drone Alpha has successfully completed its mission.',
      timestamp: Date.now() - 3600000,
      droneId: 'drone-alpha',
      droneName: 'Drone Alpha',
      acknowledged: false,
    });

    setAlerts(newAlerts.sort((a, b) => b.timestamp - a.timestamp));
  }, [drones]);

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'all') return true;
    return alert.type === filter;
  });

  const acknowledgeAlert = (id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, acknowledged: true } : alert
    ));
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return <XCircle className="w-5 h-5 text-destructive" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-warning" />;
      case 'info': return <AlertCircle className="w-5 h-5 text-primary" />;
      case 'success': return <CheckCircle2 className="w-5 h-5 text-success" />;
      default: return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical': return 'border-destructive/50 bg-destructive/10';
      case 'warning': return 'border-warning/50 bg-warning/10';
      case 'info': return 'border-primary/50 bg-primary/10';
      case 'success': return 'border-success/50 bg-success/10';
      default: return 'border-border/50 bg-secondary/50';
    }
  };

  const unacknowledgedCount = alerts.filter(a => !a.acknowledged).length;
  const criticalCount = alerts.filter(a => a.type === 'critical' && !a.acknowledged).length;

  return (
    <div className="h-screen w-full flex flex-col bg-background overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-warning to-red-500 bg-clip-text text-transparent">
                Alerts & Notifications
              </h1>
              <p className="text-muted-foreground mt-2">
                System alerts and drone status notifications
              </p>
            </div>
            <div className="flex items-center gap-4">
              {criticalCount > 0 && (
                <Badge variant="destructive" className="text-lg px-4 py-2">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  {criticalCount} Critical
                </Badge>
              )}
              <Badge variant="outline" className="text-lg px-4 py-2">
                {unacknowledgedCount} Unread
              </Badge>
            </div>
          </motion.div>

          {/* Filter Buttons */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <div className="flex gap-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                All ({alerts.length})
              </Button>
              <Button
                variant={filter === 'critical' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('critical')}
                className="border-destructive/50"
              >
                Critical ({alerts.filter(a => a.type === 'critical').length})
              </Button>
              <Button
                variant={filter === 'warning' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('warning')}
                className="border-warning/50"
              >
                Warnings ({alerts.filter(a => a.type === 'warning').length})
              </Button>
              <Button
                variant={filter === 'info' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('info')}
              >
                Info ({alerts.filter(a => a.type === 'info').length})
              </Button>
            </div>
          </div>

          {/* Alerts List */}
          <div className="space-y-3">
            <AnimatePresence>
              {filteredAlerts.map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={cn(
                    "glass-panel transition-all",
                    getAlertColor(alert.type),
                    alert.acknowledged && "opacity-60"
                  )}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="mt-0.5">
                          {getAlertIcon(alert.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold">{alert.title}</h3>
                                <Badge variant="outline" className="text-xs">
                                  {alert.droneName}
                                </Badge>
                                {!alert.acknowledged && (
                                  <Badge variant="default" className="text-xs">New</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {alert.message}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                {new Date(alert.timestamp).toLocaleString()}
                              </div>
                            </div>
                            {!alert.acknowledged && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => acknowledgeAlert(alert.id)}
                                className="shrink-0"
                              >
                                Acknowledge
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredAlerts.length === 0 && (
              <Card className="glass-panel">
                <CardContent className="p-12 text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-success opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No Alerts</h3>
                  <p className="text-muted-foreground">
                    All systems are operating normally. No alerts to display.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
