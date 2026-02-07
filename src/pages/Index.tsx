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

const Index = () => {
  const [activeTab, setActiveTab] = useState('overview');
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
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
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
          {/* Center: Map + Telemetry Charts */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            {/* Map Area */}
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
            
            {/* Telemetry Charts */}
            <div className="h-52">
              <TelemetryCharts data={telemetryHistory} />
            </div>
          </div>
          
          {/* Right Panel */}
          <motion.aside
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="w-80 flex flex-col gap-4 overflow-y-auto"
          >
            {/* Status Cards */}
            <StatusCards drone={selectedDrone} />
            
            {/* Mission Control */}
            <MissionControl
              drone={selectedDrone}
              onCommand={executeCommand}
            />
            
            {/* Sensor Intelligence */}
            <SensorPanel gpsJammed={selectedDrone.gpsStatus === 'JAMMED'} />
          </motion.aside>
        </div>
        
        {/* Bottom Telemetry Strip */}
        <BottomTelemetryStrip drone={selectedDrone} />
      </div>
      
      {/* Flight Logs Drawer */}
      <FlightLogsDrawer isOpen={logsOpen} onClose={() => setLogsOpen(false)} />
    </div>
  );
};

export default Index;
