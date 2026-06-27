import React, { memo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import type { SeverityDistributionPoint } from "../../types/dashboard";
import { CHART_COLORS } from "../../constants/charts";

export interface SeverityDistributionChartProps {
  data: SeverityDistributionPoint[];
}

export const SeverityDistributionChart: React.FC<SeverityDistributionChartProps> = memo(({ data }) => {
  return (
    <div className="w-full h-[280px] flex items-center justify-center select-none">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>

          <Tooltip
            contentStyle={{
              backgroundColor: CHART_COLORS.tooltipBg,
              borderColor: CHART_COLORS.tooltipBorder,
              borderRadius: "8px",
              fontSize: "11px",
              color: "#F8FAFC",
            }}
          />

          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: "10px",
              paddingTop: "10px",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
});

SeverityDistributionChart.displayName = "SeverityDistributionChart";
