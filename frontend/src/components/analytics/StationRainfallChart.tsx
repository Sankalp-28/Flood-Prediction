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
import { StationRainfallItem } from '../../types/analytics';

interface StationRainfallChartProps {
  data: StationRainfallItem[];
  availableStations: string[];
  selectedStation: string | null;
  selectedDetail: StationRainfallItem | null;
  onSelectStation: (stationId: string | null) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: StationRainfallItem }>;
}

const StationTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-[#071020] border border-[#1E355E] rounded-lg px-3.5 py-2.5 shadow-xl text-xs space-y-1">
      <div className="font-mono font-semibold text-white">{item.station_id}</div>
      <div className="flex items-center justify-between gap-4 text-slate-300">
        <span>Avg Rainfall</span>
        <span className="font-mono tabular-nums text-cyan-300 font-semibold">
          {item.avg_rainfall_mm.toFixed(2)} mm
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Max Rainfall</span>
        <span className="font-mono tabular-nums text-slate-200">
          {item.max_rainfall_mm.toFixed(1)} mm
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Avg River Level</span>
        <span className="font-mono tabular-nums text-slate-200">
          {item.avg_river_level_m.toFixed(2)} m
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-400">
        <span>Flood Events</span>
        <span className="font-mono tabular-nums text-rose-300">
          {item.flood_count} / {item.observation_count}
        </span>
      </div>
    </div>
  );
};

export const StationRainfallChart: React.FC<StationRainfallChartProps> = ({
  data,
  availableStations,
  selectedStation,
  selectedDetail,
  onSelectStation,
  isLoading,
  error,
  onRetry,
}) => {
  const stationSelector = (
    <div className="flex items-center gap-2">
      <label htmlFor="station-filter" className="text-xs text-slate-400">
        Station
      </label>
      <select
        id="station-filter"
        value={selectedStation ?? 'ALL'}
        onChange={(e) => {
          const val = e.target.value;
          onSelectStation(val === 'ALL' ? null : val);
        }}
        className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#1E355E] bg-[#071020] text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 cursor-pointer"
      >
        <option value="ALL">All Stations</option>
        {availableStations.map((st) => (
          <option key={st} value={st}>
            {st}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <ChartCard
      title="Station-Wise Rainfall Comparison"
      subtitle="Compare mean rainfall (mm) across gauging stations or select a station to inspect"
      controls={stationSelector}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Source: GET /analytics/station-rainfall</span>
          <span className="text-slate-400">Click any bar or use the dropdown to inspect a station</span>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#172847" vertical={false} />
              <XAxis
                dataKey="station_id"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: '#1B2F52' }}
                tickLine={false}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                unit=" mm"
                width={54}
              />
              <Tooltip
                content={<StationTooltip />}
                cursor={{ fill: 'rgba(34, 211, 238, 0.08)' }}
              />
              <Bar
                dataKey="avg_rainfall_mm"
                name="Avg Rainfall (mm)"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
                className="cursor-pointer"
                onClick={(barData) => {
                  const clickedId = (barData as unknown as { station_id?: string })?.station_id;
                  if (clickedId) {
                    onSelectStation(selectedStation === clickedId ? null : clickedId);
                  }
                }}
              >
                {data.map((entry) => {
                  const isSelected = selectedStation === entry.station_id;
                  const dimmed = selectedStation !== null && !isSelected;
                  return (
                    <Cell
                      key={entry.station_id}
                      fill={
                        isSelected
                          ? '#22d3ee'
                          : dimmed
                          ? '#1e3a5f'
                          : '#3b82f6'
                      }
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Selected Station Breakdown */}
        {selectedDetail && (
          <div className="p-3.5 rounded-lg bg-[#081224] border border-cyan-500/30 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block">Selected Station</span>
              <span className="font-mono font-semibold text-cyan-300 mt-0.5 block">
                {selectedDetail.station_id}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Avg Rainfall</span>
              <span className="font-mono tabular-nums font-semibold text-white mt-0.5 block">
                {selectedDetail.avg_rainfall_mm.toFixed(2)} mm
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Avg River Level</span>
              <span className="font-mono tabular-nums font-semibold text-white mt-0.5 block">
                {selectedDetail.avg_river_level_m.toFixed(2)} m
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Avg Humidity</span>
              <span className="font-mono tabular-nums font-semibold text-white mt-0.5 block">
                {selectedDetail.avg_humidity_pct.toFixed(1)}%
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Flood Events</span>
              <span className="font-mono tabular-nums font-semibold text-rose-300 mt-0.5 block">
                {selectedDetail.flood_count} / {selectedDetail.observation_count}
              </span>
            </div>
          </div>
        )}
      </div>
    </ChartCard>
  );
};
