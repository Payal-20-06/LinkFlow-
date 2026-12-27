import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-outline-variant)',
      borderRadius: '10px',
      padding: '10px 14px',
      fontFamily: 'var(--font-body)',
      fontSize: '13px',
      boxShadow: 'var(--shadow-md)',
    }}>
      <p style={{ color: 'var(--color-on-surface-variant)', marginBottom: 4, fontSize: 12, fontWeight: 600 }}>
        {label}
      </p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color, fontWeight: 700, margin: '2px 0' }}>
          {p.name}: {p.value?.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

const ClickTrendChart = ({ data = [], height = 280 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart
      data={data}
      margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
      barGap={4}
      barCategoryGap="24%"
    >
      <defs>
        <linearGradient id="clickBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--chart-primary)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--chart-primary)" stopOpacity={0.72} />
        </linearGradient>
        <linearGradient id="uniqueBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--chart-secondary)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--chart-secondary)" stopOpacity={0.72} />
        </linearGradient>
      </defs>
      <CartesianGrid stroke="var(--color-outline-variant)" strokeDasharray="4 4" vertical={false} />
      <XAxis
        dataKey="date"
        tick={{ fill: 'var(--color-on-surface-variant)', fontSize: 11, fontFamily: 'var(--font-body)' }}
        axisLine={false}
        tickLine={false}
      />
      <YAxis
        tick={{ fill: 'var(--color-on-surface-variant)', fontSize: 11, fontFamily: 'var(--font-body)' }}
        axisLine={false}
        tickLine={false}
        tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
      />
      <Tooltip
        content={<CustomTooltip />}
        cursor={{ fill: 'var(--color-primary-container)', opacity: 0.45, radius: 8 }}
      />
      <Bar
        dataKey="clicks"
        name="Total Clicks"
        fill="url(#clickBarGrad)"
        radius={[7, 7, 2, 2]}
        maxBarSize={22}
      />
      <Bar
        dataKey="unique"
        name="Unique Visitors"
        fill="url(#uniqueBarGrad)"
        radius={[7, 7, 2, 2]}
        maxBarSize={22}
      />
    </BarChart>
  </ResponsiveContainer>
);

export default ClickTrendChart;
