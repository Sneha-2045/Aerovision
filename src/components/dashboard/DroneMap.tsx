import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { DroneData } from '@/types/drone';
import { cn } from '@/lib/utils';

interface DroneMapProps {
  drones: DroneData[];
  selectedDrone: DroneData;
  onSelectDrone: (id: string) => void;
}

// Color scheme for each drone
const DRONE_COLORS: Record<string, string> = {
  'drone-alpha': '#22d3ee', // Cyan
  'drone-beta': '#10b981', // Green
  'drone-gamma': '#f59e0b', // Amber
};

// Custom drone icon with color coding
const createDroneIcon = (droneId: string, isSelected: boolean, status: string) => {
  const baseColor = DRONE_COLORS[droneId] || '#6b7280';
  const color = status === 'ACTIVE' ? baseColor : 
                status === 'RETURNING' ? '#f59e0b' : 
                status === 'EMERGENCY' ? '#ef4444' : 
                '#6b7280';
  const size = isSelected ? 44 : 36;
  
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
          inset: -${isSelected ? 12 : 8}px;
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
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

// Home point icon with color coding
const createHomeIcon = (color: string) => L.divIcon({
  className: 'home-marker',
  html: `
    <div style="
      width: 28px;
      height: 28px;
      background: ${color};
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 20px ${color}80;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
      </svg>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

// Waypoint icon with color coding
const createWaypointIcon = (color: string) => L.divIcon({
  className: 'waypoint-marker',
  html: `
    <div style="
      width: 18px;
      height: 18px;
      background: ${color};
      border-radius: 4px;
      border: 2px solid white;
      transform: rotate(45deg);
      box-shadow: 0 0 12px ${color}80;
    "></div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  const prevCenter = useRef(center);
  
  useEffect(() => {
    if (center[0] !== prevCenter.current[0] || center[1] !== prevCenter.current[1]) {
      map.flyTo(center, map.getZoom(), { duration: 1 });
      prevCenter.current = center;
    }
  }, [center, map]);
  
  return null;
}

export function DroneMap({ drones, selectedDrone, onSelectDrone }: DroneMapProps) {
  const center: [number, number] = [selectedDrone.position.lat, selectedDrone.position.lng];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="relative w-full h-full rounded-2xl overflow-hidden glass-panel glow-border"
    >
      {/* Radar scan overlay */}
      <div className="absolute inset-0 radar-scan z-10 pointer-events-none opacity-30" />
      
      {/* Scanning grid lines */}
      <div className="absolute inset-0 grid-background z-10 pointer-events-none opacity-50" />

      <MapContainer
        center={center}
        zoom={14}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <MapController center={center} />
        
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* Geofencing circles for all drones with color coding */}
        {drones.map(drone => {
          const droneColor = DRONE_COLORS[drone.id] || '#6b7280';
          return (
            <Circle
              key={`geofence-${drone.id}`}
              center={[drone.homePosition.lat, drone.homePosition.lng]}
              radius={2000}
              pathOptions={{
                color: droneColor,
                fillColor: droneColor,
                fillOpacity: drone.id === selectedDrone.id ? 0.08 : 0.03,
                weight: drone.id === selectedDrone.id ? 2 : 1,
                dashArray: '10, 10',
              }}
            />
          );
        })}

        {/* ML Predicted Path (when GPS is lost) - Orange dashed */}
        {drones.map(drone => (
          drone.mlPredictedPath && drone.mlPredictedPath.length > 1 && (
            <Polyline
              key={`ml-path-${drone.id}`}
              positions={drone.mlPredictedPath.map(p => [p.lat, p.lng] as [number, number])}
              pathOptions={{
                color: '#f59e0b',
                weight: 4,
                opacity: 0.8,
                dashArray: '20, 10',
              }}
            />
          )
        ))}

        {/* Return to Home Path - Green dashed */}
        {drones.map(drone => (
          drone.returnToHomePath && drone.returnToHomePath.length > 1 && (
            <Polyline
              key={`rth-path-${drone.id}`}
              positions={drone.returnToHomePath.map(p => [p.lat, p.lng] as [number, number])}
              pathOptions={{
                color: '#10b981',
                weight: 4,
                opacity: 0.9,
                dashArray: '15, 8',
              }}
            />
          )
        ))}

        {/* Current Flight paths - Color coded per drone */}
        {drones.map(drone => {
          const droneColor = DRONE_COLORS[drone.id] || '#6b7280';
          return (
            drone.flightPath.length > 1 && (
              <Polyline
                key={`path-${drone.id}`}
                positions={drone.flightPath.map(p => [p.lat, p.lng] as [number, number])}
                pathOptions={{
                  color: droneColor,
                  weight: drone.id === selectedDrone.id ? 3 : 2,
                  opacity: drone.id === selectedDrone.id ? 0.9 : 0.5,
                }}
              />
            )
          );
        })}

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

        {/* Home positions for all drones with color coding */}
        {drones.map(drone => {
          const droneColor = DRONE_COLORS[drone.id] || '#10b981';
          return (
            <Marker
              key={`home-${drone.id}`}
              position={[drone.homePosition.lat, drone.homePosition.lng]}
              icon={createHomeIcon(droneColor)}
            >
              <Popup className="drone-popup">
                <div className="text-xs font-semibold">{drone.name} - HOME BASE</div>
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

        {/* Waypoints for all drones with color coding */}
        {drones.map(drone => {
          const droneColor = DRONE_COLORS[drone.id] || '#8b5cf6';
          return drone.waypoints.map((wp, idx) => (
            <Marker
              key={`wp-${drone.id}-${idx}`}
              position={[wp.lat, wp.lng]}
              icon={createWaypointIcon(droneColor)}
            >
              <Popup>
                <div className="text-xs font-semibold">{drone.name} - Waypoint {idx + 1}</div>
              </Popup>
            </Marker>
          ));
        })}

        {/* Drone markers with color coding */}
        {drones.map(drone => (
          <Marker
            key={drone.id}
            position={[drone.position.lat, drone.position.lng]}
            icon={createDroneIcon(drone.id, drone.id === selectedDrone.id, drone.status)}
            eventHandlers={{
              click: () => onSelectDrone(drone.id),
            }}
          >
            <Popup>
              <DronePopupContent drone={drone} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map overlay info */}
      <div className="absolute bottom-4 left-4 z-20 glass-panel rounded-xl px-3 py-2 text-xs font-mono">
        <div className="text-muted-foreground">COORDINATES</div>
        <div className="text-primary">
          {selectedDrone.position.lat.toFixed(6)}, {selectedDrone.position.lng.toFixed(6)}
        </div>
        {selectedDrone.mlPredictedPath && (
          <div className="mt-2 pt-2 border-t border-border/50">
            <div className="text-warning text-[10px]">ML PREDICTED PATH ACTIVE</div>
            <div className="text-muted-foreground text-[10px]">Using object detection</div>
          </div>
        )}
        {selectedDrone.returnToHomePath && (
          <div className="mt-2 pt-2 border-t border-border/50">
            <div className="text-success text-[10px]">RETURNING TO HOME</div>
            <div className="text-muted-foreground text-[10px]">
              {selectedDrone.distanceFromHome}m remaining
            </div>
          </div>
        )}
      </div>

      {/* Map Legend */}
      <div className="absolute top-4 right-4 z-20 glass-panel rounded-xl px-3 py-2 text-xs">
        <div className="font-semibold mb-2 text-muted-foreground">LEGEND</div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="w-3 h-1 bg-cyan-500" />
            <span>Flight Path (Alpha)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-1 bg-green-500" />
            <span>Flight Path (Beta)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-1 bg-amber-500" />
            <span>Flight Path (Gamma)</span>
          </div>
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50">
            <div className="w-3 h-1 bg-green-500" style={{ borderStyle: 'dashed' }} />
            <span>Return to Home</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-1 bg-amber-500 border border-amber-400" style={{ borderStyle: 'dashed' }} />
            <span>ML Predicted Path</span>
          </div>
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50">
            <div className="w-3 h-3 rounded-full bg-cyan-500 border-2 border-white" />
            <span>Home (Alpha)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500 border-2 border-white" />
            <span>Home (Beta)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500 border-2 border-white" />
            <span>Home (Gamma)</span>
          </div>
        </div>
        {selectedDrone.mlPredictedPath && (
          <div className="mt-3 pt-3 border-t border-border/50">
            <div className="text-warning text-[10px] font-semibold">🤖 ML NAVIGATION ACTIVE</div>
            <div className="text-muted-foreground text-[10px]">Using object detection</div>
          </div>
        )}
        {selectedDrone.returnToHomePath && (
          <div className="mt-3 pt-3 border-t border-border/50">
            <div className="text-success text-[10px] font-semibold">🏠 RETURNING HOME</div>
            <div className="text-muted-foreground text-[10px]">
              {selectedDrone.distanceFromHome}m remaining
            </div>
          </div>
        )}
      </div>

      {/* Compass */}
      <div className="absolute bottom-20 right-4 z-20 w-16 h-16 glass-panel rounded-full flex items-center justify-center">
        <div 
          className="w-12 h-12 relative"
          style={{ transform: `rotate(${selectedDrone.heading}deg)` }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[12px] border-l-transparent border-r-transparent border-b-primary" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary" />
        </div>
      </div>
    </motion.div>
  );
}

function DronePopupContent({ drone }: { drone: DroneData }) {
  return (
    <div className="p-2 min-w-[180px] bg-card text-foreground">
      <div className="flex items-center gap-2 mb-3">
        <div className={cn(
          "w-2 h-2 rounded-full",
          drone.status === 'ACTIVE' && "status-dot-active",
          drone.status === 'RETURNING' && "status-dot-warning",
          drone.status === 'EMERGENCY' && "status-dot-critical",
          drone.status === 'IDLE' && "bg-muted-foreground"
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
            drone.navigationMode === 'GPS' ? "text-success" : "text-warning"
          )}>
            {drone.navigationMode}
          </div>
        </div>
      </div>
    </div>
  );
}
