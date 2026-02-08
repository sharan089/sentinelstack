import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

export default function HistoryChart({ data }) {
  return (
    <div style={{ width: "100%", height: "350px" }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis
            dataKey="timestamp"
            tickFormatter={(t) =>
              new Date(t).toLocaleTimeString()
            }
          />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="cpu_usage"
            stroke="#ff4d4d"
            dot={false}
            name="CPU %"
          />
          <Line
            type="monotone"
            dataKey="memory_usage"
            stroke="#4da6ff"
            dot={false}
            name="Memory %"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
