import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Gauge, 
  Navigation, 
  Compass, 
  Thermometer, 
  BarChart3,
  Activity,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface SensorReading {
  timestamp: number;
  value: number;
}

interface IMUData {
  accelX: number;
  accelY: number;
  accelZ: number;
  gyroX: number;
  gyroY: number;
  gyroZ: number;
  magX: number;
  magY: number;
  magZ: number;
}

interface BarometerData {
  pressure: number;
  altitude: number;
  temperature: number;
}

interface GPSData {
  latitude: number;
  longitude: number;
  altitude: number;
  satellites: number;
  hdop: number;
  fixQuality: 'NONE' | 'GPS' | 'DGPS';
}

interface CompassData {
  heading: number;
  pitch: number;
  roll: number;
  magneticDeclination: number;
}

export default function SensorDashboard() {
  const { selectedDrone } = useDroneSimulation();
  const [imuData, setImuData] = useState<IMUData>({
    accelX: 0.1, accelY: -0.2, accelZ: 9.8,
    gyroX: 0.05, gyroY: -0.03, gyroZ: 0.01,
    magX: 0.2, magY: 0.3, magZ: 0.4
  });
  const [barometerData, setBarometerData] = useState<BarometerData>({
    pressure: 1013.25,
    altitude: selectedDrone.altitude,
    temperature: 25.5
  });
  const [gpsData, setGpsData] = useState<GPSData>({
    latitude: selectedDrone.position.lat,
    longitude: selectedDrone.position.lng,
    altitude: selectedDrone.altitude,
    satellites: 12,
    hdop: 0.8,
    fixQuality: selectedDrone.gpsStatus === 'CONNECTED' ? 'GPS' : 'NONE'
  });
  const [compassData, setCompassData] = useState<CompassData>({
    heading: selectedDrone.heading,
    pitch: 2.5,
    roll: -1.2,
    magneticDeclination: 12.5
  });
  const [history, setHistory] = useState<SensorReading[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate IMU data
      setImuData(prev => ({
        accelX: prev.accelX + (Math.random() - 0.5) * 0.2,
        accelY: prev.accelY + (Math.random() - 0.5) * 0.2,
        accelZ: 9.8 + (Math.random() - 0.5) * 0.3,
        gyroX: prev.gyroX + (Math.random() - 0.5) * 0.05,
        gyroY: prev.gyroY + (Math.random() - 0.5) * 0.05,
        gyroZ: prev.gyroZ + (Math.random() - 0.5) * 0.05,
        magX: prev.magX + (Math.random() - 0.5) * 0.1,
        magY: prev.magY + (Math.random() - 0.5) * 0.1,
        magZ: prev.magZ + (Math.random() - 0.5) * 0.1
      }));

      // Simulate barometer data
      setBarometerData(prev => ({
        pressure: prev.pressure + (Math.random() - 0.5) * 0.5,
        altitude: selectedDrone.altitude + (Math.random() - 0.5) * 2,
        temperature: prev.temperature + (Math.random() - 0.5) * 0.5
      }));

      // Simulate GPS data
      setGpsData(prev => ({
        ...prev,
        latitude: selectedDrone.position.lat,
        longitude: selectedDrone.position.lng,
        altitude: selectedDrone.altitude,
        satellites: selectedDrone.gpsStatus === 'CONNECTED' ? 12 : 0,
        hdop: selectedDrone.gpsStatus === 'CONNECTED' ? 0.8 : 99.9,
        fixQuality: selectedDrone.gpsStatus === 'CONNECTED' ? 'GPS' : 'NONE'
      }));

      // Simulate compass data
      setCompassData(prev => ({
        heading: selectedDrone.heading,
        pitch: prev.pitch + (Math.random() - 0.5) * 0.5,
        roll: prev.roll + (Math.random() - 0.5) * 0.5,
        magneticDeclination: 12.5
      }));

      // Add to history
      setHistory(prev => [...prev.slice(-100), {
        timestamp: Date.now(),
        value: selectedDrone.altitude
      }]);
    }, 500);

    return () => clearInterval(interval);
  }, [selectedDrone]);

  const chartData = history.map((h, idx) => ({
    time: idx,
    altitude: h.value,
    pressure: barometerData.pressure + (Math.random() - 0.5) * 0.5
  }));

  const imuRadarData = [
    { axis: 'Accel X', value: Math.abs(imuData.accelX) * 10 },
    { axis: 'Accel Y', value: Math.abs(imuData.accelY) * 10 },
    { axis: 'Accel Z', value: Math.abs(imuData.accelZ - 9.8) * 10 },
    { axis: 'Gyro X', value: Math.abs(imuData.gyroX) * 20 },
    { axis: 'Gyro Y', value: Math.abs(imuData.gyroY) * 20 },
    { axis: 'Gyro Z', value: Math.abs(imuData.gyroZ) * 20 },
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
              Sensor Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Real-time sensor data from {selectedDrone.name}
            </p>
          </div>
          <Badge variant={selectedDrone.gpsStatus === 'CONNECTED' ? 'default' : 'destructive'} className="text-lg px-4 py-2">
            {selectedDrone.gpsStatus}
          </Badge>
        </motion.div>

        {/* Main Sensor Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* IMU Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="glass-panel border-primary/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" />
                    IMU Sensor
                  </CardTitle>
                  <CheckCircle2 className="w-4 h-4 text-success" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Acceleration</span>
                    <span className="font-mono">{Math.sqrt(imuData.accelX**2 + imuData.accelY**2 + imuData.accelZ**2).toFixed(2)} m/s²</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="text-muted-foreground">X</div>
                      <div className="font-mono font-semibold">{imuData.accelX.toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Y</div>
                      <div className="font-mono font-semibold">{imuData.accelY.toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Z</div>
                      <div className="font-mono font-semibold">{imuData.accelZ.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Gyroscope</span>
                    <span className="font-mono">{Math.sqrt(imuData.gyroX**2 + imuData.gyroY**2 + imuData.gyroZ**2).toFixed(3)} rad/s</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="text-muted-foreground">X</div>
                      <div className="font-mono font-semibold">{imuData.gyroX.toFixed(3)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Y</div>
                      <div className="font-mono font-semibold">{imuData.gyroY.toFixed(3)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Z</div>
                      <div className="font-mono font-semibold">{imuData.gyroZ.toFixed(3)}</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Magnetometer</span>
                    <span className="font-mono">{Math.sqrt(imuData.magX**2 + imuData.magY**2 + imuData.magZ**2).toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Barometer Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="glass-panel border-cyan-500/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-cyan-500" />
                    Barometer
                  </CardTitle>
                  <CheckCircle2 className="w-4 h-4 text-success" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Pressure</span>
                      <span className="font-mono font-semibold">{barometerData.pressure.toFixed(2)} hPa</span>
                    </div>
                    <Progress value={(barometerData.pressure / 1100) * 100} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Altitude</span>
                      <span className="font-mono font-semibold">{barometerData.altitude.toFixed(1)} m</span>
                    </div>
                    <Progress value={(barometerData.altitude / 500) * 100} className="h-2" />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Thermometer className="w-4 h-4 text-orange-500" />
                    <div className="flex-1">
                      <div className="text-xs text-muted-foreground">Temperature</div>
                      <div className="font-mono font-semibold text-sm">{barometerData.temperature.toFixed(1)}°C</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* GPS Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="glass-panel border-green-500/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-green-500" />
                    GPS Receiver
                  </CardTitle>
                  {gpsData.fixQuality === 'GPS' ? (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  ) : (
                    <XCircle className="w-4 h-4 text-destructive" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Satellites</div>
                    <div className="flex items-center gap-2">
                      <Progress value={(gpsData.satellites / 12) * 100} className="flex-1 h-2" />
                      <span className="font-mono font-semibold text-sm">{gpsData.satellites}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">HDOP</div>
                    <div className="font-mono font-semibold text-sm">
                      {gpsData.hdop.toFixed(2)}
                      <span className="text-xs text-muted-foreground ml-1">
                        ({gpsData.hdop < 1 ? 'Excellent' : gpsData.hdop < 2 ? 'Good' : 'Poor'})
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 space-y-1">
                    <div className="text-xs text-muted-foreground">Coordinates</div>
                    <div className="font-mono text-xs">
                      <div>Lat: {gpsData.latitude.toFixed(6)}</div>
                      <div>Lng: {gpsData.longitude.toFixed(6)}</div>
                    </div>
                  </div>
                  <Badge variant={gpsData.fixQuality === 'GPS' ? 'default' : 'destructive'} className="w-full justify-center">
                    {gpsData.fixQuality}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Compass Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="glass-panel border-blue-500/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Compass className="w-4 h-4 text-blue-500" />
                    Compass
                  </CardTitle>
                  <CheckCircle2 className="w-4 h-4 text-success" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-center">
                  <div className="relative w-32 h-32">
                    {/* Compass Rose */}
                    <div className="absolute inset-0 rounded-full border-2 border-primary/30" />
                    <div 
                      className="absolute inset-0 flex items-center justify-center"
                      style={{ transform: `rotate(${compassData.heading}deg)` }}
                    >
                      <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-b-[24px] border-l-transparent border-r-transparent border-b-primary" />
                    </div>
                    {/* Center dot */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary" />
                    {/* N indicator */}
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-bold text-primary">N</div>
                  </div>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Heading</span>
                    <span className="font-mono font-semibold">{compassData.heading.toFixed(1)}°</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pitch</span>
                    <span className="font-mono font-semibold">{compassData.pitch.toFixed(2)}°</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Roll</span>
                    <span className="font-mono font-semibold">{compassData.roll.toFixed(2)}°</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Mag Declination</span>
                    <span className="font-mono font-semibold">{compassData.magneticDeclination.toFixed(1)}°</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Charts Section */}
        <Tabs defaultValue="telemetry" className="space-y-4">
          <TabsList>
            <TabsTrigger value="telemetry">Telemetry History</TabsTrigger>
            <TabsTrigger value="imu">IMU Analysis</TabsTrigger>
            <TabsTrigger value="overview">Sensor Overview</TabsTrigger>
          </TabsList>
          
          <TabsContent value="telemetry">
            <Card className="glass-panel">
              <CardHeader>
                <CardTitle>Real-time Sensor Data</CardTitle>
                <CardDescription>Altitude and pressure readings over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                    />
                    <Line type="monotone" dataKey="altitude" stroke="#22d3ee" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="pressure" stroke="#10b981" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="imu">
            <Card className="glass-panel">
              <CardHeader>
                <CardTitle>IMU Sensor Analysis</CardTitle>
                <CardDescription>Accelerometer and gyroscope readings</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={imuRadarData}>
                    <PolarGrid stroke="#374151" />
                    <PolarAngleAxis dataKey="axis" stroke="#9ca3af" />
                    <PolarRadiusAxis angle={90} domain={[0, 10]} stroke="#9ca3af" />
                    <Radar name="IMU" dataKey="value" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="glass-panel">
                <CardHeader>
                  <CardTitle>Sensor Health Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'IMU', status: 'healthy', value: '100%' },
                    { name: 'Barometer', status: 'healthy', value: '100%' },
                    { name: 'GPS', status: gpsData.fixQuality === 'GPS' ? 'healthy' : 'degraded', value: gpsData.fixQuality === 'GPS' ? '100%' : '0%' },
                    { name: 'Compass', status: 'healthy', value: '100%' },
                  ].map((sensor) => (
                    <div key={sensor.name} className="flex items-center justify-between p-2 rounded-lg bg-secondary/50">
                      <span className="text-sm font-medium">{sensor.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono">{sensor.value}</span>
                        {sensor.status === 'healthy' ? (
                          <CheckCircle2 className="w-4 h-4 text-success" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-warning" />
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card className="glass-panel">
                <CardHeader>
                  <CardTitle>Sensor Calibration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'IMU Calibration', progress: 100 },
                    { name: 'Compass Calibration', progress: 100 },
                    { name: 'Barometer Calibration', progress: 100 },
                    { name: 'GPS Calibration', progress: gpsData.fixQuality === 'GPS' ? 100 : 0 },
                  ].map((cal) => (
                    <div key={cal.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>{cal.name}</span>
                        <span className="font-mono">{cal.progress}%</span>
                      </div>
                      <Progress value={cal.progress} className="h-2" />
                    </div>
                  ))}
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
