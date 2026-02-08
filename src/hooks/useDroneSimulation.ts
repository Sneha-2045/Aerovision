import { useState, useEffect, useCallback, useRef } from 'react';
import { DroneData, TelemetryData } from '@/types/drone';

// Thapar University, Patiala, India coordinates
const THAPAR_UNIVERSITY_LAT = 30.3398;
const THAPAR_UNIVERSITY_LNG = 76.3869;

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
    position: { lat: THAPAR_UNIVERSITY_LAT + 0.003, lng: THAPAR_UNIVERSITY_LNG + 0.002 },
    homePosition: { lat: THAPAR_UNIVERSITY_LAT + 0.001, lng: THAPAR_UNIVERSITY_LNG + 0.001 },
    heading: 45,
    distanceFromHome: 850,
    flightTime: 1245,
    waypoints: [
      { lat: THAPAR_UNIVERSITY_LAT + 0.004, lng: THAPAR_UNIVERSITY_LNG + 0.003 },
      { lat: THAPAR_UNIVERSITY_LAT + 0.005, lng: THAPAR_UNIVERSITY_LNG + 0.004 },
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
    position: { lat: THAPAR_UNIVERSITY_LAT - 0.002, lng: THAPAR_UNIVERSITY_LNG + 0.003 },
    homePosition: { lat: THAPAR_UNIVERSITY_LAT - 0.002, lng: THAPAR_UNIVERSITY_LNG + 0.003 },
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
    position: { lat: THAPAR_UNIVERSITY_LAT - 0.004, lng: THAPAR_UNIVERSITY_LNG - 0.003 },
    homePosition: { lat: THAPAR_UNIVERSITY_LAT - 0.001, lng: THAPAR_UNIVERSITY_LNG - 0.001 },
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

  // Generate ML predicted path when GPS is lost
  const generateMLPredictedPath = useCallback((startPos: { lat: number; lng: number }, homePos: { lat: number; lng: number }) => {
    const path: { lat: number; lng: number }[] = [];
    const steps = 20;
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Use object detection landmarks to create a path
      // Simulate ML model predicting waypoints based on visual features
      const lat = startPos.lat + (homePos.lat - startPos.lat) * t;
      const lng = startPos.lng + (homePos.lng - startPos.lng) * t;
      
      // Add some variation to simulate object detection waypoints
      const variation = 0.0001 * Math.sin(t * Math.PI * 2) * (1 - t);
      path.push({
        lat: lat + variation,
        lng: lng + variation * 0.5,
      });
    }
    
    return path;
  }, []);

  // Generate return to home path
  const generateReturnToHomePath = useCallback((startPos: { lat: number; lng: number }, homePos: { lat: number; lng: number }) => {
    const path: { lat: number; lng: number }[] = [];
    const steps = 15;
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lat = startPos.lat + (homePos.lat - startPos.lat) * t;
      const lng = startPos.lng + (homePos.lng - startPos.lng) * t;
      path.push({ lat, lng });
    }
    
    return path;
  }, []);

  const simulateMovement = useCallback(() => {
    setDrones(prevDrones => 
      prevDrones.map(drone => {
        if (drone.status === 'IDLE' || drone.status === 'EMERGENCY') return drone;

        let newPosition = drone.position;
        let navigationMode = drone.navigationMode;

        // Handle RETURNING status - move towards home
        if (drone.status === 'RETURNING') {
          const dx = (drone.homePosition.lat - drone.position.lat) * 111000;
          const dy = (drone.homePosition.lng - drone.position.lng) * 111000 * Math.cos(drone.position.lat * Math.PI / 180);
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance > 30) {
            // Move towards home along return path if available
            if (drone.returnToHomePath && drone.returnToHomePath.length > 0) {
              // Find closest point on path and move towards next point
              let closestIdx = 0;
              let minDist = Infinity;
              drone.returnToHomePath.forEach((point, idx) => {
                const dist = Math.sqrt(
                  Math.pow((point.lat - drone.position.lat) * 111000, 2) +
                  Math.pow((point.lng - drone.position.lng) * 111000 * Math.cos(drone.position.lat * Math.PI / 180), 2)
                );
                if (dist < minDist) {
                  minDist = dist;
                  closestIdx = idx;
                }
              });
              
              const nextIdx = Math.min(closestIdx + 1, drone.returnToHomePath.length - 1);
              const target = drone.returnToHomePath[nextIdx];
              const stepSize = 0.00015; // Increased for visibility
              const latStep = (target.lat - drone.position.lat) * stepSize * 20;
              const lngStep = (target.lng - drone.position.lng) * stepSize * 20;
              
              newPosition = {
                lat: drone.position.lat + latStep,
                lng: drone.position.lng + lngStep,
              };
            } else {
              // Direct path to home
              const stepSize = 0.00015; // Increased for visibility
              const latStep = (drone.homePosition.lat - drone.position.lat) * stepSize * 20;
              const lngStep = (drone.homePosition.lng - drone.position.lng) * stepSize * 20;
              
              newPosition = {
                lat: drone.position.lat + latStep,
                lng: drone.position.lng + lngStep,
              };
            }
          } else {
            // Reached home - reset status
            newPosition = drone.homePosition;
            if (drone.status === 'RETURNING') {
              // Keep returning status but at home
            }
          }
        } else if (drone.gpsStatus === 'JAMMED' && drone.mlPredictedPath && drone.mlPredictedPath.length > 0) {
          // Follow ML predicted path when GPS is lost
          let closestIdx = 0;
          let minDist = Infinity;
          drone.mlPredictedPath.forEach((point, idx) => {
            const dist = Math.sqrt(
              Math.pow((point.lat - drone.position.lat) * 111000, 2) +
              Math.pow((point.lng - drone.position.lng) * 111000 * Math.cos(drone.position.lat * Math.PI / 180), 2)
            );
            if (dist < minDist) {
              minDist = dist;
              closestIdx = idx;
            }
          });
          
          const nextIdx = Math.min(closestIdx + 1, drone.mlPredictedPath.length - 1);
          const target = drone.mlPredictedPath[nextIdx];
          const stepSize = 0.00015; // Increased for visibility
          const latStep = (target.lat - drone.position.lat) * stepSize * 20;
          const lngStep = (target.lng - drone.position.lng) * stepSize * 20;
          
          newPosition = {
            lat: drone.position.lat + latStep,
            lng: drone.position.lng + lngStep,
          };
        } else {
          // Normal movement - only if ACTIVE
          if (drone.status === 'ACTIVE') {
            const movementFactor = 0.0001;
            const randomOffset = () => (Math.random() - 0.5) * 0.0002;
            
            newPosition = {
              lat: drone.position.lat + movementFactor + randomOffset(),
              lng: drone.position.lng + movementFactor * 0.5 + randomOffset(),
            };
          }
        }

        // Handle ML predicted path when GPS is lost
        let mlPredictedPath = drone.mlPredictedPath;
        if (drone.gpsStatus === 'JAMMED' && !mlPredictedPath) {
          mlPredictedPath = generateMLPredictedPath(drone.position, drone.homePosition);
        } else if (drone.gpsStatus === 'CONNECTED') {
          mlPredictedPath = undefined;
        }

        // Handle return to home path
        let returnToHomePath = drone.returnToHomePath;
        if (drone.status === 'RETURNING' && !returnToHomePath) {
          returnToHomePath = generateReturnToHomePath(drone.position, drone.homePosition);
        } else if (drone.status !== 'RETURNING') {
          returnToHomePath = undefined;
        }

        // Update navigation mode based on GPS status
        if (drone.gpsStatus === 'JAMMED') {
          navigationMode = 'ML_PREDICTED';
        } else if (drone.gpsStatus === 'CONNECTED') {
          navigationMode = 'GPS';
        }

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

        // Random GPS status changes for drama (but preserve ML path if already set)
        let gpsStatus = drone.gpsStatus;
        if (Math.random() < 0.002 && drone.gpsStatus === 'CONNECTED') {
          gpsStatus = 'JAMMED';
          navigationMode = 'ML_PREDICTED';
          if (!mlPredictedPath) {
            mlPredictedPath = generateMLPredictedPath(drone.position, drone.homePosition);
          }
          setGpsAlert(true);
          setTimeout(() => setGpsAlert(false), 8000);
        } else if (Math.random() < 0.01 && drone.gpsStatus === 'JAMMED') {
          gpsStatus = 'CONNECTED';
          navigationMode = 'GPS';
          mlPredictedPath = undefined;
        }

        return {
          ...drone,
          position: newPosition,
          flightPath: newFlightPath,
          returnToHomePath,
          mlPredictedPath,
          battery: newBattery,
          altitude: Math.max(0, drone.altitude + altitudeVariation),
          speed: Math.max(0, drone.speed + speedVariation),
          distanceFromHome: Math.round(distanceFromHome),
          flightTime: drone.flightTime + 1,
          signalStrength: Math.min(100, Math.max(30, drone.signalStrength + (Math.random() - 0.5) * 2)),
          heading: (drone.heading + (Math.random() - 0.5) * 5) % 360,
          gpsStatus,
          navigationMode,
        };
      })
    );

    // Generate telemetry data for selected drone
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
  }, [selectedDrone.altitude, selectedDrone.speed, selectedDrone.id]);

  useEffect(() => {
    intervalRef.current = setInterval(simulateMovement, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [simulateMovement]);

  const triggerGpsFailure = useCallback((droneId: string) => {
    setDrones(prev => prev.map(drone => {
      if (drone.id !== droneId) return drone;
      
      const mlPath = generateMLPredictedPath(drone.position, drone.homePosition);
      return { 
        ...drone, 
        gpsStatus: 'JAMMED' as const, 
        navigationMode: 'ML_PREDICTED' as const,
        mlPredictedPath: mlPath,
      };
    }));
    setGpsAlert(true);
    setTimeout(() => setGpsAlert(false), 8000);
  }, [generateMLPredictedPath]);

  const executeCommand = useCallback((command: string, droneId: string) => {
    setDrones(prev => prev.map(drone => {
      if (drone.id !== droneId) return drone;
      
      switch (command) {
        case 'START':
          return { ...drone, status: 'ACTIVE' as const };
        case 'PAUSE':
          return { ...drone, status: 'IDLE' as const, speed: 0 };
        case 'RTH':
          const rthPath = generateReturnToHomePath(drone.position, drone.homePosition);
          return { 
            ...drone, 
            status: 'RETURNING' as const,
            returnToHomePath: rthPath,
          };
        case 'HOVER':
          return { ...drone, speed: 0 };
        case 'ABORT':
          return { ...drone, status: 'EMERGENCY' as const };
        default:
          return drone;
      }
    }));
  }, [generateReturnToHomePath]);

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
