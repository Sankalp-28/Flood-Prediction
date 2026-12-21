import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChartCard } from './ChartCard';
import { RiskDistributionResponse } from '../../types/analytics';

interface RiskDistributionChartProps {
  data: RiskDistributionResponse | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      label: string;
      count: number;
      percentage: number;
      risk_label: number;
    };
  }>;
}

const RiskTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-[#071020] border border-[#1E355E] rounded-lg px-3.5 py-2.5 shadow-xl text-xs space-y-1">
      <div className="font-semibold text-white">{item.label}</div>
      <div className="flex items-center justify-between gap-4 text-slate-300">
        <span>Records</span>
        <span className="font-mono tabular-nums text-cyan-300 font-semibold">
          {item.count.toLocaleString()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Share</span>
        <span className="font-mono tabular-nums text-slate-200">
          {item.percentage.toFixed(2)}%
        </span>
      </div>
    </div>
  );
};

export const RiskDistributionChart: React.FC<RiskDistributionChartProps> = ({
  data,
  isLoading,
  error,
  onRetry,
}) => {
  const chartData = data?.distribution ?? [];
  const total = data?.total_observations ?? 0;

  return (
    <ChartCard
      title="Flood Risk Distribution"
      subtitle="Observed flood_risk_label breakdown across flood_rainfall_dataset.csv"
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Source: GET /analytics/risk-distribution</span>
          <span className="font-mono tabular-nums text-slate-300">
            Total: {total.toLocaleString()} records
          </span>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Donut Chart with Center Observation Total */}
        <div className="sm:col-span-7 relative h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={94}
                paddingAngle={2}
                stroke="#0D192E"
                strokeWidth={2}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.risk_label}
                    fill={entry.risk_label === 1 ? '#f43f5e' : '#0ea5e9'}
                  />
                ))}
              </Pie>
              <Tooltip content={<RiskTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          {/* Center Total Label */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-medium text-slate-400">Observations</span>
            <span className="text-xl font-bold font-mono tabular-nums text-white mt-0.5">
              {total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Exact Count & Percentage Breakdown */}
        <div className="sm:col-span-5 space-y-3">
          {chartData.map((entry) => {
            const isFlood = entry.risk_label === 1;
            return (
              <div
                key={entry.risk_label}
                className="p-3.5 rounded-lg bg-[#081224] border border-[#172847]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-xs shrink-0 ${
                        isFlood ? 'bg-rose-500' : 'bg-sky-500'
                      }`}
                    />
                    <span className="text-xs font-semibold text-slate-100 truncate">
                      {entry.label}
                    </span>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-300 shrink-0">
                    {entry.percentage.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-2 text-lg font-bold font-mono tabular-nums text-white">
                  {entry.count.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );
};
