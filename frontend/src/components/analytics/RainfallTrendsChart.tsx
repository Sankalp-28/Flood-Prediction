import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChartCard } from './ChartCard';
import { RainfallTrendPoint } from '../../types/analytics';

interface RainfallTrendsChartProps {
  data: RainfallTrendPoint[];
  startDate: string;
  endDate: string;
  minDate: string;
  maxDate: string;
  onDateRangeChange: (startDate: string, endDate: string) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: RainfallTrendPoint }>;
}

const TrendTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="bg-[#071020] border border-[#1E355E] rounded-lg px-3.5 py-2.5 shadow-xl text-xs space-y-1">
      <div className="font-mono font-semibold text-white">{point.date}</div>
      <div className="flex items-center justify-between gap-4 text-slate-300">
        <span>Mean Rainfall</span>
        <span className="font-mono tabular-nums text-cyan-300 font-semibold">
          {point.rainfall_mm.toFixed(2)} mm
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Max Station Rain</span>
        <span className="font-mono tabular-nums text-slate-200">
          {point.max_rainfall_mm.toFixed(1)} mm
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Mean River Level</span>
        <span className="font-mono tabular-nums text-slate-200">
          {point.river_level_m.toFixed(2)} m
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Flood Observations</span>
        <span className="font-mono tabular-nums text-rose-300">
          {point.flood_events} / {point.observation_count}
        </span>
      </div>
    </div>
  );
};

export const RainfallTrendsChart: React.FC<RainfallTrendsChartProps> = ({
  data,
  startDate,
  endDate,
  minDate,
  maxDate,
  onDateRangeChange,
  isLoading,
  error,
  onRetry,
}) => {
  const dateControls = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5">
        <label htmlFor="trend-start-date" className="text-xs text-slate-400">
          From
        </label>
        <input
          id="trend-start-date"
          type="date"
          value={startDate}
          min={minDate}
          max={endDate || maxDate}
          onChange={(e) => onDateRangeChange(e.target.value, endDate)}
          className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#1E355E] bg-[#071020] text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
        />
      </div>
      <div className="flex items-center gap-1.5">
        <label htmlFor="trend-end-date" className="text-xs text-slate-400">
          To
        </label>
        <input
          id="trend-end-date"
          type="date"
          value={endDate}
          min={startDate || minDate}
          max={maxDate}
          onChange={(e) => onDateRangeChange(startDate, e.target.value)}
          className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#1E355E] bg-[#071020] text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
        />
      </div>
      {(startDate !== minDate || endDate !== maxDate) && minDate && maxDate && (
        <button
          type="button"
          onClick={() => onDateRangeChange(minDate, maxDate)}
          className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#1E355E] bg-[#081224] hover:bg-[#11203B] text-xs text-cyan-300 transition-colors cursor-pointer"
        >
          Reset
        </button>
      )}
    </div>
  );

  return (
    <ChartCard
      title="Historical Rainfall Trends"
      subtitle="Date-wise rainfall measurements (mm) aggregated by observation date"
      controls={dateControls}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Source: GET /analytics/rainfall-trends</span>
          <span className="font-mono tabular-nums text-slate-300">
            {data.length.toLocaleString()} dates plotted
          </span>
        </div>
      }
    >
      {data.length === 0 ? (
        <div className="h-[280px] flex items-center justify-center text-xs text-slate-400">
          No rainfall observations found in the selected date range.
        </div>
      ) : (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#172847" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: '#1B2F52' }}
                tickLine={false}
                minTickGap={36}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                unit=" mm"
                width={56}
              />
              <Tooltip content={<TrendTooltip />} />
              <Line
                type="monotone"
                dataKey="rainfall_mm"
                name="Rainfall (mm)"
                stroke="#38bdf8"
                strokeWidth={1.75}
                dot={data.length <= 45 ? { r: 2.5, fill: '#22d3ee' } : false}
                activeDot={{ r: 4.5, fill: '#22d3ee', stroke: '#071020', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
};
