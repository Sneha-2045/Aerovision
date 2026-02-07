import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { TelemetryData } from '@/types/drone';

interface TelemetryChartsProps {
  data: TelemetryData[];
}

export function TelemetryCharts({ data }: TelemetryChartsProps) {
  const formattedData = data.map((d, i) => ({
    index: i,
    altitude: d.altitude,
    speed: d.speed,
    accelX: d.acceleration.x,
    accelY: d.acceleration.y,
    drift: d.driftError,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="glass-panel rounded-2xl p-4 h-full"
    >
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
        Live Telemetry
      </h3>

      <div className="grid grid-cols-2 gap-4 h-[calc(100%-2rem)]">
        {/* Altitude Chart */}
        <ChartCard title="Altitude (m)" color="#22d3ee">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formattedData}>
              <defs>
                <linearGradient id="altitudeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="index" hide />
              <YAxis 
                domain={['dataMin - 10', 'dataMax + 10']} 
                hide 
              />
              <Area
                type="monotone"
                dataKey="altitude"
                stroke="#22d3ee"
                strokeWidth={2}
                fill="url(#altitudeGradient)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Speed Chart */}
        <ChartCard title="Speed (m/s)" color="#10b981">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formattedData}>
              <defs>
                <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="index" hide />
              <YAxis 
                domain={['dataMin - 5', 'dataMax + 5']} 
                hide 
              />
              <Area
                type="monotone"
                dataKey="speed"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#speedGradient)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* IMU / Acceleration Chart */}
        <ChartCard title="IMU Accel (g)" color="#f59e0b">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={formattedData}>
              <XAxis dataKey="index" hide />
              <YAxis domain={[-2, 2]} hide />
              <Line
                type="monotone"
                dataKey="accelX"
                stroke="#f59e0b"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="accelY"
                stroke="#ef4444"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Drift Error Chart */}
        <ChartCard title="Drift Error (m)" color="#8b5cf6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formattedData}>
              <defs>
                <linearGradient id="driftGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="index" hide />
              <YAxis domain={[0, 1]} hide />
              <Area
                type="monotone"
                dataKey="drift"
                stroke="#8b5cf6"
                strokeWidth={2}
                fill="url(#driftGradient)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </motion.div>
  );
}

interface ChartCardProps {
  title: string;
  color: string;
  children: React.ReactNode;
}

function ChartCard({ title, color, children }: ChartCardProps) {
  return (
    <div className="bg-secondary/30 rounded-xl p-3">
      <div className="flex items-center gap-2 mb-2">
        <div 
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}80` }}
        />
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
          {title}
        </span>
      </div>
      <div className="h-16">
        {children}
      </div>
    </div>
  );
}
