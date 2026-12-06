"use client";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

const COLORS = ["#16A34A", "#FACC15", "#3B82F6", "#A855F7", "#EF4444", "#F97316"];

export function AdminCharts({ monthlyData, pieData }: { monthlyData: { month: string; revenue: number; subscriptions: number }[]; pieData: { name: string; value: number }[] }) {

  return (
    <div className="space-y-8">
      <div>
        <h4 className="text-sm font-medium text-brand-text-muted mb-4">Évolution des revenus (EUR)</h4>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" />
            <XAxis dataKey="month" stroke="#A3A3A3" fontSize={12} />
            <YAxis stroke="#A3A3A3" fontSize={12} />
            <Tooltip
              contentStyle={{ backgroundColor: "#141414", border: "1px solid #1F1F1F", borderRadius: "8px" }}
              labelStyle={{ color: "#FAFAFA" }}
            />
            <Line type="monotone" dataKey="revenue" stroke="#16A34A" strokeWidth={2} dot={false} name="Revenus (€)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div>
        <h4 className="text-sm font-medium text-brand-text-muted mb-4">Répartition par service</h4>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name} (${value}%)`}>
              {pieData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: "#141414", border: "1px solid #1F1F1F", borderRadius: "8px" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
