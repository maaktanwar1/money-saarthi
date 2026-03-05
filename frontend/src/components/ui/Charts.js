// Chart Components - Pure Tailwind CSS wrappers with Recharts
import { useMemo } from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, ReferenceLine, ComposedChart
} from 'recharts';
import { formatINR, formatNumber, formatPercent } from '../../lib/utils';
import { CHART_COLORS } from '../../lib/chartTheme';

// Custom Tooltip - glassmorphism styled
const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-white/[0.08] bg-[rgba(24,24,27,0.9)] backdrop-blur-xl p-3 shadow-xl min-w-[120px]">
      <span className="mb-1 block text-xs text-[#a1a1aa]">{label}</span>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-1.5 py-0.5">
          <span
            className="h-2 w-2 flex-shrink-0 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-[#a1a1aa]">{entry.name}:</span>
          <span className="text-xs font-semibold text-[#fafafa] font-mono">
            {formatter ? formatter(entry.value) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// Area Chart with gradient
export const TradingAreaChart = ({
  data = [],
  dataKey = 'value',
  xAxisKey = 'date',
  height = 300,
  showGrid = false,
  showAxis = true,
  color = 'primary',
  formatter,
  className = '',
}) => {
  const chartColor = CHART_COLORS[color] || color;

  return (
    <div className={`w-full ${className}`}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="primaryGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chartColor} stopOpacity={0.3} />
              <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
            </linearGradient>
          </defs>

          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} strokeOpacity={0.3} />
          )}

          {showAxis && (
            <>
              <XAxis
                dataKey={xAxisKey}
                axisLine={false}
                tickLine={false}
                tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
                tickFormatter={formatter}
              />
            </>
          )}

          <Tooltip content={<CustomTooltip formatter={formatter} />} />

          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={chartColor}
            strokeWidth={2}
            fill="url(#primaryGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Line Chart for multiple series
export const TradingLineChart = ({
  data = [],
  series = [],
  xAxisKey = 'date',
  height = 300,
  showGrid = true,
  showLegend = false,
  formatter,
  className = '',
}) => (
  <div className={`w-full ${className}`}>
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        {showGrid && (
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} strokeOpacity={0.3} />
        )}

        <XAxis
          dataKey={xAxisKey}
          axisLine={false}
          tickLine={false}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          tickFormatter={formatter}
        />

        <Tooltip content={<CustomTooltip formatter={formatter} />} />

        {showLegend && <Legend />}

        {series.map((s) => (
          <Line
            key={s.dataKey}
            type="monotone"
            dataKey={s.dataKey}
            name={s.name || s.dataKey}
            stroke={s.color || CHART_COLORS.primary}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  </div>
);

// Bar Chart
export const TradingBarChart = ({
  data = [],
  dataKey = 'value',
  xAxisKey = 'name',
  height = 300,
  showGrid = true,
  colorByValue = false,
  formatter,
  className = '',
}) => (
  <div className={`w-full ${className}`}>
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        {showGrid && (
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} strokeOpacity={0.3} />
        )}

        <XAxis
          dataKey={xAxisKey}
          axisLine={false}
          tickLine={false}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          tickFormatter={formatter}
        />

        <Tooltip content={<CustomTooltip formatter={formatter} />} />

        <Bar
          dataKey={dataKey}
          radius={[4, 4, 0, 0]}
          fill={CHART_COLORS.primary}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

// Mini Sparkline for compact displays
export const Sparkline = ({
  data = [],
  dataKey = 'value',
  width = 100,
  height = 30,
  color,
  className = '',
}) => {
  const isPositive = useMemo(() => {
    if (data.length < 2) return true;
    return data[data.length - 1]?.[dataKey] >= data[0]?.[dataKey];
  }, [data, dataKey]);

  const lineColor = color || (isPositive ? CHART_COLORS.bullish : CHART_COLORS.bearish);

  return (
    <div className={`inline-block ${className}`} style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={lineColor}
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Candlestick Chart (Simplified using composed chart)
export const CandlestickChart = ({
  data = [],
  height = 400,
  showVolume = true,
  className = '',
}) => (
  <div className={`w-full ${className}`}>
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} strokeOpacity={0.3} />

        <XAxis
          dataKey="date"
          axisLine={false}
          tickLine={false}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
        />
        <YAxis
          yAxisId="price"
          axisLine={false}
          tickLine={false}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          domain={['auto', 'auto']}
        />
        {showVolume && (
          <YAxis
            yAxisId="volume"
            orientation="right"
            axisLine={false}
            tickLine={false}
            tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          />
        )}

        <Tooltip content={<CustomTooltip />} />

        <Bar
          yAxisId="price"
          dataKey="range"
          fill="transparent"
          stroke={(entry) => entry.close >= entry.open ? CHART_COLORS.bullish : CHART_COLORS.bearish}
        />

        <Line
          yAxisId="price"
          type="monotone"
          dataKey="close"
          stroke={CHART_COLORS.primary}
          strokeWidth={2}
          dot={false}
        />

        {showVolume && (
          <Bar
            yAxisId="volume"
            dataKey="volume"
            fill={CHART_COLORS.primary}
            opacity={0.3}
            radius={[2, 2, 0, 0]}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

// PnL Chart (Profit/Loss visualization)
export const PnLChart = ({
  data = [],
  height = 200,
  className = '',
}) => (
  <div className={`w-full ${className}`}>
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="pnlGreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.bullish} stopOpacity={0.3} />
            <stop offset="100%" stopColor={CHART_COLORS.bullish} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="pnlRed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.bearish} stopOpacity={0} />
            <stop offset="100%" stopColor={CHART_COLORS.bearish} stopOpacity={0.3} />
          </linearGradient>
        </defs>

        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} strokeOpacity={0.3} />

        <XAxis
          dataKey="date"
          axisLine={false}
          tickLine={false}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: CHART_COLORS.axis, fontSize: 12 }}
          tickFormatter={(v) => formatINR(v, { compact: true })}
        />

        <ReferenceLine y={0} stroke={CHART_COLORS.axis} strokeDasharray="3 3" />

        <Tooltip content={<CustomTooltip formatter={(v) => formatINR(v)} />} />

        <Area
          type="monotone"
          dataKey="pnl"
          stroke={CHART_COLORS.bullish}
          fill="url(#pnlGreen)"
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

export default {
  TradingAreaChart,
  TradingLineChart,
  TradingBarChart,
  Sparkline,
  CandlestickChart,
  PnLChart,
};
