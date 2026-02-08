import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MapPin, 
  Navigation, 
  Radio, 
  Battery, 
  Gauge,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Home,
  Plane,
  Circle as CircleIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { DroneData } from '@/types/drone';

// Color scheme for each drone
const DRONE_COLORS: Record<string, string> = {
  'drone-alpha': '#22d3ee', // Cyan
  'drone-beta': '#10b981', // Green
  'drone-gamma': '#f59e0b', // Amber
};

// Custom drone icon with color coding
const createDroneIcon = (drone: DroneData, isSelected: boolean) => {
  const baseColor = DRONE_COLORS[drone.id] || '#6b7280';
  const color = drone.status === 'ACTIVE' ? baseColor : 
                drone.status === 'RETURNING' ? '#f59e0b' : 
                drone.status === 'EMERGENCY' ? '#ef4444' : 
                '#6b7280';
  const size = isSelected ? 48 : 36;
  const pulseSize = isSelected ? 60 : 48;
  
  return L.divIcon({
    className: 'custom-drone-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
      ">
        <div style="
          position: absolute;
          inset: -${(pulseSize - size) / 2}px;
          background: ${color}30;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        "></div>
        <div style="
          position: absolute;
          inset: 0;
          background: ${color}20;
          border-radius: 50%;
          border: 2px solid ${color};
        "></div>
        <svg width="${size * 0.7}" height="${size * 0.7}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L4 8L12 14L20 8L12 2Z" fill="${color}" stroke="white" stroke-width="1"/>
          <path d="M4 12L12 18L20 12" stroke="${color}" stroke-width="1.5"/>
        </svg>
        ${drone.gpsStatus === 'JAMMED' ? `
          <div style="
            position: absolute;
            top: -8px;
            right: -8px;
            width: 16px;
            height: 16px;
            background: #ef4444;
            border-radius: 50%;
            border: 2px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <span style="color: white; font-size: 10px; font-weight: bold;">!</span>
          </div>
        ` : ''}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

// Home base icon with color coding
const createHomeIcon = (color: string) => L.divIcon({
  className: 'home-marker',
  html: `
    <div style="
      width: 32px;
      height: 32px;
      background: ${color};
      border-radius: 50%;
      border: 4px solid white;
      box-shadow: 0 0 20px ${color}80;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
      </svg>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// Map bounds controller
function MapBoundsController({ drones }: { drones: DroneData[] }) {
  const map = useMap();
  const [boundsSet, setBoundsSet] = useState(false);

  useEffect(() => {
    if (drones.length > 0 && !boundsSet) {
      const bounds = L.latLngBounds(
        drones.map(d => [d.position.lat, d.position.lng] as [number, number])
      );
      // Also include home positions
      drones.forEach(d => {
        bounds.extend([d.homePosition.lat, d.homePosition.lng]);
      });
      map.fitBounds(bounds, { padding: [50, 50] });
      setBoundsSet(true);
    }
  }, [drones, map, boundsSet]);

  return null;
}

// Auto-center on selected drone
function AutoCenterController({ center }: { center: [number, number] }) {
  const map = useMap();
  const prevCenter = useRef(center);
  
  useEffect(() => {
    if (center[0] !== prevCenter.current[0] || center[1] !== prevCenter.current[1]) {
      map.flyTo(center, map.getZoom(), { duration: 1.5 });
      prevCenter.current = center;
    }
  }, [center, map]);
  
  return null;
}

export default function DroneLocationsMap() {
  const { drones, selectedDrone, selectedDroneId, setSelectedDroneId } = useDroneSimulation();
  const [mapView, setMapView] = useState<'all' | 'selected'>('all');
  const [showFlightPaths, setShowFlightPaths] = useState(true);
  const [showGeofences, setShowGeofences] = useState(true);

  // Thapar University, Patiala, India
  const THAPAR_UNIVERSITY_LAT = 30.3398;
  const THAPAR_UNIVERSITY_LNG = 76.3869;
  
  const center: [number, number] = mapView === 'all' 
    ? [THAPAR_UNIVERSITY_LAT, THAPAR_UNIVERSITY_LNG] // Thapar University center
    : [selectedDrone.position.lat, selectedDrone.position.lng];

  const activeDrones = drones.filter(d => d.status !== 'IDLE');
  const totalDistance = drones.reduce((sum, d) => sum + d.distanceFromHome, 0);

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
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
              Fleet Locations
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Real-time tracking of all drones on OpenStreetMap
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-cyan-500 animate-pulse" />
              <span className="text-muted-foreground">Active:</span>
              <span className="font-semibold">{activeDrones.length}/{drones.length}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMapView(mapView === 'all' ? 'selected' : 'all')}
            >
              {mapView === 'all' ? 'Focus Selected' : 'Show All'}
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 flex min-h-0">
        {/* Map */}
        <div className="flex-1 relative">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
            >
              <MapBoundsController drones={drones} />
              {mapView === 'selected' && <AutoCenterController center={center} />}
              
              {/* OpenStreetMap Tile Layer */}
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />

              {/* Geofencing circles with color coding */}
              {showGeofences && drones.map(drone => {
                const droneColor = DRONE_COLORS[drone.id] || '#6b7280';
                return (
                  <Circle
                    key={`geofence-${drone.id}`}
                    center={[drone.homePosition.lat, drone.homePosition.lng]}
                    radius={2000}
                    pathOptions={{
                      color: droneColor,
                      fillColor: droneColor,
                      fillOpacity: drone.id === selectedDroneId ? 0.08 : 0.03,
                      weight: drone.id === selectedDroneId ? 2 : 1,
                      dashArray: '10, 10',
                    }}
                  />
                );
              })}

              {/* Flight paths with color coding */}
              {showFlightPaths && drones.map(drone => {
                const droneColor = DRONE_COLORS[drone.id] || '#6b7280';
                return (
                  drone.flightPath.length > 1 && (
                    <Polyline
                      key={`path-${drone.id}`}
                      positions={drone.flightPath.map(p => [p.lat, p.lng] as [number, number])}
                      pathOptions={{
                        color: droneColor,
                        weight: drone.id === selectedDroneId ? 3 : 2,
                        opacity: drone.id === selectedDroneId ? 0.9 : 0.5,
                      }}
                    />
                  )
                );
              })}

              {/* Return to Home paths - Green dashed */}
              {showReturnPaths && drones.map(drone => (
                drone.returnToHomePath && drone.returnToHomePath.length > 1 && (
                  <Polyline
                    key={`rth-path-${drone.id}`}
                    positions={drone.returnToHomePath.map(p => [p.lat, p.lng] as [number, number])}
                    pathOptions={{
                      color: '#10b981', // Green for RTH
                      weight: 4,
                      opacity: 0.9,
                      dashArray: '15, 8',
                    }}
                  />
                )
              ))}

              {/* ML Predicted paths - Orange dashed */}
              {showMlPaths && drones.map(drone => (
                drone.mlPredictedPath && drone.mlPredictedPath.length > 1 && (
                  <Polyline
                    key={`ml-path-${drone.id}`}
                    positions={drone.mlPredictedPath.map(p => [p.lat, p.lng] as [number, number])}
                    pathOptions={{
                      color: '#f59e0b', // Orange for ML Predicted
                      weight: 4,
                      opacity: 0.8,
                      dashArray: '20, 10',
                    }}
                  />
                )
              ))}

              {/* Planned paths to waypoints */}
              {drones.map(drone => {
                const droneColor = DRONE_COLORS[drone.id] || '#6b7280';
                if (drone.waypoints.length > 0) {
                  const waypointPath = [drone.position, ...drone.waypoints];
                  return (
                    <Polyline
                      key={`waypoint-path-${drone.id}`}
                      positions={waypointPath.map(p => [p.lat, p.lng] as [number, number])}
                      pathOptions={{
                        color: droneColor,
                        weight: 2,
                        opacity: 0.4,
                        dashArray: '5, 5',
                      }}
                    />
                  );
                }
                return null;
              })}

              {/* Home positions with color coding */}
              {drones.map(drone => {
                const droneColor = DRONE_COLORS[drone.id] || '#10b981';
                return (
                  <Marker
                    key={`home-${drone.id}`}
                    position={[drone.homePosition.lat, drone.homePosition.lng]}
                    icon={createHomeIcon(droneColor)}
                  >
                    <Popup>
                      <div className="text-xs font-semibold">{drone.name} - Home Base</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {drone.homePosition.lat.toFixed(6)}, {drone.homePosition.lng.toFixed(6)}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Distance: {(drone.distanceFromHome / 1000).toFixed(2)} km
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Drone markers */}
              {drones.map(drone => (
                <Marker
                  key={drone.id}
                  position={[drone.position.lat, drone.position.lng]}
                  icon={createDroneIcon(drone, drone.id === selectedDroneId)}
                  eventHandlers={{
                    click: () => setSelectedDroneId(drone.id),
                  }}
                >
                  <Popup className="drone-popup">
                    <DronePopupContent drone={drone} />
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </motion.div>

          {/* Map Controls Overlay */}
          <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
            <Card className="glass-panel p-3">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-muted-foreground mb-2">Map Controls</div>
                <Button
                  variant={showFlightPaths ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShowFlightPaths(!showFlightPaths)}
                  className="w-full"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  {showFlightPaths ? 'Hide' : 'Show'} Paths
                </Button>
                <Button
                  variant={showGeofences ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShowGeofences(!showGeofences)}
                  className="w-full"
                >
                  <CircleIcon className="w-4 h-4 mr-2" />
                  {showGeofences ? 'Hide' : 'Show'} Geofences
                </Button>
              </div>
            </Card>
            
            {/* Legend */}
            <Card className="glass-panel p-3">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-muted-foreground mb-2">Legend</div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-cyan-500 border-2 border-white" />
                    <span>Active Drone</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-amber-500 border-2 border-white" />
                    <span>Returning</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-white" />
                    <span>Emergency</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white" />
                    <span>Home Base</span>
                  </div>
                  <div className="flex items-center gap-2 pt-1 border-t border-border/50">
                    <div className="w-3 h-3 rounded bg-red-500 border border-white flex items-center justify-center">
                      <span className="text-[8px] text-white font-bold">!</span>
                    </div>
                    <span>GPS Lost</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Stats Overlay */}
          <div className="absolute bottom-4 left-4 z-[1000]">
            <Card className="glass-panel p-3">
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Total Distance</span>
                  <span className="font-mono font-semibold">{(totalDistance / 1000).toFixed(2)} km</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Active Drones</span>
                  <span className="font-mono font-semibold">{activeDrones.length}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Avg Altitude</span>
                  <span className="font-mono font-semibold">
                    {Math.round(drones.reduce((sum, d) => sum + d.altitude, 0) / drones.length)} m
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Sidebar - Drone List */}
        <motion.aside
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-80 border-l border-border/50 glass-panel overflow-y-auto"
        >
          <div className="p-4 space-y-4">
            <div>
              <h2 className="text-lg font-semibold mb-2">Fleet Status</h2>
              <p className="text-sm text-muted-foreground">
                Click on a drone to view details or select it on the map
              </p>
            </div>

            <div className="space-y-3">
              {drones.map(drone => (
                <Card
                  key={drone.id}
                  className={cn(
                    "cursor-pointer transition-all hover:border-primary/50",
                    drone.id === selectedDroneId && "border-primary bg-primary/5"
                  )}
                  onClick={() => setSelectedDroneId(drone.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Plane className={cn(
                            "w-4 h-4",
                            drone.id === selectedDroneId && "text-primary"
                          )} />
                          <span className="font-semibold">{drone.name}</span>
                        </div>
                        <Badge 
                          variant={
                            drone.status === 'ACTIVE' ? 'default' :
                            drone.status === 'RETURNING' ? 'secondary' :
                            drone.status === 'EMERGENCY' ? 'destructive' : 'outline'
                          }
                          className="text-xs"
                        >
                          {drone.status}
                        </Badge>
                      </div>
                      {drone.id === selectedDroneId && (
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs mt-3">
                      <div>
                        <div className="text-muted-foreground flex items-center gap-1">
                          <Battery className="w-3 h-3" />
                          Battery
                        </div>
                        <div className="font-mono font-semibold">{drone.battery.toFixed(0)}%</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground flex items-center gap-1">
                          <Gauge className="w-3 h-3" />
                          Altitude
                        </div>
                        <div className="font-mono font-semibold">{drone.altitude.toFixed(0)}m</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground flex items-center gap-1">
                          <Navigation className="w-3 h-3" />
                          Speed
                        </div>
                        <div className="font-mono font-semibold">{drone.speed.toFixed(1)} m/s</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground flex items-center gap-1">
                          <Radio className="w-3 h-3" />
                          Signal
                        </div>
                        <div className="font-mono font-semibold">{drone.signalStrength.toFixed(0)}%</div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-border/50">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">GPS Status</span>
                        <div className="flex items-center gap-1">
                          {drone.gpsStatus === 'CONNECTED' ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-success" />
                              <span className="text-success">Connected</span>
                            </>
                          ) : drone.gpsStatus === 'JAMMED' ? (
                            <>
                              <XCircle className="w-3 h-3 text-destructive" />
                              <span className="text-destructive">Jammed</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-3 h-3 text-warning" />
                              <span className="text-warning">Degraded</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs mt-1">
                        <span className="text-muted-foreground">Mode</span>
                        <Badge variant="outline" className="text-xs">
                          {drone.navigationMode}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}

function DronePopupContent({ drone }: { drone: DroneData }) {
  return (
    <div className="p-2 min-w-[200px] bg-card text-foreground">
      <div className="flex items-center gap-2 mb-3">
        <div className={cn(
          "w-2 h-2 rounded-full",
          drone.status === 'ACTIVE' && "bg-cyan-500",
          drone.status === 'RETURNING' && "bg-amber-500",
          drone.status === 'EMERGENCY' && "bg-red-500",
          drone.status === 'IDLE' && "bg-gray-500"
        )} />
        <span className="font-semibold">{drone.name}</span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <div className="text-muted-foreground">Battery</div>
          <div className="font-mono font-semibold">{drone.battery.toFixed(0)}%</div>
        </div>
        <div>
          <div className="text-muted-foreground">Altitude</div>
          <div className="font-mono font-semibold">{drone.altitude.toFixed(0)}m</div>
        </div>
        <div>
          <div className="text-muted-foreground">Speed</div>
          <div className="font-mono font-semibold">{drone.speed.toFixed(1)} m/s</div>
        </div>
        <div>
          <div className="text-muted-foreground">Signal</div>
          <div className="font-mono font-semibold">{drone.signalStrength.toFixed(0)}%</div>
        </div>
        <div className="col-span-2">
          <div className="text-muted-foreground">Mode</div>
          <div className={cn(
            "font-mono font-semibold",
            drone.navigationMode === 'GPS' ? "text-green-500" : "text-amber-500"
          )}>
            {drone.navigationMode}
          </div>
        </div>
        <div className="col-span-2">
          <div className="text-muted-foreground">Distance from Home</div>
          <div className="font-mono font-semibold">{(drone.distanceFromHome / 1000).toFixed(2)} km</div>
        </div>
      </div>
    </div>
  );
}
