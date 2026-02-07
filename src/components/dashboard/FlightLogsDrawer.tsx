import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, History, Clock, MapPin, AlertTriangle, CheckCircle } from 'lucide-react';
import { MissionLog } from '@/types/drone';
import { cn } from '@/lib/utils';

interface FlightLogsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const mockLogs: MissionLog[] = [
  {
    id: 'MSN-2024-001',
    date: '2024-01-15 14:32',
    duration: 2340,
    distance: 4520,
    gpsDeniedTime: 45,
    avgDrift: 0.23,
    status: 'COMPLETED',
    droneId: 'drone-alpha',
  },
  {
    id: 'MSN-2024-002',
    date: '2024-01-14 09:15',
    duration: 1890,
    distance: 3200,
    gpsDeniedTime: 0,
    avgDrift: 0.12,
    status: 'COMPLETED',
    droneId: 'drone-beta',
  },
  {
    id: 'MSN-2024-003',
    date: '2024-01-13 16:45',
    duration: 890,
    distance: 1500,
    gpsDeniedTime: 120,
    avgDrift: 0.89,
    status: 'ABORTED',
    droneId: 'drone-gamma',
  },
  {
    id: 'MSN-2024-004',
    date: '2024-01-12 11:20',
    duration: 3100,
    distance: 5800,
    gpsDeniedTime: 0,
    avgDrift: 0.08,
    status: 'COMPLETED',
    droneId: 'drone-alpha',
  },
];

export function FlightLogsDrawer({ isOpen, onClose }: FlightLogsDrawerProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 h-[50vh] glass-panel border-t border-border/50 z-50 rounded-t-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/30">
              <div className="flex items-center gap-3">
                <History className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Flight Logs</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-secondary/50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Logs table */}
            <div className="overflow-auto h-[calc(100%-4rem)] p-4">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border/30">
                    <th className="pb-3 pl-3">Mission ID</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Duration</th>
                    <th className="pb-3">Distance</th>
                    <th className="pb-3">GPS Denied</th>
                    <th className="pb-3">Avg Drift</th>
                    <th className="pb-3 pr-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mockLogs.map((log, index) => (
                    <motion.tr
                      key={log.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-border/20 hover:bg-secondary/30 transition-colors"
                    >
                      <td className="py-3 pl-3">
                        <span className="font-mono text-sm text-primary">{log.id}</span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          {log.date}
                        </div>
                      </td>
                      <td className="py-3 font-mono text-sm">{formatDuration(log.duration)}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-3 h-3 text-muted-foreground" />
                          {log.distance}m
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={cn(
                          "font-mono text-sm",
                          log.gpsDeniedTime > 0 && "text-warning"
                        )}>
                          {log.gpsDeniedTime}s
                        </span>
                      </td>
                      <td className="py-3 font-mono text-sm">{log.avgDrift.toFixed(2)}m</td>
                      <td className="py-3 pr-3">
                        <div className={cn(
                          "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold uppercase",
                          log.status === 'COMPLETED' && "bg-success/20 text-success",
                          log.status === 'ABORTED' && "bg-warning/20 text-warning",
                          log.status === 'FAILED' && "bg-destructive/20 text-destructive"
                        )}>
                          {log.status === 'COMPLETED' ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <AlertTriangle className="w-3 h-3" />
                          )}
                          {log.status}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
