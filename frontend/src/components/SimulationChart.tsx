import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface SimulationChartProps {
  retries: number;
  timeoutMs: number;
}

export const SimulationChart: React.FC<SimulationChartProps> = ({
  retries,
  timeoutMs,
}) => {
  const data = [
    { name: 'api-gateway', amplification: 1, latencyMs: timeoutMs },
    { name: 'orders-svc', amplification: 1 + retries, latencyMs: timeoutMs * (1 + retries) },
    { name: 'payments-svc', amplification: 1 + retries * 1.5, latencyMs: timeoutMs * (1 + retries * 1.5) },
  ];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h2 className="mb-1 text-sm font-semibold text-slate-200">
        Retry Amplification by Service (Recharts)
      </h2>
      <p className="mb-3 text-xs text-slate-400">
        Projected request multiplier under full downstream failure
      </p>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                color: '#f8fafc',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="amplification" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
