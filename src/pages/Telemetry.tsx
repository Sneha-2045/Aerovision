import { motion } from 'framer-motion';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Activity, TrendingUp, Gauge, Navigation } from 'lucide-react';

export default function Telemetry() {
  const { drones, selectedDrone, telemetryHistory } = useDroneSimulation();

  // Prepare chart data
  const chartData = telemetryHistory.map((entry, idx) => ({
    time: idx,
    altitude: entry.altitude,
    speed: entry.speed,
    accelX: entry.acceleration.x,
    accelY: entry.acceleration.y,
    accelZ: entry.acceleration.z,
    drift: entry.driftError,
  }));

  const recentData = chartData.slice(-60);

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
                Live Telemetry
              </h1>
              <p className="text-muted-foreground mt-2">
                Real-time telemetry data from {selectedDrone.name}
              </p>
            </div>
            <Badge variant="default" className="text-lg px-4 py-2">
              <Activity className="w-4 h-4 mr-2 animate-pulse" />
              LIVE
            </Badge>
          </motion.div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="glass-panel border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-primary" />
                  Current Altitude
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{selectedDrone.altitude.toFixed(1)} m</div>
                <div className="text-xs text-muted-foreground mt-1">Above ground level</div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-cyan-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-cyan-500" />
                  Current Speed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{selectedDrone.speed.toFixed(1)} m/s</div>
                <div className="text-xs text-muted-foreground mt-1">Ground speed</div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-green-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  Avg Acceleration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {telemetryHistory.length > 0 
                    ? Math.sqrt(
                        Math.pow(telemetryHistory[telemetryHistory.length - 1].acceleration.x, 2) +
                        Math.pow(telemetryHistory[telemetryHistory.length - 1].acceleration.y, 2) +
                        Math.pow(telemetryHistory[telemetryHistory.length - 1].acceleration.z, 2)
                      ).toFixed(2)
                    : '0.00'} m/s²
                </div>
                <div className="text-xs text-muted-foreground mt-1">Total magnitude</div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-warning/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-warning" />
                  Drift Error
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {telemetryHistory.length > 0 
                    ? (telemetryHistory[telemetryHistory.length - 1].driftError * 100).toFixed(2)
                    : '0.00'}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">Navigation accuracy</div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="altitude">Altitude & Speed</TabsTrigger>
              <TabsTrigger value="acceleration">Acceleration</TabsTrigger>
              <TabsTrigger value="drift">Drift Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <Card className="glass-panel">
                <CardHeader>
                  <CardTitle>Telemetry Overview</CardTitle>
                  <CardDescription>Altitude, speed, and acceleration over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={recentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="time" stroke="#9ca3af" />
                      <YAxis yAxisId="left" stroke="#9ca3af" />
                      <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      />
                      <Legend />
                      <Area yAxisId="left" type="monotone" dataKey="altitude" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.3} name="Altitude (m)" />
                      <Area yAxisId="right" type="monotone" dataKey="speed" stroke="#10b981" fill="#10b981" fillOpacity={0.3} name="Speed (m/s)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="altitude">
              <Card className="glass-panel">
                <CardHeader>
                  <CardTitle>Altitude & Speed</CardTitle>
                  <CardDescription>Detailed altitude and speed measurements</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={recentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="time" stroke="#9ca3af" />
                      <YAxis yAxisId="left" stroke="#9ca3af" label={{ value: 'Altitude (m)', angle: -90, position: 'insideLeft' }} />
                      <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" label={{ value: 'Speed (m/s)', angle: 90, position: 'insideRight' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="altitude" stroke="#22d3ee" strokeWidth={2} dot={false} name="Altitude (m)" />
                      <Line yAxisId="right" type="monotone" dataKey="speed" stroke="#10b981" strokeWidth={2} dot={false} name="Speed (m/s)" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="acceleration">
              <Card className="glass-panel">
                <CardHeader>
                  <CardTitle>Acceleration Components</CardTitle>
                  <CardDescription>X, Y, Z acceleration vectors</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={recentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="time" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" label={{ value: 'Acceleration (m/s²)', angle: -90, position: 'insideLeft' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="accelX" stroke="#ef4444" strokeWidth={2} dot={false} name="X-axis" />
                      <Line type="monotone" dataKey="accelY" stroke="#10b981" strokeWidth={2} dot={false} name="Y-axis" />
                      <Line type="monotone" dataKey="accelZ" stroke="#3b82f6" strokeWidth={2} dot={false} name="Z-axis" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="drift">
              <Card className="glass-panel">
                <CardHeader>
                  <CardTitle>Drift Error Analysis</CardTitle>
                  <CardDescription>Navigation drift error over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={recentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="time" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" label={{ value: 'Drift Error (%)', angle: -90, position: 'insideLeft' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      />
                      <Area type="monotone" dataKey="drift" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} name="Drift Error (%)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
