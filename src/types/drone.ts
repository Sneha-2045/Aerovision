export interface DronePosition {
  lat: number;
  lng: number;
}

export interface DroneData {
  id: string;
  name: string;
  status: 'ACTIVE' | 'IDLE' | 'RETURNING' | 'EMERGENCY';
  gpsStatus: 'CONNECTED' | 'JAMMED' | 'DEGRADED';
  navigationMode: 'GPS' | 'VISION' | 'INERTIAL' | 'ML_PREDICTED';
  battery: number;
  altitude: number;
  speed: number;
  signalStrength: number;
  position: DronePosition;
  homePosition: DronePosition;
  heading: number;
  distanceFromHome: number;
  flightTime: number;
  waypoints: DronePosition[];
  flightPath: DronePosition[];
  returnToHomePath?: DronePosition[];
  mlPredictedPath?: DronePosition[];
}

export interface TelemetryData {
  timestamp: number;
  altitude: number;
  speed: number;
  acceleration: { x: number; y: number; z: number };
  driftError: number;
}

export interface SensorHealth {
  name: string;
  status: 'NORMAL' | 'WARNING' | 'CRITICAL';
  value: number;
  unit: string;
}

export interface MissionLog {
  id: string;
  date: string;
  duration: number;
  distance: number;
  gpsDeniedTime: number;
  avgDrift: number;
  status: 'COMPLETED' | 'ABORTED' | 'FAILED';
  droneId: string;
}

export interface AlertMessage {
  id: string;
  type: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: number;
}
