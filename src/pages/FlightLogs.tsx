import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  History, 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plane,
  Gauge,
  Navigation
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { MissionLog } from '@/types/drone';

// Mock flight logs data
const generateFlightLogs = (): MissionLog[] => {
  const logs: MissionLog[] = [];
  const statuses: ('COMPLETED' | 'ABORTED' | 'FAILED')[] = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'ABORTED', 'FAILED'];
  const drones = ['drone-alpha', 'drone-beta', 'drone-gamma'];

  for (let i = 0; i < 20; i++) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    date.setHours(Math.floor(Math.random() * 24));
    date.setMinutes(Math.floor(Math.random() * 60));

    logs.push({
      id: `log-${i}`,
      date: date.toISOString(),
      duration: Math.floor(Math.random() * 3600) + 300,
      distance: Math.floor(Math.random() * 10000) + 1000,
      gpsDeniedTime: Math.floor(Math.random() * 300),
      avgDrift: Math.random() * 2,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      droneId: drones[Math.floor(Math.random() * drones.length)],
    });
  }

  return logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export default function FlightLogs() {
  const { drones } = useDroneSimulation();
  const [flightLogs] = useState<MissionLog[]>(generateFlightLogs());
  const [selectedDrone, setSelectedDrone] = useState<string>('all');

  const filteredLogs = selectedDrone === 'all' 
    ? flightLogs 
    : flightLogs.filter(log => log.droneId === selectedDrone);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'ABORTED':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'FAILED':
        return <XCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Badge variant="default" className="bg-success/20 text-success border-success/50">Completed</Badge>;
      case 'ABORTED':
        return <Badge variant="secondary" className="bg-warning/20 text-warning border-warning/50">Aborted</Badge>;
      case 'FAILED':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  const stats = {
    total: flightLogs.length,
    completed: flightLogs.filter(l => l.status === 'COMPLETED').length,
    totalDistance: flightLogs.reduce((sum, l) => sum + l.distance, 0),
    totalDuration: flightLogs.reduce((sum, l) => sum + l.duration, 0),
    avgDrift: flightLogs.reduce((sum, l) => sum + l.avgDrift, 0) / flightLogs.length,
  };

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
                Flight Logs
              </h1>
              <p className="text-muted-foreground mt-2">
                Historical mission data and flight records
              </p>
            </div>
            <Badge variant="outline" className="text-lg px-4 py-2">
              <History className="w-4 h-4 mr-2" />
              {flightLogs.length} Missions
            </Badge>
          </motion.div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="glass-panel border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Total Missions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.total}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {stats.completed} completed
                </div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-green-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Total Distance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{(stats.totalDistance / 1000).toFixed(1)} km</div>
                <div className="text-xs text-muted-foreground mt-1">All missions</div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-cyan-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Total Flight Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatDuration(stats.totalDuration)}</div>
                <div className="text-xs text-muted-foreground mt-1">Cumulative</div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-warning/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Avg Drift Error</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgDrift.toFixed(2)}%</div>
                <div className="text-xs text-muted-foreground mt-1">Navigation accuracy</div>
              </CardContent>
            </Card>
          </div>

          {/* Filter Tabs */}
          <Tabs value={selectedDrone} onValueChange={setSelectedDrone}>
            <TabsList>
              <TabsTrigger value="all">All Drones</TabsTrigger>
              {drones.map(drone => (
                <TabsTrigger key={drone.id} value={drone.id}>
                  {drone.name}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={selectedDrone} className="space-y-4">
              <div className="space-y-3">
                {filteredLogs.map((log, index) => {
                  const drone = drones.find(d => d.id === log.droneId);
                  return (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="glass-panel hover:border-primary/50 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-4 flex-1">
                              <div className="mt-1">
                                {getStatusIcon(log.status)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="font-semibold">
                                    Mission {log.id.split('-')[1]}
                                  </h3>
                                  {getStatusBadge(log.status)}
                                  <Badge variant="outline" className="text-xs">
                                    {drone?.name || 'Unknown'}
                                  </Badge>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-muted-foreground" />
                                    <div>
                                      <div className="text-muted-foreground text-xs">Date</div>
                                      <div className="font-semibold">
                                        {new Date(log.date).toLocaleDateString()}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-muted-foreground" />
                                    <div>
                                      <div className="text-muted-foreground text-xs">Duration</div>
                                      <div className="font-semibold">{formatDuration(log.duration)}</div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-muted-foreground" />
                                    <div>
                                      <div className="text-muted-foreground text-xs">Distance</div>
                                      <div className="font-semibold">{(log.distance / 1000).toFixed(2)} km</div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Navigation className="w-4 h-4 text-muted-foreground" />
                                    <div>
                                      <div className="text-muted-foreground text-xs">GPS Denied</div>
                                      <div className="font-semibold">{log.gpsDeniedTime}s</div>
                                    </div>
                                  </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-border/50 flex items-center gap-4 text-xs">
                                  <div className="flex items-center gap-1">
                                    <Gauge className="w-3 h-3 text-muted-foreground" />
                                    <span className="text-muted-foreground">Avg Drift:</span>
                                    <span className="font-semibold">{log.avgDrift.toFixed(2)}%</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-muted-foreground" />
                                    <span className="text-muted-foreground">Time:</span>
                                    <span className="font-semibold">
                                      {new Date(log.date).toLocaleTimeString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
