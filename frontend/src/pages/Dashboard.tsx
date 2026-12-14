'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MetricCard, MetricGrid } from '../components/MetricCard';
import { AnimatedAreaChart, AnimatedBarChart, AnimatedRadialChart, AnimatedComposedChart } from '../components/Charts';
import { Graph3D } from '../components/Graph3D';
import { ParticleBackground } from '../components/ParticleBackground';
import { useGraphStore, useExperimentStore, useSimulationConfigStore, useAuthStore } from '../lib/store';
import { graphsApi, experimentsApi, simulateApi } from '../lib/apiClient';
import { cn, formatNumber, formatDuration, formatPercentage } from '../lib/utils';
import { Button } from '../components/ui/Button';

export const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { graphs, setGraphs } = useGraphStore();
  const { experiments, setExperiments, setSimulationResults, setIsSimulating } = useExperimentStore();
  const { retries, timeoutMs, deadlineMs, failureRate, latencyMs } = useSimulationConfigStore();

  const [isLoading, setIsLoading] = useState(true);
  const [selectedGraph, setSelectedGraph] = useState<typeof graphs[0] | null>(null);
  const [show3DGraph, setShow3DGraph] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [graphsRes, experimentsRes] = await Promise.all([
          graphsApi.list(),
          experimentsApi.list(),
        ]);
        setGraphs(graphsRes.graphs);
        setExperiments(experimentsRes.experiments);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [setGraphs, setExperiments]);

  const handleRunSimulation = async () => {
    if (!selectedGraph) return;

    setIsSimulating(true);
    try {
      const policyConfig: Record<string, any> = {};
      selectedGraph.edges.forEach((edge) => {
        policyConfig[edge.id] = {
          timeoutMs,
          retries,
          backoffMs: 100,
          jitter: 0.2,
          deadlineMs,
        };
      });

      const response = await simulateApi.run({
        graphId: selectedGraph.id,
        policyConfig,
        scenario: { failureRate, latencyMs },
        seed: Date.now(),
      });

      setSimulationResults(response.results);
    } catch (error) {
      console.error('Simulation failed:', error);
    } finally {
      setIsSimulating(false);
    }
  };

  const stats = [
    {
      title: 'Total Services',
      value: graphs.reduce((sum, g) => sum + g.nodes.length, 0),
      change: 12.5,
      changeLabel: 'vs last month',
      icon: '🔧',
      iconColor: 'primary',
      bgColor: 'bg-primary',
      status: 'ok' as const,
      trend: 'up' as const,
      subtitle: 'Active microservices',
    },
    {
      title: 'Active Policies',
      value: graphs.reduce((sum, g) => sum + (g.analysis?.degrees ? 1 : 0), 0),
      change: 3.2,
      changeLabel: 'vs last month',
      icon: '🛡️',
      iconColor: 'accent',
      bgColor: 'bg-accent',
      status: 'warning' as const,
      trend: 'up' as const,
      subtitle: 'Retry policies configured',
    },
    {
      title: 'Experiments Run',
      value: experiments.length,
      change: 45.8,
      changeLabel: 'vs last month',
      icon: '🧪',
      iconColor: 'primary',
      bgColor: 'bg-primary',
      status: 'ok' as const,
      trend: 'up' as const,
      subtitle: 'Cascade simulations',
    },
    {
      title: 'Cascade Risk',
      value: `${Math.min(100, Math.round(graphs.reduce((sum, g) => {
        const cycleRisk = g.analysis?.cycle?.hasCycle ? 30 : 0;
        const degreeRisk = Math.max(...Object.values(g.analysis?.degrees || {}).map(d => d.outDegree)) * 5;
        return sum + cycleRisk + degreeRisk;
      }, 0) / Math.max(1, graphs.length)))}%`,
      change: -8.1,
      changeLabel: 'risk reduction',
      icon: '⚠️',
      iconColor: 'destructive',
      bgColor: 'bg-destructive/10',
      status: 'warning' as const,
      trend: 'down' as const,
      subtitle: 'System resilience score',
    },
  ];

  const latencyData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    p50: 45 + Math.sin(i * 0.5) * 20 + Math.random() * 10,
    p95: 120 + Math.sin(i * 0.5) * 50 + Math.random() * 30,
    p99: 350 + Math.sin(i * 0.5) * 150 + Math.random() * 100,
  }));

  const amplificationData = Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    amplification: 1 + Math.random() * 3,
    retries: Math.random() * 5,
  }));

  const serviceDistribution = [
    { name: 'Gateway', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'gateway').length, 0), color: 'hsl(var(--chart-1))' },
    { name: 'Services', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'service').length, 0), color: 'hsl(var(--chart-2))' },
    { name: 'Database', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'database').length, 0), color: 'hsl(var(--chart-3))' },
    { name: 'Cache', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'cache').length, 0), color: 'hsl(var(--chart-4))' },
    { name: 'Queue', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'queue').length, 0), color: 'hsl(var(--chart-5))' },
  ].filter(d => d.value > 0);

  const throughputData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    requests: 10000 + Math.sin(i * 0.3) * 5000 + Math.random() * 2000,
    errors: Math.random() * 100,
    latency: 50 + Math.sin(i * 0.3) * 30 + Math.random() * 20,
  }));

  return (
    <motion.div
      className="min-h-screen bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <ParticleBackground
        particleCount={80}
        color="hsl(var(--primary))"
        size={1.5}
        speed={0.3}
        variant="connections"
        interactive={true}
      />

      <div className="relative z-10">
        <div className="p-4 lg:p-6 lg:pl-8 lg:pr-8">
          <motion.div
            className="mb-6 lg:mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
              Dashboard
            </h1>
            <p className="text-muted-foreground text-lg">
              Welcome back, {user?.name?.split(' ')[0] || 'User'}. Here's your system overview.
            </p>
          </motion.div>

          <MetricGrid metrics={stats} />

          <motion.div
            className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3 mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <motion.div
              className="glass-card p-6 animate-slide-up"
              style={{ animationDelay: '100ms' }}
            >
              <h3 className="font-semibold text-foreground mb-4">Latency Percentiles (24h)</h3>
              <p className="text-xs text-muted-foreground mb-4">Response time distribution across all services</p>
              <AnimatedAreaChart
                data={latencyData}
                xKey="hour"
                yKeys={[
                  { key: 'p50', name: 'P50 Latency', color: 'hsl(var(--chart-1))', gradient: 'gradient-primary' },
                  { key: 'p95', name: 'P95 Latency', color: 'hsl(var(--chart-2))', gradient: 'gradient-accent' },
                  { key: 'p99', name: 'P99 Latency', color: 'hsl(var(--chart-3))', gradient: 'gradient-destructive' },
                ]}
                height={280}
              />
            </motion.div>

            <motion.div
              className="glass-card p-6 animate-slide-up"
              style={{ animationDelay: '200ms' }}
            >
              <h3 className="font-semibold text-foreground mb-4">Retry Amplification (7d)</h3>
              <p className="text-xs text-muted-foreground mb-4">Request multiplier under failure conditions</p>
              <AnimatedBarChart
                data={amplificationData}
                xKey="day"
                yKeys={[
                  { key: 'amplification', name: 'Amplification', color: 'hsl(var(--chart-1))' },
                  { key: 'retries', name: 'Avg Retries', color: 'hsl(var(--chart-2))' },
                ]}
                height={280}
              />
            </motion.div>

            <motion.div
              className="glass-card p-6 animate-slide-up"
              style={{ animationDelay: '300ms' }}
            >
              <h3 className="font-semibold text-foreground mb-4">Service Distribution</h3>
              <p className="text-xs text-muted-foreground mb-4">Architecture composition by service type</p>
              <AnimatedRadialChart
                data={serviceDistribution}
                height={280}
              />
            </motion.div>
          </motion.div>

          <motion.div
            className="mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <motion.div
              className="glass-card p-6 animate-slide-up"
              style={{ animationDelay: '400ms' }}
            >
              <h3 className="font-semibold text-foreground mb-4">Throughput & Latency Correlation (30d)</h3>
              <p className="text-xs text-muted-foreground mb-4">Understanding the relationship between load, latency, and cascade risk</p>
              <AnimatedComposedChart
                data={throughputData}
                xKey="day"
                bars={[
                  { key: 'requests', name: 'Requests', color: 'hsl(var(--chart-4))' },
                ]}
                lines={[
                  { key: 'latency', name: 'Avg Latency (ms)', color: 'hsl(var(--chart-2))' },
                ]}
                height={350}
              />
            </motion.div>
          </motion.div>

          <motion.div
            className="mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-semibold text-foreground">Service Dependency Graph</h3>
                  <p className="text-xs text-muted-foreground">Interactive 3D visualization of your microservices architecture</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShow3DGraph(!show3DGraph)}
                    className="gap-2"
                  >
                    {show3DGraph ? '🌐 3D View' : '📊 2D View'}
                  </Button>
                </div>
              </div>

              {show3DGraph ? (
                <div className="h-[500px] rounded-xl overflow-hidden">
                  {selectedGraph && (
                    <Graph3D
                      nodes={selectedGraph.nodes}
                      edges={selectedGraph.edges}
                      selectedNodeId={undefined}
                      onNodeClick={() => {}}
                      showControls={true}
                    />
                  )}
                  {!selectedGraph && (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      <p>Select a graph to visualize</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-[400px] rounded-xl overflow-hidden glass">
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    <p>2D Graph View - Select a graph to visualize</p>
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between">
                <select
                  value={selectedGraph?.id || ''}
                  onChange={(e) => {
                    const graph = graphs.find(g => g.id === e.target.value);
                    setSelectedGraph(graph || null);
                  }}
                  className="input-field w-auto flex-1 max-w-md"
                >
                  <option value="">Select a graph to visualize...</option>
                  {graphs.map((graph) => (
                    <option key={graph.id} value={graph.id}>
                      {graph.name} ({graph.nodes.length} nodes, {graph.edges.length} edges)
                    </option>
                  ))}
                </select>

                <motion.button
                  onClick={handleRunSimulation}
                  disabled={!selectedGraph || isLoading}
                  className="btn-primary ml-4"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isLoading ? 'Running Simulation...' : 'Run Simulation'}
                </motion.button>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="mt-6 lg:mt-8 mb-8 lg:mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-semibold text-foreground">Recent Experiments</h3>
                  <p className="text-xs text-muted-foreground">Latest simulation runs and their outcomes</p>
                </div>
                <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-medium rounded-full">
                  {experiments.length} total
                </span>
              </div>

              <div className="space-y-3">
                {experiments.slice(0, 5).map((exp) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex items-center justify-between p-4 glass rounded-xl border border-border/50 hover:border-border/50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center',
                        exp.status === 'completed' && 'bg-primary/20',
                        exp.status === 'running' && 'bg-primary/20 animate-pulse',
                        exp.status === 'pending' && 'bg-amber-500/20',
                        exp.status === 'failed' && 'bg-destructive/20',
                      )}>
                        {exp.status === 'completed' && '✓'}
                        {exp.status === 'running' && '⟳'}
                        {exp.status === 'pending' && '⏳'}
                        {exp.status === 'failed' && '✕'}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{exp.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Graph: {graphs.find(g => g.id === exp.graphId)?.name || 'Unknown'} • Seed: {exp.seed}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      {exp.results && (
                        <>
                          <div className="hidden sm:block">
                            <p className="text-xs text-muted-foreground">Amplification</p>
                            <p className="font-mono text-foreground">{exp.results.amplificationFactor.toFixed(2)}x</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Risk Level</p>
                            <span className={cn(
                              'px-2 py-0.5 rounded-full text-xs font-medium',
                              exp.results.bottlenecks.length > 0 ? 'bg-destructive/20 text-destructive' : 'bg-primary/20 text-primary'
                            )}>
                              {exp.results.bottlenecks.length > 0 ? 'High Risk' : 'Low Risk'}
                            </span>
                          </div>
                        </>
                      )}
                      <span className={cn(
                        'px-2 py-1 rounded-full text-xs font-medium',
                        exp.status === 'completed' && 'bg-primary/20 text-primary',
                        exp.status === 'running' && 'bg-primary/20 text-primary',
                        exp.status === 'pending' && 'bg-amber-500/20 text-amber-400',
                        exp.status === 'failed' && 'bg-destructive/20 text-destructive',
                      )}>
                        {exp.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
                {experiments.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No experiments yet. Run a simulation to see results here.</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;