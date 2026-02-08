import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, 
  Navigation, 
  Home, 
  Eye, 
  Radio,
  Activity,
  TrendingDown,
  CheckCircle2,
  XCircle,
  Zap,
  Compass,
  MapPin
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { DroneData } from '@/types/drone';

interface FailureEvent {
  id: string;
  timestamp: number;
  type: 'GPS_LOSS' | 'RTH_INITIATED' | 'VISION_ACTIVATED' | 'HOME_REACHED';
  message: string;
}

// Custom drone icon for RTH
const createRTHIcon = (isReturning: boolean) => {
  const color = isReturning ? '#f59e0b' : '#ef4444';
  return L.divIcon({
    className: 'rth-drone-marker',
    html: `
      <div style="
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-center;
        position: relative;
      ">
        <div style="
          position: absolute;
          inset: -10px;
          background: ${color}30;
          border-radius: 50%;
          animation: pulse 1.5s ease-in-out infinite;
        "></div>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L4 8L12 14L20 8L12 2Z" fill="${color}" stroke="white" stroke-width="1.5"/>
          <path d="M4 12L12 18L20 12" stroke="${color}" stroke-width="1.5"/>
        </svg>
        <div style="
          position: absolute;
          top: -8px;
          right: -8px;
          width: 20px;
          height: 20px;
          background: #ef4444;
          border-radius: 50%;
          border: 2px solid white;
          display: flex;
          align-items: center;
          justify-center;
        ">
          <span style="color: white; font-size: 12px;">!</span>
        </div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

const homeIcon = L.divIcon({
  className: 'home-marker',
  html: `
    <div style="
      width: 32px;
      height: 32px;
      background: #10b981;
      border-radius: 50%;
      border: 4px solid white;
      box-shadow: 0 0 20px #10b98180;
      display: flex;
      align-items: center;
      justify-center;
    ">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
      </svg>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  const prevCenter = useRef(center);
  
  useEffect(() => {
    if (center[0] !== prevCenter.current[0] || center[1] !== prevCenter.current[1]) {
      map.flyTo(center, zoom, { duration: 1.5 });
      prevCenter.current = center;
    }
  }, [center, zoom, map]);
  
  return null;
}

export default function GpsFailureRTH() {
  const { drones, selectedDrone, triggerGpsFailure } = useDroneSimulation();
  const [simulationActive, setSimulationActive] = useState(false);
  const [failureEvents, setFailureEvents] = useState<FailureEvent[]>([]);
  const [rthProgress, setRthProgress] = useState(0);
  const [currentPosition, setCurrentPosition] = useState(selectedDrone.position);
  const [estimatedTimeToHome, setEstimatedTimeToHome] = useState(0);
  const simulationRef = useRef<NodeJS.Timeout | null>(null);

  const droneWithFailure = drones.find(d => d.gpsStatus === 'JAMMED' || d.status === 'RETURNING') || selectedDrone;
  const isReturning = droneWithFailure.status === 'RETURNING';
  const distanceToHome = Math.sqrt(
    Math.pow((currentPosition.lat - droneWithFailure.homePosition.lat) * 111000, 2) +
    Math.pow((currentPosition.lng - droneWithFailure.homePosition.lng) * 111000 * Math.cos(droneWithFailure.homePosition.lat * Math.PI / 180), 2)
  );

  const startSimulation = () => {
    if (simulationActive) return;
    
    setSimulationActive(true);
    setRthProgress(0);
    setCurrentPosition(selectedDrone.position);
    setFailureEvents([]);
    
    // Trigger GPS failure
    triggerGpsFailure(selectedDrone.id);
    
    // Add failure event
    setFailureEvents(prev => [...prev, {
      id: '1',
      timestamp: Date.now(),
      type: 'GPS_LOSS',
      message: 'GPS signal lost! Switching to vision-based navigation.'
    }]);

    setTimeout(() => {
      setFailureEvents(prev => [...prev, {
        id: '2',
        timestamp: Date.now(),
        type: 'VISION_ACTIVATED',
        message: 'Vision system activated. Visual odometry engaged.'
      }]);
    }, 2000);

    setTimeout(() => {
      setFailureEvents(prev => [...prev, {
        id: '3',
        timestamp: Date.now(),
        type: 'RTH_INITIATED',
        message: 'Return to Home initiated. Navigating to home base.'
      }]);
    }, 4000);

    // Simulate return journey
    let progress = 0;
    const startLat = selectedDrone.position.lat;
    const startLng = selectedDrone.position.lng;
    const endLat = selectedDrone.homePosition.lat;
    const endLng = selectedDrone.homePosition.lng;

    const interval = setInterval(() => {
      progress += 0.02;
      if (progress >= 1) {
        progress = 1;
        clearInterval(interval);
        setFailureEvents(prev => [...prev, {
          id: '4',
          timestamp: Date.now(),
          type: 'HOME_REACHED',
          message: 'Successfully returned to home base!'
        }]);
        setSimulationActive(false);
      }

      setRthProgress(progress);
      setCurrentPosition({
        lat: startLat + (endLat - startLat) * progress,
        lng: startLng + (endLng - startLng) * progress,
      });

      const remainingDistance = distanceToHome * (1 - progress);
      setEstimatedTimeToHome(Math.round(remainingDistance / 10)); // Assuming 10 m/s speed
    }, 100);

    simulationRef.current = interval as any;
  };

  const resetSimulation = () => {
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
    }
    setSimulationActive(false);
    setRthProgress(0);
    setCurrentPosition(selectedDrone.position);
    setFailureEvents([]);
    setEstimatedTimeToHome(0);
  };

  useEffect(() => {
    return () => {
      if (simulationRef.current) {
        clearInterval(simulationRef.current);
      }
    };
  }, []);

  const center: [number, number] = [
    (currentPosition.lat + droneWithFailure.homePosition.lat) / 2,
    (currentPosition.lng + droneWithFailure.homePosition.lng) / 2,
  ];

  const rthPath: [number, number][] = [
    [selectedDrone.position.lat, selectedDrone.position.lng],
    [currentPosition.lat, currentPosition.lng],
    [droneWithFailure.homePosition.lat, droneWithFailure.homePosition.lng],
  ];

  return (
    <div className="h-screen w-full flex flex-col bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 border-b border-border/50 glass-panel"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-warning to-red-500 bg-clip-text text-transparent">
              GPS Failure & Return to Home
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Simulate GPS failure and watch the drone navigate home using vision-based navigation
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={simulationActive ? 'destructive' : 'default'}
              onClick={simulationActive ? resetSimulation : startSimulation}
              disabled={simulationActive && rthProgress >= 1}
            >
              {simulationActive ? 'Reset' : 'Start Simulation'}
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 flex min-h-0">
        {/* Main Map Area */}
        <div className="flex-1 relative">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full h-full"
          >
            <MapContainer
              center={center}
              zoom={14}
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
            >
              <MapController center={center} zoom={14} />
              
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />

              {/* Geofence circle */}
              <Circle
                center={[droneWithFailure.homePosition.lat, droneWithFailure.homePosition.lng]}
                radius={2000}
                pathOptions={{
                  color: '#10b981',
                  fillColor: '#10b981',
                  fillOpacity: 0.1,
                  weight: 2,
                  dashArray: '10, 10',
                }}
              />

              {/* Return path */}
              {simulationActive && (
                <Polyline
                  positions={rthPath}
                  pathOptions={{
                    color: '#f59e0b',
                    weight: 3,
                    opacity: 0.8,
                    dashArray: '5, 5',
                  }}
                />
              )}

              {/* Original flight path (before failure) */}
              {selectedDrone.flightPath.length > 1 && (
                <Polyline
                  positions={selectedDrone.flightPath.map(p => [p.lat, p.lng] as [number, number])}
                  pathOptions={{
                    color: '#6b7280',
                    weight: 2,
                    opacity: 0.3,
                  }}
                />
              )}

              {/* Home position */}
              <Marker
                position={[droneWithFailure.homePosition.lat, droneWithFailure.homePosition.lng]}
                icon={homeIcon}
              >
                <Popup>
                  <div className="text-xs font-semibold">HOME BASE</div>
                </Popup>
              </Marker>

              {/* Drone position */}
              <Marker
                position={[currentPosition.lat, currentPosition.lng]}
                icon={createRTHIcon(isReturning)}
              >
                <Popup>
                  <div className="text-xs">
                    <div className="font-semibold mb-1">{droneWithFailure.name}</div>
                    <div className="text-muted-foreground">Status: {isReturning ? 'Returning Home' : 'GPS Lost'}</div>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </motion.div>

          {/* Overlay Info */}
          <div className="absolute top-4 left-4 z-[1000] space-y-2">
            <Card className="glass-panel p-3">
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Distance to Home</span>
                  <span className="font-mono font-semibold">{(distanceToHome / 1000).toFixed(2)} km</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">ETA</span>
                  <span className="font-mono font-semibold">
                    {estimatedTimeToHome > 0 ? `${estimatedTimeToHome}s` : '--'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-mono font-semibold">{(rthProgress * 100).toFixed(0)}%</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <motion.aside
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-96 border-l border-border/50 glass-panel overflow-y-auto"
        >
          <div className="p-4 space-y-4">
            {/* Status Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Navigation Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">GPS Status</span>
                    <div className="flex items-center gap-2">
                      {droneWithFailure.gpsStatus === 'CONNECTED' ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-success" />
                          <span className="text-success text-sm">Connected</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-destructive animate-pulse" />
                          <span className="text-destructive text-sm">Lost</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Navigation Mode</span>
                    <Badge variant={droneWithFailure.navigationMode === 'GPS' ? 'default' : 'secondary'}>
                      {droneWithFailure.navigationMode === 'GPS' ? 'GPS' : 'VISION'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">RTH Status</span>
                    <Badge variant={isReturning ? 'secondary' : 'outline'}>
                      {isReturning ? 'Active' : 'Standby'}
                    </Badge>
                  </div>
                </div>

                {/* Progress Bar */}
                {simulationActive && (
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Return Progress</span>
                      <span className="font-mono font-semibold">{(rthProgress * 100).toFixed(0)}%</span>
                    </div>
                    <Progress value={rthProgress * 100} className="h-2" />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Sensor Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Fallback Systems</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: 'Vision System', status: droneWithFailure.gpsStatus === 'JAMMED' ? 'active' : 'standby', icon: Eye },
                  { name: 'IMU Navigation', status: 'active', icon: Activity },
                  { name: 'Compass', status: 'active', icon: Compass },
                  { name: 'Radio Link', status: 'active', icon: Radio },
                ].map((system) => (
                  <div key={system.name} className="flex items-center justify-between p-2 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-2">
                      <system.icon className={cn(
                        "w-4 h-4",
                        system.status === 'active' ? "text-primary" : "text-muted-foreground"
                      )} />
                      <span className="text-sm font-medium">{system.name}</span>
                    </div>
                    <Badge variant={system.status === 'active' ? 'default' : 'outline'} className="text-xs">
                      {system.status === 'active' ? 'Active' : 'Standby'}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Event Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Event Timeline</CardTitle>
                <CardDescription>GPS failure and recovery events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <AnimatePresence>
                    {failureEvents.map((event, index) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={cn(
                          "flex items-start gap-3 p-3 rounded-lg border",
                          event.type === 'GPS_LOSS' && "border-destructive/50 bg-destructive/10",
                          event.type === 'VISION_ACTIVATED' && "border-primary/50 bg-primary/10",
                          event.type === 'RTH_INITIATED' && "border-warning/50 bg-warning/10",
                          event.type === 'HOME_REACHED' && "border-success/50 bg-success/10"
                        )}
                      >
                        <div className={cn(
                          "w-2 h-2 rounded-full mt-1.5",
                          event.type === 'GPS_LOSS' && "bg-destructive",
                          event.type === 'VISION_ACTIVATED' && "bg-primary",
                          event.type === 'RTH_INITIATED' && "bg-warning",
                          event.type === 'HOME_REACHED' && "bg-success"
                        )} />
                        <div className="flex-1">
                          <div className="text-xs font-semibold mb-1">
                            {event.type === 'GPS_LOSS' && 'GPS Signal Lost'}
                            {event.type === 'VISION_ACTIVATED' && 'Vision System Activated'}
                            {event.type === 'RTH_INITIATED' && 'Return to Home Initiated'}
                            {event.type === 'HOME_REACHED' && 'Home Reached'}
                          </div>
                          <div className="text-xs text-muted-foreground">{event.message}</div>
                          <div className="text-[10px] text-muted-foreground mt-1">
                            {new Date(event.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {failureEvents.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No events yet. Start simulation to see GPS failure handling.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Statistics */}
            {simulationActive && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Return Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2 rounded-lg bg-secondary/50">
                      <div className="text-muted-foreground mb-1">Distance Remaining</div>
                      <div className="font-mono font-semibold text-sm">{(distanceToHome / 1000).toFixed(2)} km</div>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary/50">
                      <div className="text-muted-foreground mb-1">Estimated Time</div>
                      <div className="font-mono font-semibold text-sm">{estimatedTimeToHome}s</div>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary/50">
                      <div className="text-muted-foreground mb-1">Current Speed</div>
                      <div className="font-mono font-semibold text-sm">{droneWithFailure.speed.toFixed(1)} m/s</div>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary/50">
                      <div className="text-muted-foreground mb-1">Altitude</div>
                      <div className="font-mono font-semibold text-sm">{droneWithFailure.altitude.toFixed(0)} m</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
