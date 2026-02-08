import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import SensorDashboard from "./pages/SensorDashboard";
import DroneLocationsMap from "./pages/DroneLocationsMap";
import GpsFailureRTH from "./pages/GpsFailureRTH";
import Analytics from "./pages/Analytics";
import Telemetry from "./pages/Telemetry";
import Alerts from "./pages/Alerts";
import FlightLogs from "./pages/FlightLogs";
import Images from "./pages/Images";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/sensors" element={<SensorDashboard />} />
          <Route path="/map" element={<DroneLocationsMap />} />
          <Route path="/gps-failure" element={<GpsFailureRTH />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/telemetry" element={<Telemetry />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/flight-logs" element={<FlightLogs />} />
          <Route path="/images" element={<Images />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
