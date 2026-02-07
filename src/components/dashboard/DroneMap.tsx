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

// Custom drone icon
const createDroneIcon = (isSelected: boolean, status: string) => {
  const color = status === 'ACTIVE' ? '#22d3ee' : status === 'RETURNING' ? '#f59e0b' : status === 'EMERGENCY' ? '#ef4444' : '#6b7280';
  const size = isSelected ? 40 : 32;
  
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
          inset: 0;
          background: ${color}20;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        "></div>
        <svg width="${size * 0.6}" height="${size * 0.6}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L4 8L12 14L20 8L12 2Z" fill="${color}" stroke="${color}" stroke-width="1.5"/>
          <path d="M4 12L12 18L20 12" stroke="${color}" stroke-width="1.5"/>
          <path d="M4 16L12 22L20 16" stroke="${color}" stroke-width="1.5"/>
        </svg>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

// Home point icon
const homeIcon = L.divIcon({
  className: 'home-marker',
  html: `
    <div style="
      width: 24px;
      height: 24px;
      background: #10b981;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 15px #10b98180;
    "></div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

// Waypoint icon
const waypointIcon = L.divIcon({
  className: 'waypoint-marker',
  html: `
    <div style="
      width: 16px;
      height: 16px;
      background: #8b5cf6;
      border-radius: 4px;
      border: 2px solid white;
      transform: rotate(45deg);
      box-shadow: 0 0 10px #8b5cf680;
    "></div>
  `,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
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
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {/* Geofencing circle for selected drone */}
        <Circle
          center={[selectedDrone.homePosition.lat, selectedDrone.homePosition.lng]}
          radius={2000}
          pathOptions={{
            color: '#22d3ee',
            fillColor: '#22d3ee',
            fillOpacity: 0.05,
            weight: 1,
            dashArray: '10, 10',
          }}
        />

        {/* Flight paths */}
        {drones.map(drone => (
          drone.flightPath.length > 1 && (
            <Polyline
              key={`path-${drone.id}`}
              positions={drone.flightPath.map(p => [p.lat, p.lng] as [number, number])}
              pathOptions={{
                color: drone.id === selectedDrone.id ? '#22d3ee' : '#6b7280',
                weight: 2,
                opacity: drone.id === selectedDrone.id ? 0.8 : 0.3,
              }}
            />
          )
        ))}

        {/* Home position */}
        <Marker
          position={[selectedDrone.homePosition.lat, selectedDrone.homePosition.lng]}
          icon={homeIcon}
        >
          <Popup className="drone-popup">
            <div className="text-xs font-semibold">HOME BASE</div>
          </Popup>
        </Marker>

        {/* Waypoints */}
        {selectedDrone.waypoints.map((wp, idx) => (
          <Marker
            key={`wp-${idx}`}
            position={[wp.lat, wp.lng]}
            icon={waypointIcon}
          >
            <Popup>
              <div className="text-xs font-semibold">Waypoint {idx + 1}</div>
            </Popup>
          </Marker>
        ))}

        {/* Drone markers */}
        {drones.map(drone => (
          <Marker
            key={drone.id}
            position={[drone.position.lat, drone.position.lng]}
            icon={createDroneIcon(drone.id === selectedDrone.id, drone.status)}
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
      </div>

      {/* Compass */}
      <div className="absolute top-4 right-4 z-20 w-16 h-16 glass-panel rounded-full flex items-center justify-center">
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
