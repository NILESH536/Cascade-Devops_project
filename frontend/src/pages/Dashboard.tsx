import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { NagiosPanel } from '../components/NagiosPanel';
import { GraphEditor } from '../components/GraphEditor';
import { SimulationChart } from '../components/SimulationChart';

export const Dashboard: React.FC = () => {
  const [retries, setRetries] = useState(2);
  const [timeoutMs, setTimeoutMs] = useState(1000);
  const [deadlineMs, setDeadlineMs] = useState(5000);

  const amplification = 1 + retries;
  const worstCaseMs = timeoutMs * (1 + retries);
  const isDangerous = retries > 3 || worstCaseMs > deadlineMs;

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <header className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">CascadeGuard</h1>
          <p className="text-sm text-slate-400">
            Microservices Cascade-Failure Simulator &amp; Policy Analyzer
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-md border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            Sign In
          </Link>
          <span className="rounded-md bg-indigo-600/20 px-3 py-1 text-xs font-medium text-indigo-300">
            MVP Workspace
          </span>
        </div>
      </header>

      <div className="space-y-6">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-200">Edge Policy Editor</h2>
            <div className="space-y-3 text-xs">
              <label className="block">
                <span className="text-slate-400">Retries</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={retries}
                  onChange={(e) => setRetries(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </label>
              <label className="block">
                <span className="text-slate-400">Timeout (ms)</span>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={timeoutMs}
                  onChange={(e) => setTimeoutMs(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </label>
              <label className="block">
                <span className="text-slate-400">Deadline (ms)</span>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={deadlineMs}
                  onChange={(e) => setDeadlineMs(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 md:col-span-2">
            <h2 className="mb-3 text-sm font-semibold text-slate-200">
              Simulation Metrics (App-Level)
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-950 p-3">
                <p className="text-xs text-slate-400">Amplification Factor</p>
                <p className="mt-1 text-2xl font-bold text-indigo-400">{amplification}x</p>
              </div>
              <div className="rounded-lg bg-slate-950 p-3">
                <p className="text-xs text-slate-400">Worst-Case Latency</p>
                <p className="mt-1 text-2xl font-bold text-amber-400">{worstCaseMs} ms</p>
              </div>
              <div className="rounded-lg bg-slate-950 p-3">
                <p className="text-xs text-slate-400">Policy Status</p>
                <p
                  className={`mt-1 text-lg font-bold ${
                    isDangerous ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {isDangerous ? 'DANGEROUS' : 'SAFE'}
                </p>
              </div>
            </div>
          </div>
        </section>

        <GraphEditor />

        <SimulationChart retries={retries} timeoutMs={timeoutMs} />

        <NagiosPanel />
      </div>
    </div>
  );
};
