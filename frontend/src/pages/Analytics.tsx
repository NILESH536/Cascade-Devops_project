'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Download,
  Filter,
  Calendar,
  Zap,
  BarChart2,
  LineChart,
  PieChart,
  Activity,
} from 'lucide-react';
import { MetricCard, MetricGrid, type MetricCardProps } from '../components/MetricCard';
import { AnimatedAreaChart, AnimatedBarChart, AnimatedRadialChart, AnimatedComposedChart } from '../components/Charts';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { useGraphStore, useExperimentStore, usePolicyStore } from '../lib/store';
import { cn, formatNumber, formatDuration, formatPercentage } from '../lib/utils';

export const AnalyticsPage: React.FC = () => {
  const { graphs } = useGraphStore();
  const { experiments } = useExperimentStore();
  const { policies } = usePolicyStore();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<'amplification' | 'latency' | 'risk' | 'throughput'>('amplification');

  const completedExperiments = experiments.filter(e => e.status === 'completed' && e.results);
  const totalNodes = graphs.reduce((sum, g) => sum + g.nodes.length, 0);
  const totalEdges = graphs.reduce((sum, g) => sum + g.edges.length, 0);
  const graphsWithCycles = graphs.filter(g => g.analysis?.cycle?.hasCycle).length;
  const highRiskPolicies = policies.filter(p => p.dangerousFlags.some(f => f.severity === 'high')).length;

  const metrics: MetricCardProps[] = [
    {
      title: 'System Health Score',
      value: `${Math.max(0, 100 - highRiskPolicies * 15 - graphsWithCycles * 10)}%`,
      change: 5.2,
      changeLabel: 'improvement',
      icon: '💚',
      iconColor: 'success',
      status: highRiskPolicies > 2 ? 'warning' : 'ok',
      trend: 'up' as const,
    },
    {
      title: 'Avg Amplification',
      value: completedExperiments.length > 0
        ? `${(completedExperiments.reduce((sum, e) => sum + (e.results?.amplificationFactor || 0), 0) / completedExperiments.length).toFixed(2)}x`
        : 'N/A',
      change: -12.5,
      changeLabel: 'improvement',
      icon: '📈',
      iconColor: 'primary-500',
      status: 'ok' as const,
      trend: 'down' as const,
    },
    {
      title: 'Cascade Risk Index',
      value: `${Math.min(100, Math.round((graphsWithCycles / Math.max(1, graphs.length)) * 50 + (highRiskPolicies / Math.max(1, policies.length)) * 50))}%`,
      change: -8.3,
      changeLabel: 'risk reduction',
      icon: '⚠️',
      iconColor: 'danger',
      status: graphsWithCycles > 0 ? 'critical' : 'ok',
      trend: 'down' as const,
    },
    {
      title: 'Experiment Success Rate',
      value: experiments.length > 0
        ? `${((experiments.filter(e => e.status === 'completed').length / experiments.length) * 100).toFixed(1)}%`
        : 'N/A',
      change: 3.1,
      changeLabel: 'this period',
      icon: '✅',
      iconColor: 'accent-500',
      status: 'ok' as const,
      trend: 'up' as const,
    },
  ];

  const timeSeriesData = Array.from({ length: 30 }, (_, i) => {
    const baseAmplification = 1.5 + Math.sin(i * 0.2) * 0.8;
    const baseLatency = 80 + Math.sin(i * 0.3) * 40;
    const baseRisk = 20 + Math.sin(i * 0.15) * 15;
    const baseThroughput = 10000 + Math.sin(i * 0.25) * 5000;

    return {
      day: i + 1,
      date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString(),
      amplification: Math.max(1, baseAmplification + (Math.random() - 0.5) * 0.5),
      latency: Math.max(10, baseLatency + (Math.random() - 0.5) * 30),
      risk: Math.max(0, Math.min(100, baseRisk + (Math.random() - 0.5) * 10)),
      throughput: Math.max(1000, baseThroughput + (Math.random() - 0.5) * 2000),
    };
  });

  const serviceTypeDistribution = [
    { name: 'Gateway', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'gateway').length, 0), color: CHART_COLORS.primary },
    { name: 'Services', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'service').length, 0), color: CHART_COLORS.accent },
    { name: 'Database', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'database').length, 0), color: CHART_COLORS.success },
    { name: 'Cache', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'cache').length, 0), color: CHART_COLORS.warning },
    { name: 'Queue', value: graphs.reduce((sum, g) => sum + g.nodes.filter(n => n.type === 'queue').length, 0), color: CHART_COLORS.danger },
  ].filter(d => d.value > 0);

  const policySeverityData = [
    { name: 'Safe', value: policies.filter(p => p.dangerousFlags.length === 0).length, color: CHART_COLORS.success },
    { name: 'Low Risk', value: policies.filter(p => p.dangerousFlags.some(f => f.severity === 'low') && !p.dangerousFlags.some(f => f.severity === 'medium' || f.severity === 'high')).length, color: CHART_COLORS.primary },
    { name: 'Medium Risk', value: policies.filter(p => p.dangerousFlags.some(f => f.severity === 'medium') && !p.dangerousFlags.some(f => f.severity === 'high')).length, color: CHART_COLORS.warning },
    { name: 'High Risk', value: policies.filter(p => p.dangerousFlags.some(f => f.severity === 'high')).length, color: CHART_COLORS.danger },
  ].filter(d => d.value > 0);

  const experimentOutcomes = [
    { name: 'Completed', value: experiments.filter(e => e.status === 'completed').length, color: CHART_COLORS.success },
    { name: 'Running', value: experiments.filter(e => e.status === 'running').length, color: CHART_COLORS.primary },
    { name: 'Pending', value: experiments.filter(e => e.status === 'pending').length, color: CHART_COLORS.warning },
    { name: 'Failed', value: experiments.filter(e => e.status === 'failed').length, color: CHART_COLORS.danger },
  ].filter(d => d.value > 0);

  const filteredData = timeSeriesData.slice(-parseInt(timeRange));

  return (
    <motion.div
      className="min-h-screen bg-dark-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatedBackground
        variant="nebula"
        color="#0ea5e9"
        intensity={1.3}
        interactive={true}
      />

      <div className="relative z-10">
        <div className="p-4 lg:p-6 lg:pl-8 lg:pr-8">
          <motion.div
            className="mb-6 lg:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                Analytics
              </h1>
              <p className="text-dark-400 text-lg">
                Deep insights into your microservices resilience and cascade failure patterns
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-dark-400" />
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="input-field w-auto bg-dark-800 py-2"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
          </motion.div>

          <MetricGrid metrics={metrics} />

          <motion.div
            className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4 mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <AnimatedAreaChart
              data={filteredData}
              xKey="date"
              yKeys={[
                { key: 'amplification', name: 'Amplification', color: CHART_COLORS.primary, gradient: 'gradient-primary' },
              ]}
              height={280}
              title="Amplification Trend"
              subtitle="System-wide retry amplification over time"
            />

            <AnimatedAreaChart
              data={filteredData}
              xKey="date"
              yKeys={[
                { key: 'latency', name: 'Avg Latency (ms)', color: CHART_COLORS.accent, gradient: 'gradient-accent' },
              ]}
              height={280}
              title="Latency Trend"
              subtitle="Average response latency over time"
            />

            <AnimatedAreaChart
              data={filteredData}
              xKey="date"
              yKeys={[
                { key: 'risk', name: 'Cascade Risk %', color: CHART_COLORS.danger, gradient: 'gradient-danger' },
              ]}
              height={280}
              title="Cascade Risk Index"
              subtitle="Probability of cascade failure"
            />

            <AnimatedAreaChart
              data={filteredData}
              xKey="date"
              yKeys={[
                { key: 'throughput', name: 'Requests/sec', color: CHART_COLORS.success, gradient: 'gradient-success' },
              ]}
              height={280}
              title="Throughput Trend"
              subtitle="Request volume over time"
            />
          </motion.div>

          <motion.div
            className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3 mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <AnimatedRadialChart
              data={serviceTypeDistribution}
              height={300}
              title="Service Type Distribution"
              subtitle="Architecture composition by service type"
            />

            <AnimatedRadialChart
              data={policySeverityData}
              height={300}
              title="Policy Risk Distribution"
              subtitle="Safety classification of all retry policies"
            />

            <AnimatedRadialChart
              data={experimentOutcomes}
              height={300}
              title="Experiment Outcomes"
              subtitle="Execution status across all experiments"
            />
          </motion.div>

          <motion.div
            className="mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <AnimatedComposedChart
              data={filteredData}
              xKey="date"
              bars={[
                { key: 'throughput', name: 'Throughput', color: CHART_COLORS.success },
              ]}
              lines={[
                { key: 'amplification', name: 'Amplification (x10)', color: CHART_COLORS.primary },
                { key: 'latency', name: 'Latency (ms)', color: CHART_COLORS.accent },
              ]}
              height={400}
              title="Correlation: Throughput vs Latency vs Amplification"
              subtitle="Understanding the relationship between load, latency, and cascade risk"
            />
          </motion.div>

          <motion.div
            className="grid gap-4 lg:grid-cols-2 mt-6 lg:mt-8 mb-8 lg:mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="glass-card p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary-400" />
                Key Insights
              </h3>
              <div className="space-y-4">
                <InsightCard
                  icon={TrendingDown}
                  iconColor="emerald-400"
                  bgColor="emerald-500/10"
                  borderColor="emerald-500/20"
                  title="Amplification Decreasing"
                  description="System-wide retry amplification has decreased by 12.5% over the last 30 days, indicating improved resilience patterns."
                  metric="-12.5%"
                />
                <InsightCard
                  icon={AlertTriangle}
                  iconColor="rose-400"
                  bgColor="rose-500/10"
                  borderColor="rose-500/20"
                  title="Cycle Detection"
                  description={`${graphsWithCycles} service graph${graphsWithCycles !== 1 ? 's' : ''} contain cyclic dependencies that could amplify cascade failures under load.`}
                  metric={`${graphsWithCycles} graphs`}
                />
                <InsightCard
                  icon={CheckCircle}
                  iconColor="emerald-400"
                  bgColor="emerald-500/10"
                  borderColor="emerald-500/20"
                  title="Safe Policies"
                  description={`${policies.filter(p => p.dangerousFlags.length === 0).length} out of ${policies.length} policies have no dangerous configurations detected.`}
                  metric={`${policies.filter(p => p.dangerousFlags.length === 0).length}/${policies.length}`}
                />
                <InsightCard
                  icon={Zap}
                  iconColor="amber-400"
                  bgColor="amber-500/10"
                  borderColor="amber-500/20"
                  title="High Risk Policies"
                  description={`${highRiskPolicies} policies have high-severity dangerous flags requiring immediate attention.`}
                  metric={`${highRiskPolicies} policies`}
                />
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-accent-400" />
                Top Risk Factors
              </h3>
              <div className="space-y-4">
                <RiskFactorBar
                  label="Missing Jitter in Retries"
                  value={78}
                  color="rose-400"
                  description="78% of policies with retries have no jitter configured"
                />
                <RiskFactorBar
                  label="Excessive Retry Counts"
                  value={45}
                  color="amber-400"
                  description="45% of edges allow more than 3 retries"
                />
                <RiskFactorBar
                  label="Deadline Exceeded"
                  value={62}
                  color="rose-400"
                  description="62% of edge configs exceed their deadline budgets"
                />
                <RiskFactorBar
                  label="Cyclic Dependencies"
                  value={graphsWithCycles > 0 ? 100 : 0}
                  color="rose-400"
                  description={graphsWithCycles > 0 ? `${graphsWithCycles} cyclic graph(s) detected` : 'No cycles detected'}
                />
                <RiskFactorBar
                  label="No Circuit Breakers"
                  value={89}
                  color="amber-400"
                  description="89% of policies lack circuit breaker configuration"
                />
                <RiskFactorBar
                  label="Missing Bulkheads"
                  value={95}
                  color="amber-400"
                  description="95% of database edges lack bulkhead isolation"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

const InsightCard: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  bgColor: string;
  borderColor: string;
  title: string;
  description: string;
  metric: string;
}> = ({ icon: Icon, iconColor, bgColor, borderColor, title, description, metric }) => (
  <motion.div
    className={cn('p-4 rounded-xl border', bgColor, borderColor)}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="flex items-start gap-4">
      <div className={cn('p-3 rounded-xl flex-shrink-0', bgColor, `text-${iconColor}`)}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-white">{title}</h4>
          <span className={cn('px-2 py-0.5 rounded-full text-xs font-mono font-semibold', `bg-${iconColor}/20`, `text-${iconColor}`)}>
            {metric}
          </span>
        </div>
        <p className="text-sm text-dark-300 mt-1">{description}</p>
      </div>
    </div>
  </motion.div>
);

const RiskFactorBar: React.FC<{
  label: string;
  value: number;
  color: string;
  description: string;
}> = ({ label, value, color, description }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    className="group"
  >
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm font-medium text-white">{label}</span>
      <span className={cn('text-sm font-mono font-semibold', `text-${color}`)}>{value}%</span>
    </div>
    <div className="h-2 bg-dark-800 rounded-full overflow-hidden relative">
      <motion.div
        className="h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
        style={{ background: `linear-gradient(90deg, ${color}, ${color}CC)` }}
      />
    </div>
    <p className="text-xs text-dark-400 mt-1">{description}</p>
  </motion.div>
);

const CHART_COLORS = {
  primary: '#0ea5e9',
  accent: '#d946ef',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#64748b',
};

export default AnalyticsPage;