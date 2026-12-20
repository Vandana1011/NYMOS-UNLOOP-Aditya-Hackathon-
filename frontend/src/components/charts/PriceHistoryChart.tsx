import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PricePoint } from "@/types/investigation";

interface PriceHistoryChartProps {
  data: PricePoint[];
}

export function PriceHistoryChart({ data }: PriceHistoryChartProps) {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#E5D9DD" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: "#665860" }}
            axisLine={{ stroke: "#E5D9DD" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#665860" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `₹${v}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#E5D9DD",
              borderRadius: 12,
              fontSize: 12,
            }}
            formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Price"]}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#681332"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: "#681332", stroke: "#FFFFFF", strokeWidth: 1.5 }}
            activeDot={{ r: 5.5, fill: "#B85C7C" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
export default PriceHistoryChart;
