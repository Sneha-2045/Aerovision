import { Sidebar } from './dashboard/Sidebar';
import { GpsAlertBanner } from './dashboard/GpsAlertBanner';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';

interface LayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  showGpsAlert?: boolean;
}

export function Layout({ children, showSidebar = true, showGpsAlert = true }: LayoutProps) {
  const { gpsAlert } = useDroneSimulation();

  return (
    <div className="h-screen w-full flex overflow-hidden bg-background grid-background">
      {showGpsAlert && <GpsAlertBanner visible={gpsAlert} />}
      {showSidebar && <Sidebar />}
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
}
