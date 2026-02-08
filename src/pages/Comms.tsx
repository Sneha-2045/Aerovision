import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Radio, 
  Signal, 
  Wifi, 
  Satellite,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Activity,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommStatus {
  droneId: string;
  droneName: string;
  signalStrength: number;
  frequency: string;
  protocol: string;
  latency: number;
  dataRate: string;
  packetsLost: number;
  status: 'connected' | 'degraded' | 'disconnected';
}

export default function Comms() {
  const { drones } = useDroneSimulation();
  const [commStatuses, setCommStatuses] = useState<CommStatus[]>([]);

  useEffect(() => {
    const statuses: CommStatus[] = drones.map(drone => {
      let status: 'connected' | 'degraded' | 'disconnected' = 'connected';
      if (drone.signalStrength < 30) {
        status = 'disconnected';
      } else if (drone.signalStrength < 60) {
        status = 'degraded';
      }

      return {
        droneId: drone.id,
        droneName: drone.name,
        signalStrength: drone.signalStrength,
        frequency: `${2.4 + Math.random() * 0.1} GHz`,
        protocol: 'MAVLink 2.0',
        latency: Math.round(20 + Math.random() * 50),
        dataRate: `${Math.round(1000 + Math.random() * 2000)} kbps`,
        packetsLost: Math.round(Math.random() * 5),
        status,
      };
    });

    setCommStatuses(statuses);

    // Update periodically
    const interval = setInterval(() => {
      setCommStatuses(prev => prev.map(status => ({
        ...status,
        signalStrength: Math.min(100, Math.max(0, status.signalStrength + (Math.random() - 0.5) * 2)),
        latency: Math.round(20 + Math.random() * 50),
        dataRate: `${Math.round(1000 + Math.random() * 2000)} kbps`,
        packetsLost: Math.max(0, status.packetsLost + (Math.random() < 0.1 ? 1 : 0)),
      })));
    }, 2000);

    return () => clearInterval(interval);
  }, [drones]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle2 className="w-5 h-5 text-success" />;
      case 'degraded':
        return <AlertTriangle className="w-5 h-5 text-warning" />;
      case 'disconnected':
        return <XCircle className="w-5 h-5 text-destructive" />;
      default:
        return <Radio className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'border-success/50 bg-success/10';
      case 'degraded':
        return 'border-warning/50 bg-warning/10';
      case 'disconnected':
        return 'border-destructive/50 bg-destructive/10';
      default:
        return 'border-border/50 bg-secondary/50';
    }
  };

  const totalConnections = commStatuses.filter(s => s.status === 'connected').length;
  const avgSignal = commStatuses.reduce((sum, s) => sum + s.signalStrength, 0) / commStatuses.length || 0;
  const avgLatency = commStatuses.reduce((sum, s) => sum + s.latency, 0) / commStatuses.length || 0;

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
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
                Communications
              </h1>
              <p className="text-muted-foreground mt-2">
                Radio link status and communication metrics
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="default" className="text-lg px-4 py-2">
                <Radio className="w-4 h-4 mr-2" />
                {totalConnections}/{commStatuses.length} Connected
              </Badge>
            </div>
          </motion.div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="glass-panel border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Signal className="w-4 h-4 text-primary" />
                  Average Signal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{avgSignal.toFixed(1)}%</div>
                <Progress value={avgSignal} className="mt-2 h-2" />
              </CardContent>
            </Card>

            <Card className="glass-panel border-cyan-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-500" />
                  Average Latency
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{avgLatency.toFixed(0)} ms</div>
                <div className="text-xs text-muted-foreground mt-1">Round-trip time</div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-green-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-green-500" />
                  Active Links
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{totalConnections}</div>
                <div className="text-xs text-muted-foreground mt-1">of {commStatuses.length} drones</div>
              </CardContent>
            </Card>
          </div>

          {/* Communication Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {commStatuses.map((status, index) => (
              <motion.div
                key={status.droneId}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={cn("glass-panel", getStatusColor(status.status))}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <Radio className="w-4 h-4" />
                        {status.droneName}
                      </CardTitle>
                      {getStatusIcon(status.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Signal Strength</span>
                        <span className="font-mono font-semibold">{status.signalStrength.toFixed(0)}%</span>
                      </div>
                      <Progress value={status.signalStrength} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="text-muted-foreground mb-1">Frequency</div>
                        <div className="font-mono font-semibold">{status.frequency}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground mb-1">Protocol</div>
                        <div className="font-semibold">{status.protocol}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground mb-1">Latency</div>
                        <div className="font-mono font-semibold">{status.latency} ms</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground mb-1">Data Rate</div>
                        <div className="font-mono font-semibold">{status.dataRate}</div>
                      </div>
                    </div>

                    {status.packetsLost > 0 && (
                      <div className="pt-2 border-t border-border/50">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Packets Lost</span>
                          <Badge variant="destructive" className="text-xs">
                            {status.packetsLost}
                          </Badge>
                        </div>
                      </div>
                    )}

                    <div className="pt-2 border-t border-border/50">
                      <Badge 
                        variant={
                          status.status === 'connected' ? 'default' :
                          status.status === 'degraded' ? 'secondary' : 'destructive'
                        }
                        className="w-full justify-center"
                      >
                        {status.status.toUpperCase()}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Protocol Info */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Communication Protocol</CardTitle>
              <CardDescription>MAVLink 2.0 specifications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground mb-1">Protocol Version</div>
                  <div className="font-semibold">MAVLink 2.0</div>
                </div>
                <div>
                  <div className="text-muted-foreground mb-1">Frequency Band</div>
                  <div className="font-semibold">2.4 GHz ISM</div>
                </div>
                <div>
                  <div className="text-muted-foreground mb-1">Encryption</div>
                  <div className="font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success" />
                    AES-256
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
