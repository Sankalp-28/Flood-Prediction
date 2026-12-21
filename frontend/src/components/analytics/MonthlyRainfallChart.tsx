import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChartCard } from './ChartCard';
import { MonthlyRainfallPoint } from '../../types/analytics';

interface MonthlyRainfallChartProps {
  data: MonthlyRainfallPoint[];
  availableYears: number[];
  selectedYear: number | null;
  onYearChange: (year: number | null) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: MonthlyRainfallPoint }>;
}

const MonthlyTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="bg-[#071020] border border-[#1E355E] rounded-lg px-3.5 py-2.5 shadow-xl text-xs space-y-1">
      <div className="font-semibold text-white">{point.month_label}</div>
      <div className="flex items-center justify-between gap-4 text-slate-300">
        <span>Avg Rainfall</span>
        <span className="font-mono tabular-nums text-cyan-300 font-semibold">
          {point.avg_rainfall_mm.toFixed(2)} mm
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Peak Rainfall</span>
        <span className="font-mono tabular-nums text-slate-200">
          {point.max_rainfall_mm.toFixed(1)} mm
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Observations</span>
        <span className="font-mono tabular-nums text-slate-200">
          {point.observation_count.toLocaleString()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Flood Events</span>
        <span className="font-mono tabular-nums text-rose-300">
          {point.flood_count.toLocaleString()}
        </span>
      </div>
    </div>
  );
};

export const MonthlyRainfallChart: React.FC<MonthlyRainfallChartProps> = ({
  data,
  availableYears,
  selectedYear,
  onYearChange,
  isLoading,
  error,
  onRetry,
}) => {
  const yearSelector = (
    <div className="flex items-center gap-2">
      <label htmlFor="monthly-year-filter" className="text-xs text-slate-400">
        Year
      </label>
      <select
        id="monthly-year-filter"
        value={selectedYear === null ? 'ALL' : String(selectedYear)}
        onChange={(e) => {
          const val = e.target.value;
          onYearChange(val === 'ALL' ? null : Number(val));
        }}
        className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#1E355E] bg-[#071020] text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 cursor-pointer"
      >
        <option value="ALL">All Years</option>
        {availableYears.map((yr) => (
          <option key={yr} value={yr}>
            {yr}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <ChartCard
      title="Monthly Average Rainfall"
      subtitle={
        selectedYear
          ? `Mean monthly rainfall_mm across monitored stations in ${selectedYear}`
          : 'Mean monthly rainfall_mm across all dataset years'
      }
      controls={yearSelector}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Source: GET /analytics/monthly-rainfall</span>
          <span className="font-mono text-slate-300">Unit: mm</span>
        </div>
      }
    >
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#172847" vertical={false} />
            <XAxis
              dataKey="month_label"
              stroke="#64748b"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: '#1B2F52' }}
              tickLine={false}
            />
            <YAxis
              stroke="#64748b"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              unit=" mm"
              width={56}
            />
            <Tooltip
              content={<MonthlyTooltip />}
              cursor={{ fill: 'rgba(34, 211, 238, 0.08)' }}
            />
            <Bar
              dataKey="avg_rainfall_mm"
              name="Avg Rainfall (mm)"
              fill="#06b6d4"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};
