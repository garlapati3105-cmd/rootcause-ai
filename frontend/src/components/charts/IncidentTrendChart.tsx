import React, { memo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import type { IncidentTrendPoint } from "../../types/dashboard";
import { CHART_COLORS } from "../../constants/charts";
import { formatChartDate } from "../../utils/chartHelpers";

export interface IncidentTrendChartProps {
  data: IncidentTrendPoint[];
}

export const IncidentTrendChart: React.FC<IncidentTrendChartProps> = memo(({ data }) => {
  return (
    <div className="w-full h-[280px] select-none">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{
            top: 10,
            right: 10,
            left: -20,
            bottom: 0,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.gridColor} opacity={0.3} vertical={false} />
          
          <XAxis
            dataKey="date"
            tickFormatter={formatChartDate}
            tick={{ fill: "#64748B", fontSize: 10 }}
            axisLine={{ stroke: "#334155", opacity: 0.5 }}
            tickLine={false}
          />
          
          <YAxis
            tick={{ fill: "#64748B", fontSize: 10 }}
            axisLine={{ stroke: "#334155", opacity: 0.5 }}
            tickLine={false}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: CHART_COLORS.tooltipBg,
              borderColor: CHART_COLORS.tooltipBorder,
              borderRadius: "8px",
              fontSize: "11px",
              color: "#F8FAFC",
            }}
            labelFormatter={(label) => `Date: ${formatChartDate(label)}`}
          />

          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: "10px",
              paddingBottom: "10px",
            }}
          />

          <Line
            type="monotone"
            name="Critical"
            dataKey="critical"
            stroke={CHART_COLORS.critical}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          
          <Line
            type="monotone"
            name="High"
            dataKey="high"
            stroke={CHART_COLORS.high}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />

          <Line
            type="monotone"
            name="Medium"
            dataKey="medium"
            stroke={CHART_COLORS.medium}
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 3 }}
          />

          <Line
            type="monotone"
            name="Low"
            dataKey="low"
            stroke={CHART_COLORS.low}
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 3 }}
          />

          <Line
            type="monotone"
            name="Total Incidents"
            dataKey="total"
            stroke={CHART_COLORS.total}
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

IncidentTrendChart.displayName = "IncidentTrendChart";
