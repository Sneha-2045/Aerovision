import { useState, useEffect, useCallback, useRef } from 'react';
import { DroneData, TelemetryData } from '@/types/drone';

const INITIAL_DRONES: DroneData[] = [
  {
    id: 'drone-alpha',
    name: 'Drone Alpha',
    status: 'ACTIVE',
    gpsStatus: 'CONNECTED',
    navigationMode: 'GPS',
    battery: 87,
    altitude: 120,
    speed: 45,
    signalStrength: 92,
    position: { lat: 37.7749, lng: -122.4194 },
    homePosition: { lat: 37.7749, lng: -122.4294 },
    heading: 45,
    distanceFromHome: 850,
    flightTime: 1245,
    waypoints: [
      { lat: 37.7759, lng: -122.4184 },
      { lat: 37.7769, lng: -122.4174 },
      { lat: 37.7779, lng: -122.4164 },
    ],
    flightPath: [],
  },
  {
    id: 'drone-beta',
    name: 'Drone Beta',
    status: 'IDLE',
    gpsStatus: 'CONNECTED',
    navigationMode: 'GPS',
    battery: 95,
    altitude: 0,
    speed: 0,
    signalStrength: 98,
    position: { lat: 37.7729, lng: -122.4244 },
    homePosition: { lat: 37.7729, lng: -122.4244 },
    heading: 0,
    distanceFromHome: 0,
    flightTime: 0,
    waypoints: [],
    flightPath: [],
  },
  {
    id: 'drone-gamma',
    name: 'Drone Gamma',
    status: 'RETURNING',
    gpsStatus: 'DEGRADED',
    navigationMode: 'VISION',
    battery: 23,
    altitude: 80,
    speed: 35,
    signalStrength: 67,
    position: { lat: 37.7789, lng: -122.4114 },
    homePosition: { lat: 37.7749, lng: -122.4294 },
    heading: 225,
    distanceFromHome: 1850,
    flightTime: 2890,
    waypoints: [],
    flightPath: [],
  },
];

export function useDroneSimulation() {
  const [drones, setDrones] = useState<DroneData[]>(INITIAL_DRONES);
  const [selectedDroneId, setSelectedDroneId] = useState<string>('drone-alpha');
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryData[]>([]);
  const [gpsAlert, setGpsAlert] = useState<boolean>(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const selectedDrone = drones.find(d => d.id === selectedDroneId) || drones[0];

  const simulateMovement = useCallback(() => {
    setDrones(prevDrones => 
      prevDrones.map(drone => {
        if (drone.status === 'IDLE' || drone.status === 'EMERGENCY') return drone;

        const movementFactor = drone.status === 'RETURNING' ? -0.0001 : 0.0001;
        const randomOffset = () => (Math.random() - 0.5) * 0.0002;
        
        const newPosition = {
          lat: drone.position.lat + movementFactor + randomOffset(),
          lng: drone.position.lng + movementFactor * 0.5 + randomOffset(),
        };

        const newFlightPath = [...drone.flightPath, drone.position].slice(-50);

        // Simulate battery drain
        const batteryDrain = drone.status === 'ACTIVE' ? 0.02 : 0.01;
        const newBattery = Math.max(0, drone.battery - batteryDrain);

        // Simulate altitude and speed variations
        const altitudeVariation = (Math.random() - 0.5) * 2;
        const speedVariation = (Math.random() - 0.5) * 3;

        // Calculate distance from home
        const dx = (newPosition.lat - drone.homePosition.lat) * 111000;
        const dy = (newPosition.lng - drone.homePosition.lng) * 111000 * Math.cos(drone.homePosition.lat * Math.PI / 180);
        const distanceFromHome = Math.sqrt(dx * dx + dy * dy);

        // Random GPS status changes for drama
        let gpsStatus = drone.gpsStatus;
        let navigationMode = drone.navigationMode;
        if (Math.random() < 0.002 && drone.gpsStatus === 'CONNECTED') {
          gpsStatus = 'JAMMED';
          navigationMode = 'VISION';
          setGpsAlert(true);
          setTimeout(() => setGpsAlert(false), 8000);
        } else if (Math.random() < 0.01 && drone.gpsStatus === 'JAMMED') {
          gpsStatus = 'CONNECTED';
          navigationMode = 'GPS';
        }

        return {
          ...drone,
          position: newPosition,
          flightPath: newFlightPath,
          battery: newBattery,
          altitude: Math.max(0, drone.altitude + altitudeVariation),
          speed: drone.status === 'IDLE' ? 0 : Math.max(0, drone.speed + speedVariation),
          distanceFromHome: Math.round(distanceFromHome),
          flightTime: drone.flightTime + 1,
          signalStrength: Math.min(100, Math.max(30, drone.signalStrength + (Math.random() - 0.5) * 2)),
          heading: (drone.heading + (Math.random() - 0.5) * 5) % 360,
          gpsStatus,
          navigationMode,
        };
      })
    );

    // Generate telemetry data
    const currentAltitude = selectedDrone.altitude;
    const currentSpeed = selectedDrone.speed;
    setTelemetryHistory(prev => {
      const newEntry: TelemetryData = {
        timestamp: Date.now(),
        altitude: currentAltitude + (Math.random() - 0.5) * 5,
        speed: currentSpeed + (Math.random() - 0.5) * 3,
        acceleration: {
          x: (Math.random() - 0.5) * 2,
          y: (Math.random() - 0.5) * 2,
          z: 9.8 + (Math.random() - 0.5) * 0.5,
        },
        driftError: Math.random() * 0.5,
      };
      return [...prev.slice(-60), newEntry];
    });
  }, [selectedDrone.altitude, selectedDrone.speed]);

  useEffect(() => {
    intervalRef.current = setInterval(simulateMovement, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [simulateMovement]);

  const triggerGpsFailure = useCallback((droneId: string) => {
    setDrones(prev => prev.map(drone => 
      drone.id === droneId 
        ? { ...drone, gpsStatus: 'JAMMED' as const, navigationMode: 'VISION' as const }
        : drone
    ));
    setGpsAlert(true);
    setTimeout(() => setGpsAlert(false), 8000);
  }, []);

  const executeCommand = useCallback((command: string, droneId: string) => {
    setDrones(prev => prev.map(drone => {
      if (drone.id !== droneId) return drone;
      
      switch (command) {
        case 'START':
          return { ...drone, status: 'ACTIVE' as const };
        case 'PAUSE':
          return { ...drone, status: 'IDLE' as const, speed: 0 };
        case 'RTH':
          return { ...drone, status: 'RETURNING' as const };
        case 'HOVER':
          return { ...drone, speed: 0 };
        case 'ABORT':
          return { ...drone, status: 'EMERGENCY' as const };
        default:
          return drone;
      }
    }));
  }, []);

  return {
    drones,
    selectedDrone,
    selectedDroneId,
    setSelectedDroneId,
    telemetryHistory,
    gpsAlert,
    triggerGpsFailure,
    executeCommand,
  };
}
