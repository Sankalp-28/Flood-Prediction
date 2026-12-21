import React from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChartCard } from './ChartCard';
import { FeatureImportanceResponse, FeatureImportanceItem } from '../../types/analytics';

interface FeatureImportanceChartProps {
  data: FeatureImportanceResponse | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: FeatureImportanceItem }>;
}

const ImportanceTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-[#071020] border border-[#1E355E] rounded-lg px-3.5 py-2.5 shadow-xl text-xs space-y-1">
      <div className="font-semibold text-white">{item.label}</div>
      <div className="font-mono text-[11px] text-slate-400">{item.feature}</div>
      <div className="flex items-center justify-between gap-4 text-slate-300 pt-0.5">
        <span>Importance Share</span>
        <span className="font-mono tabular-nums text-cyan-300 font-semibold">
          {item.importance_pct.toFixed(2)}%
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Raw Weight</span>
        <span className="font-mono tabular-nums text-slate-200">
          {item.importance.toFixed(6)}
        </span>
      </div>
    </div>
  );
};

export const FeatureImportanceChart: React.FC<FeatureImportanceChartProps> = ({
  data,
  isLoading,
  error,
  onRetry,
}) => {
  const items = data?.data ?? [];
  const barColors = ['#22d3ee', '#3b82f6', '#0284c7'];

  return (
    <ChartCard
      title="Random Forest Feature Importance"
      subtitle={
        data?.model_type
          ? `Extracted directly from ${data.model_type}.feature_importances_${
              data.n_estimators ? ` (${data.n_estimators} trees)` : ''
            }`
          : 'Extracted from flood_model.joblib feature_importances_'
      }
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Source: GET /analytics/feature-importance</span>
          <span className="font-mono text-slate-300">Sum = 100.0%</span>
        </div>
      }
    >
      {data && !data.available ? (
        <div className="h-[240px] flex items-center justify-center text-center px-4">
          <p className="text-xs text-slate-300 max-w-md leading-relaxed">
            {data.reason || 'Feature importances are unavailable for the loaded estimator.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={items}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#172847" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  unit="%"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={{ stroke: '#1B2F52' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="feature"
                  width={110}
                  stroke="#64748b"
                  tick={{ fill: '#e2e8f0', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<ImportanceTooltip />}
                  cursor={{ fill: 'rgba(34, 211, 238, 0.08)' }}
                />
                <Bar
                  dataKey="importance_pct"
                  name="Importance (%)"
                  radius={[0, 4, 4, 0]}
                  barSize={28}
                >
                  {items.map((item, idx) => (
                    <Cell
                      key={item.feature}
                      fill={barColors[idx % barColors.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            {items.map((item) => (
              <div
                key={item.feature}
                className="px-3 py-2.5 rounded-lg bg-[#081224] border border-[#172847] flex items-center justify-between gap-2"
              >
                <span className="font-mono text-slate-300 truncate">{item.feature}</span>
                <span className="font-mono tabular-nums font-semibold text-cyan-300 shrink-0">
                  {item.importance_pct.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ChartCard>
  );
};
