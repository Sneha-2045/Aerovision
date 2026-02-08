import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { TopStatusBar } from '@/components/dashboard/TopStatusBar';
import { DroneMap } from '@/components/dashboard/DroneMap';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { MissionControl } from '@/components/dashboard/MissionControl';
import { SensorPanel } from '@/components/dashboard/SensorPanel';
import { TelemetryCharts } from '@/components/dashboard/TelemetryCharts';
import { BottomTelemetryStrip } from '@/components/dashboard/BottomTelemetryStrip';
import { GpsAlertBanner } from '@/components/dashboard/GpsAlertBanner';
import { FlightLogsDrawer } from '@/components/dashboard/FlightLogsDrawer';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Button } from '@/components/ui/button';
import { History, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const Index = () => {
  const [logsOpen, setLogsOpen] = useState(false);
  
  const {
    drones,
    selectedDrone,
    selectedDroneId,
    setSelectedDroneId,
    telemetryHistory,
    gpsAlert,
    triggerGpsFailure,
    executeCommand,
  } = useDroneSimulation();

  return (
    <div className="h-screen w-full flex overflow-hidden bg-background grid-background">
      {/* GPS Alert Banner */}
      <GpsAlertBanner visible={gpsAlert} />
      
      {/* Left Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Status Bar */}
        <TopStatusBar
          drones={drones}
          selectedDrone={selectedDrone}
          selectedDroneId={selectedDroneId}
          onSelectDrone={setSelectedDroneId}
        />
        
        {/* Main Content Area */}
        <div className="flex-1 flex min-h-0 p-4 gap-4">
          {/* Center: Map */}
          <div className="flex-1 min-h-0 relative">
            <DroneMap
              drones={drones}
              selectedDrone={selectedDrone}
              onSelectDrone={setSelectedDroneId}
            />
            
            {/* Floating action buttons */}
            <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => triggerGpsFailure(selectedDroneId)}
                className="glass-panel border-warning/30 text-warning hover:bg-warning/10"
              >
                <Zap className="w-4 h-4 mr-2" />
                Simulate GPS Loss
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLogsOpen(true)}
                className="glass-panel"
              >
                <History className="w-4 h-4 mr-2" />
                Flight Logs
              </Button>
            </div>
          </div>
          
          {/* Drone Columns - One for each drone */}
          <div className="flex gap-4 overflow-x-auto overflow-y-hidden">
            {drones.map((drone, index) => (
              <motion.div
                key={drone.id}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className={cn(
                  "w-80 flex flex-col gap-4 overflow-y-auto flex-shrink-0",
                  drone.id === selectedDroneId && "ring-2 ring-primary rounded-lg p-1"
                )}
              >
                {/* Drone Header */}
                <div className="glass-panel rounded-xl p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg">{drone.name}</h3>
                    <div className={cn(
                      "px-2 py-1 rounded-md text-xs font-mono font-bold uppercase",
                      drone.status === 'ACTIVE' && "bg-success/20 text-success",
                      drone.status === 'IDLE' && "bg-muted text-muted-foreground",
                      drone.status === 'RETURNING' && "bg-warning/20 text-warning",
                      drone.status === 'EMERGENCY' && "bg-destructive/20 text-destructive animate-pulse"
                    )}>
                      {drone.status}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className={cn(
                      "px-2 py-1 rounded",
                      drone.gpsStatus === 'CONNECTED' && "bg-success/20 text-success",
                      drone.gpsStatus === 'JAMMED' && "bg-destructive/20 text-destructive",
                      drone.gpsStatus === 'DEGRADED' && "bg-warning/20 text-warning"
                    )}>
                      {drone.gpsStatus} GPS
                    </div>
                    <div className={cn(
                      "px-2 py-1 rounded",
                      drone.navigationMode === 'GPS' && "bg-primary/20 text-primary",
                      drone.navigationMode === 'ML_PREDICTED' && "bg-warning/20 text-warning",
                      drone.navigationMode === 'VISION' && "bg-cyan-500/20 text-cyan-500"
                    )}>
                      {drone.navigationMode === 'ML_PREDICTED' ? 'ML/AI' : drone.navigationMode}
                    </div>
                  </div>
                </div>

                {/* Status Cards */}
                <StatusCards drone={drone} />
                
                {/* Mission Control */}
                <MissionControl
                  drone={drone}
                  onCommand={executeCommand}
                />
                
                {/* Sensor Intelligence */}
                <SensorPanel gpsJammed={drone.gpsStatus === 'JAMMED'} />
                
                {/* GPS Loss Button for this drone */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => triggerGpsFailure(drone.id)}
                  className={cn(
                    "glass-panel w-full",
                    drone.gpsStatus === 'JAMMED' 
                      ? "border-destructive/30 text-destructive hover:bg-destructive/10" 
                      : "border-warning/30 text-warning hover:bg-warning/10"
                  )}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  {drone.gpsStatus === 'JAMMED' ? 'GPS Lost (ML Active)' : 'Simulate GPS Loss'}
                </Button>
                
                {/* Mini Telemetry Chart for this drone */}
                <div className="glass-panel rounded-xl p-3">
                  <div className="text-xs font-semibold text-muted-foreground mb-2">Quick Stats</div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Distance to Home</span>
                      <span className="font-mono font-semibold">{(drone.distanceFromHome / 1000).toFixed(2)} km</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Heading</span>
                      <span className="font-mono font-semibold">{drone.heading.toFixed(0)}°</span>
                    </div>
                    {drone.mlPredictedPath && (
                      <div className="pt-2 mt-2 border-t border-border/50">
                        <div className="text-warning text-[10px] font-semibold">🤖 ML Path Active</div>
                        <div className="text-muted-foreground text-[10px]">
                          {drone.mlPredictedPath.length} waypoints
                        </div>
                      </div>
                    )}
                    {drone.returnToHomePath && (
                      <div className="pt-2 mt-2 border-t border-border/50">
                        <div className="text-success text-[10px] font-semibold">🏠 Returning Home</div>
                        <div className="text-muted-foreground text-[10px]">
                          {drone.returnToHomePath.length} waypoints
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        
        {/* Bottom Telemetry Strip - Show selected drone */}
        <BottomTelemetryStrip drone={selectedDrone} />
      </div>
      
      {/* Flight Logs Drawer */}
      <FlightLogsDrawer isOpen={logsOpen} onClose={() => setLogsOpen(false)} />
    </div>
  );
};

export default Index;
