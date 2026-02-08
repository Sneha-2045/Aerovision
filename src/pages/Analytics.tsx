import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Zap, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Battery,
  Navigation,
  BarChart3,
  PieChart,
  LineChart as LineChartIcon
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';

const COLORS = ['#22d3ee', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Analytics() {
  const { drones } = useDroneSimulation();
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');

  const activeDrones = drones.filter(d => d.status === 'ACTIVE').length;
  const totalFlightTime = drones.reduce((sum, d) => sum + d.flightTime, 0);
  const avgBattery = drones.reduce((sum, d) => sum + d.battery, 0) / drones.length;
  const totalDistance = drones.reduce((sum, d) => sum + d.distanceFromHome, 0);
  const gpsIssues = drones.filter(d => d.gpsStatus !== 'CONNECTED').length;

  // Simulated historical data
  const flightData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    flights: Math.floor(Math.random() * 10) + 5,
    distance: Math.floor(Math.random() * 50) + 20,
    battery: Math.floor(Math.random() * 20) + 70,
  }));

  const statusData = [
    { name: 'Active', value: activeDrones, color: '#22d3ee' },
    { name: 'Idle', value: drones.filter(d => d.status === 'IDLE').length, color: '#6b7280' },
    { name: 'Returning', value: drones.filter(d => d.status === 'RETURNING').length, color: '#f59e0b' },
    { name: 'Emergency', value: drones.filter(d => d.status === 'EMERGENCY').length, color: '#ef4444' },
  ];

  const performanceData = drones.map((drone, idx) => ({
    name: drone.name,
    efficiency: Math.round((drone.battery / 100) * (drone.signalStrength / 100) * 100),
    battery: drone.battery,
    signal: drone.signalStrength,
  }));

  const gpsData = [
    { name: 'Connected', value: drones.filter(d => d.gpsStatus === 'CONNECTED').length },
    { name: 'Jammed', value: drones.filter(d => d.gpsStatus === 'JAMMED').length },
    { name: 'Degraded', value: drones.filter(d => d.gpsStatus === 'DEGRADED').length },
  ];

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
                Fleet Analytics
              </h1>
              <p className="text-muted-foreground mt-2">
                Comprehensive insights and performance metrics
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as any)}>
                <TabsList>
                  <TabsTrigger value="24h">24h</TabsTrigger>
                  <TabsTrigger value="7d">7d</TabsTrigger>
                  <TabsTrigger value="30d">30d</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </motion.div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="glass-panel border-primary/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" />
                    Active Drones
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{activeDrones}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    of {drones.length} total
                  </div>
                  <Progress value={(activeDrones / drones.length) * 100} className="mt-2 h-2" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="glass-panel border-green-500/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Clock className="w-4 h-4 text-green-500" />
                    Total Flight Time
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {Math.floor(totalFlightTime / 60)}h {totalFlightTime % 60}m
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    +12% from last period
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="glass-panel border-cyan-500/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-cyan-500" />
                    Total Distance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{(totalDistance / 1000).toFixed(1)} km</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Across all missions
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="glass-panel border-warning/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                    GPS Issues
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{gpsIssues}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {gpsIssues > 0 ? 'Requires attention' : 'All systems normal'}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Charts Section */}
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="gps">GPS Status</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="glass-panel">
                  <CardHeader>
                    <CardTitle>Flight Activity (24h)</CardTitle>
                    <CardDescription>Number of flights and distance covered</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={flightData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="hour" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                        />
                        <Area type="monotone" dataKey="flights" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.3} />
                        <Area type="monotone" dataKey="distance" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="glass-panel">
                  <CardHeader>
                    <CardTitle>Drone Status Distribution</CardTitle>
                    <CardDescription>Current status of all drones</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPieChart>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              <Card className="glass-panel">
                <CardHeader>
                  <CardTitle>Drone Performance Metrics</CardTitle>
                  <CardDescription>Efficiency, battery, and signal strength</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="name" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      />
                      <Legend />
                      <Bar dataKey="efficiency" fill="#22d3ee" name="Efficiency %" />
                      <Bar dataKey="battery" fill="#10b981" name="Battery %" />
                      <Bar dataKey="signal" fill="#f59e0b" name="Signal %" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="gps" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="glass-panel">
                  <CardHeader>
                    <CardTitle>GPS Status Distribution</CardTitle>
                    <CardDescription>GPS connectivity across fleet</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPieChart>
                        <Pie
                          data={gpsData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {gpsData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="glass-panel">
                  <CardHeader>
                    <CardTitle>System Health</CardTitle>
                    <CardDescription>Overall fleet health metrics</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Average Battery</span>
                        <span className="font-mono font-semibold">{avgBattery.toFixed(1)}%</span>
                      </div>
                      <Progress value={avgBattery} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>GPS Reliability</span>
                        <span className="font-mono font-semibold">
                          {((drones.filter(d => d.gpsStatus === 'CONNECTED').length / drones.length) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <Progress 
                        value={(drones.filter(d => d.gpsStatus === 'CONNECTED').length / drones.length) * 100} 
                        className="h-2" 
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Signal Strength</span>
                        <span className="font-mono font-semibold">
                          {Math.round(drones.reduce((sum, d) => sum + d.signalStrength, 0) / drones.length)}%
                        </span>
                      </div>
                      <Progress 
                        value={drones.reduce((sum, d) => sum + d.signalStrength, 0) / drones.length} 
                        className="h-2" 
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
