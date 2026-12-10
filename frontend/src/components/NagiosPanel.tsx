import React from 'react';

interface NagiosCheck {
  name: string;
  status: 'OK' | 'WARNING' | 'CRITICAL';
  detail: string;
}

const DEFAULT_CHECKS: NagiosCheck[] = [
  { name: 'Host CPU Load', status: 'OK', detail: '0.24, 0.19, 0.15' },
  { name: 'Host Memory', status: 'OK', detail: '42% used (840MB / 2048MB)' },
  { name: 'Disk Usage (/)', status: 'OK', detail: '31% used' },
  { name: 'Docker: cascadeguard-api', status: 'OK', detail: 'Up & healthy' },
  { name: 'Docker: cascadeguard-frontend', status: 'OK', detail: 'Up & healthy' },
];

export const NagiosPanel: React.FC = () => {
  return (
    <section className="rounded-xl border border-emerald-800/60 bg-slate-900/90 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
            Nagios Host &amp; Service Monitoring
          </h2>
          <p className="text-xs text-slate-400">
            Infrastructure health checks (separate from app simulation metrics)
          </p>
        </div>
        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
          5/5 OK
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {DEFAULT_CHECKS.map((check) => (
          <div
            key={check.name}
            className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-200">{check.name}</span>
              <span className="text-[10px] font-bold text-emerald-400">{check.status}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">{check.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
