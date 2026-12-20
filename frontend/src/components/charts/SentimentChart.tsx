import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

interface SentimentChartProps {
  positivePct: number;
  neutralPct: number;
  negativePct: number;
  labels: { positive: string; neutral: string; negative: string };
}

const COLORS = ["#1D6F42", "#915B00", "#A32028"];

export function SentimentChart({
  positivePct,
  neutralPct,
  negativePct,
  labels,
}: SentimentChartProps) {
  const data = [
    { name: labels.positive, value: positivePct },
    { name: labels.neutral, value: neutralPct },
    { name: labels.negative, value: negativePct },
  ];

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={48}
            outerRadius={76}
            paddingAngle={3}
          >
            {data.map((entry, idx) => (
              <Cell key={entry.name} fill={COLORS[idx]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#E5D9DD",
              borderRadius: 12,
              fontSize: 12,
            }}
            formatter={(value) => [`${value}%`, ""]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
export default SentimentChart;
