'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  FlaskConical,
  Play,
  Pause,
  Trash2,
  Eye,
  BarChart2,
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle,
  X,
} from 'lucide-react';
import { MetricCard, MetricGrid } from '../components/MetricCard';
import { AnimatedAreaChart, AnimatedBarChart, AnimatedComposedChart } from '../components/Charts';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { useExperimentStore, useGraphStore, usePolicyStore } from '../lib/store';
import { experimentsApi, simulateApi } from '../lib/apiClient';
import { cn, formatNumber, formatDuration, formatPercentage } from '../lib/utils';
import type { Experiment, SimulationResults } from '../lib/apiClient';

const CHART_COLORS = {
  primary: '#0ea5e9',
  accent: '#d946ef',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#64748b',
};

const CreateExperimentModal: React.FC<{
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  graphs: any[];
  policies: any[];
}> = ({ onClose, onSubmit, graphs, policies }) => (
  <motion.div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
  >
    <motion.div
      className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      onClick={(e) => e.stopPropagation()}
    >
      <form onSubmit={onSubmit}>
        <div className="p-6 border-b border-dark-700/50 flex items-center justify-between">
          <h3 className="text-xl font-semibold text-white">Create New Experiment</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-xl hover:bg-dark-800/50 transition-colors">
            <X className="w-5 h-5 text-dark-400" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="label-text">Experiment Name</label>
            <input
              name="name"
              type="text"
              placeholder="e.g., Baseline Load Test"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-text">Target Graph</label>
            <select name="graphId" className="input-field" required>
              <option value="">Select a graph...</option>
              {graphs.map((graph) => (
                <option key={graph.id} value={graph.id}>{graph.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Policy (Optional)</label>
            <select name="policyId" className="input-field">
              <option value="">No policy (use defaults)</option>
              {policies.map((policy) => (
                <option key={policy.id} value={policy.id}>{policy.name}</option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Random Seed</label>
              <input
                name="seed"
                type="number"
                value={42}
                className="input-field"
                min={0}
              />
            </div>
            <div>
              <label className="label-text">Failure Rate</label>
              <input
                name="failureRate"
                type="number"
                step={0.01}
                min={0}
                max={1}
                value={0.1}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Base Latency (ms)</label>
            <input
              name="latencyMs"
              type="number"
              value={100}
              className="input-field"
              min={0}
            />
          </div>

          <div className="pt-4 border-t border-dark-700/50 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              Create Experiment
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  </motion.div>
);

export const ExperimentsPage: React.FC = () => {
  const { experiments, setExperiments, setCurrentExperiment, setSimulationResults, setIsSimulating, simulationResults, isSimulating } = useExperimentStore();
  const { graphs } = useGraphStore();
  const { policies } = usePolicyStore();
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newExperiment, setNewExperiment] = useState({
    name: '',
    graphId: '',
    policyId: '',
    seed: 42,
    scenario: { failureRate: 0.1, latencyMs: 100 },
  });

  useEffect(() => {
    const loadExperiments = async () => {
      try {
        setIsLoading(true);
        const res = await experimentsApi.list();
        setExperiments(res.experiments);
      } catch (error) {
        console.error('Failed to load experiments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadExperiments();
  }, [setExperiments]);

  const metrics = [
    {
      title: 'Total Experiments',
      value: experiments.length,
      change: 23,
      changeLabel: 'this month',
      icon: '🧪',
      iconColor: 'primary-500',
      status: 'ok' as const,
      trend: 'up' as const,
    },
    {
      title: 'Completed',
      value: experiments.filter(e => e.status === 'completed').length,
      change: 18,
      changeLabel: 'this month',
      icon: '✅',
      iconColor: 'success',
      status: 'ok' as const,
      trend: 'up' as const,
    },
    {
      title: 'Avg Amplification',
      value: experiments.length > 0
        ? experiments.filter(e => e.results).reduce((sum, e) => sum + (e.results?.amplificationFactor || 0), 0) / experiments.filter(e => e.results).length || 0
        : 0,
      change: -12,
      changeLabel: 'improvement',
      icon: '📈',
      iconColor: 'accent-500',
      status: 'ok' as const,
      trend: 'down' as const,
    },
    {
      title: 'High Risk Runs',
      value: experiments.filter(e => e.results && (e.results.bottlenecks?.length || 0) > 0).length,
      change: -5,
      changeLabel: 'resolved',
      icon: '⚠️',
      iconColor: 'danger',
      status: 'warning' as const,
      trend: 'down' as const,
    },
  ];

  const recentResults = experiments
    .filter(e => e.results)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10);

  const amplificationHistory = recentResults.map((e, i) => ({
    experiment: e.name.slice(0, 15),
    amplification: e.results?.amplificationFactor || 0,
    risk: (e.results?.bottlenecks?.length || 0) > 0 ? 'high' : 'low',
  })).reverse();

  const handleRunExperiment = async (experiment: Experiment) => {
    setIsSimulating(true);
    setCurrentExperiment(experiment);
    try {
      const policy = policies.find(p => p.id === experiment.policyId);
      const policyConfig: Record<string, any> = {};

      if (policy) {
        Object.entries(policy.edges).forEach(([edgeId, config]) => {
          policyConfig[edgeId] = {
            timeoutMs: config.timeoutMs || 1000,
            retries: config.retries || 2,
            backoffMs: config.backoffMs || 100,
            jitter: config.jitter || 0.2,
            deadlineMs: config.deadlineMs || 5000,
          };
        });
      }

      const response = await simulateApi.run({
        graphId: experiment.graphId,
        policyConfig,
        scenario: experiment.scenario,
        seed: experiment.seed,
        experimentId: experiment.id,
      });

      setSimulationResults(response.results);
    } catch (error) {
      console.error('Simulation failed:', error);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleCreateExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await experimentsApi.create(newExperiment);
      setShowCreateModal(false);
      setNewExperiment({ name: '', graphId: '', policyId: '', seed: 42, scenario: { failureRate: 0.1, latencyMs: 100 } });
    } catch (error) {
      console.error('Failed to create experiment:', error);
    }
  };

  const handleDeleteExperiment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experiment?')) return;
  };

  const filteredExperiments = experiments.filter((exp) =>
    exp.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Chart data
  const statusChartData = experiments.map((e, i) => ({
    date: new Date(e.createdAt).toLocaleDateString(),
    completed: e.status === 'completed' ? 1 : 0,
    running: e.status === 'running' ? 1 : 0,
    failed: e.status === 'failed' ? 1 : 0,
  })).reverse();

  const amplificationChartData = recentResults.map((e, i) => ({
    exp: e.name.slice(0, 12),
    amplification: e.results?.amplificationFactor || 0,
    latency: e.results?.deadlineConsumedPct || 0,
  })).reverse();

  return (
    <motion.div
      className="min-h-screen bg-dark-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatedBackground
        variant="matrix"
        color="#10b981"
        intensity={1}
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
                Experiments
              </h1>
              <p className="text-dark-400 text-lg">
                Run cascade failure simulations and analyze results
              </p>
            </div>
            <motion.button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-5 h-5" />
              New Experiment
            </motion.button>
          </motion.div>

          <MetricGrid metrics={metrics} />

          <motion.div
            className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3 mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <AnimatedBarChart
              data={amplificationHistory}
              xKey="experiment"
              yKeys={[
                { key: 'amplification', name: 'Amplification', color: CHART_COLORS.primary },
              ]}
              height={300}
              horizontal={true}
              title="Amplification by Experiment"
              subtitle="Recent simulation amplification factors"
            />

            <AnimatedAreaChart
              data={statusChartData}
              xKey="date"
              yKeys={[
                { key: 'completed', name: 'Completed', color: CHART_COLORS.success, gradient: 'gradient-success' },
                { key: 'running', name: 'Running', color: CHART_COLORS.primary, gradient: 'gradient-primary' },
                { key: 'failed', name: 'Failed', color: CHART_COLORS.danger, gradient: 'gradient-danger' },
              ]}
              height={300}
              title="Experiment Status (30d)"
              subtitle="Daily experiment execution status"
            />

            <AnimatedComposedChart
              data={amplificationChartData}
              xKey="exp"
              bars={[
                { key: 'amplification', name: 'Amplification', color: CHART_COLORS.primary },
              ]}
              lines={[
                { key: 'latency', name: 'Deadline %', color: CHART_COLORS.accent },
              ]}
              height={300}
              title="Amplification vs Deadline"
              subtitle="Correlation between amplification and deadline consumption"
            />
          </motion.div>

          <motion.div
            className="mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="glass-card p-4 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                <input
                  type="text"
                  placeholder="Search experiments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field pl-10 w-full max-w-md"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-64 text-dark-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
              </div>
            ) : filteredExperiments.length === 0 ? (
              <motion.div
                className="glass-card p-12 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <FlaskConical className="w-16 h-16 mx-auto mb-4 text-dark-600" />
                <h3 className="text-xl font-semibold text-white mb-2">No experiments found</h3>
                <p className="text-dark-400 mb-6">Create your first experiment to run simulations</p>
                <motion.button
                  onClick={() => setShowCreateModal(true)}
                  className="btn-primary"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Experiment
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                className="space-y-3"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: { staggerChildren: 0.05 },
                  },
                }}
              >
                {filteredExperiments.map((exp) => (
                  <ExperimentCard
                    key={exp.id}
                    experiment={exp}
                    isSelected={selectedExperiment?.id === exp.id}
                    onSelect={() => setSelectedExperiment(exp)}
                    onRun={() => handleRunExperiment(exp)}
                    onDelete={() => handleDeleteExperiment(exp.id)}
                    isRunning={isSimulating && selectedExperiment?.id === exp.id}
                    graphs={graphs}
                    policies={policies}
                  />
                ))}
              </motion.div>
            )}

            {selectedExperiment && (
              <motion.div
                className="mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <ExperimentDetail experiment={selectedExperiment} onClose={() => setSelectedExperiment(null)} />
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {showCreateModal && (
        <CreateExperimentModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateExperiment}
          graphs={graphs}
          policies={policies}
        />
      )}
    </motion.div>
  );
};

const ExperimentCard: React.FC<{
  experiment: Experiment;
  isSelected: boolean;
  onSelect: () => void;
  onRun: () => void;
  onDelete: () => void;
  isRunning: boolean;
  graphs: any[];
  policies: any[];
}> = ({ experiment, isSelected, onSelect, onRun, onDelete, isRunning, graphs, policies }) => {
  const getStatusConfig = () => {
    switch (experiment.status) {
      case 'completed': return { color: 'emerald', icon: CheckCircle, label: 'Completed' };
      case 'running': return { color: 'primary', icon: Zap, label: 'Running' };
      case 'pending': return { color: 'amber', icon: Clock, label: 'Pending' };
      case 'failed': return { color: 'rose', icon: AlertTriangle, label: 'Failed' };
    }
  };

  const status = getStatusConfig();

  return (
    <motion.div
      className={cn(
        'glass-card-hover p-6 cursor-pointer relative overflow-hidden group',
        isSelected && 'border-primary-500/50 ring-2 ring-primary-500/20'
      )}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center',
            `bg-${status.color}-500/20`
          )}>
            <status.icon className={cn('w-6 h-6', `text-${status.color}-400`)} />
          </div>
          <div>
            <h3 className="font-semibold text-white">{experiment.name}</h3>
            <p className="text-xs text-dark-400">
              Graph: {graphs.find(g => g.id === experiment.graphId)?.name || 'Unknown'}
              {experiment.policyId && ` \u2022 Policy: ${policies.find(p => p.id === experiment.policyId)?.name}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn(
            'px-2 py-0.5 rounded-full text-[10px] font-semibold',
            `bg-${status.color}-500/20 text-${status.color}-400`
          )}>
            {status.label}
          </span>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
            <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-colors" aria-label="Delete">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
        <div className="p-3 bg-dark-900/50 rounded-xl border border-dark-700/50 text-center">
          <p className="text-2xl font-bold text-white">{experiment.seed}</p>
          <p className="text-xs text-dark-400">Seed</p>
        </div>
        <div className="p-3 bg-dark-900/50 rounded-xl border border-dark-700/50 text-center">
          <p className="text-2xl font-bold text-white">{formatPercentage((experiment.scenario.failureRate as number) * 100)}</p>
          <p className="text-xs text-dark-400">Failure Rate</p>
        </div>
        <div className="p-3 bg-dark-900/50 rounded-xl border border-dark-700/50 text-center">
          <p className="text-2xl font-bold text-white">{formatDuration(experiment.scenario.latencyMs as number)}</p>
          <p className="text-xs text-dark-400">Base Latency</p>
        </div>
        {experiment.results && (
          <div className="p-3 bg-dark-900/50 rounded-xl border border-dark-700/50 text-center">
            <p className="text-2xl font-bold text-primary-400">{experiment.results.amplificationFactor.toFixed(2)}x</p>
            <p className="text-xs text-dark-400">Amplification</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-dark-700/50">
        <span className="text-sm text-dark-400">
          Created {new Date(experiment.createdAt).toLocaleDateString()}
        </span>
        <div className="flex items-center gap-2">
          {experiment.results && (
            <motion.button
              onClick={(e) => { e.stopPropagation(); onRun(); }}
              disabled={isRunning}
              className="btn-secondary text-sm flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <BarChart2 className="w-4 h-4" />
              View Results
            </motion.button>
          )}
          <motion.button
            onClick={(e) => { e.stopPropagation(); onRun(); }}
            disabled={isRunning}
            className={cn(
              'btn-primary text-sm flex items-center gap-2',
              isRunning && 'opacity-70 cursor-not-allowed'
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isRunning ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                {experiment.results ? 'Re-run' : 'Run'}
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

const ExperimentDetail: React.FC<{ experiment: Experiment; onClose: () => void }> = ({ experiment, onClose }) => {
  const results = experiment.results;

  if (!results) {
    return (
      <motion.div
        className="glass-card p-12 text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Zap className="w-16 h-16 mx-auto mb-4 text-dark-600" />
        <h3 className="text-xl font-semibold text-white mb-2">No Results Yet</h3>
        <p className="text-dark-400 mb-6">Run this experiment to see simulation results</p>
        <motion.button
          onClick={() => {}} // Would trigger run
          className="btn-primary"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Play className="w-5 h-5 mr-2" />
          Run Simulation
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="glass-card overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="p-6 border-b border-dark-700/50 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">{experiment.name}</h3>
          <p className="text-xs text-dark-400">Seed: {experiment.seed} \u2022 {new Date(results.simulatedAt).toLocaleString()}</p>
        </div>
        <button onClick={onClose} className="p-2 rounded-xl hover:bg-dark-800/50 transition-colors">
          <X className="w-5 h-5 text-dark-400" />
        </button>
      </div>

      <div className="p-6 space-y-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Amplification Factor"
            value={`${results.amplificationFactor.toFixed(2)}x`}
            icon="\uD83D\uDCC8"
            iconColor="primary-500"
            trend={results.amplificationFactor > 2 ? 'up' : 'down'}
          />
          <MetricCard
            title="Deadline Consumed"
            value={`${results.deadlineConsumedPct.toFixed(1)}%`}
            icon="\u23F1\uFE0F"
            iconColor="accent-500"
            status={results.deadlineConsumedPct > 100 ? 'critical' : 'ok'}
          />
          <MetricCard
            title="Edge Violations"
            value={results.violations.length}
            icon="\u26A0\uFE0F"
            iconColor="danger"
            status={results.violations.length > 0 ? 'critical' : 'ok'}
          />
          <MetricCard
            title="Bottlenecks"
            value={results.bottlenecks.length}
            icon="\uD83D\uDD0D"
            iconColor="warning"
            status={results.bottlenecks.length > 0 ? 'warning' : 'ok'}
          />
        </div>

        {results.violations.length > 0 && (
          <div>
            <h4 className="font-medium text-white mb-4">Deadline Violations</h4>
            <div className="space-y-2">
              {results.violations.map((violation, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{violation.edgeId}</p>
                      <p className="text-sm text-dark-400">
                        Worst case: {violation.worstCaseMs}ms &gt; Deadline: {violation.deadlineMs}ms
                      </p>
                    </div>
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-xs font-medium',
                      violation.worstCaseMs > violation.deadlineMs * 2 ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                    )}>
                      {violation.worstCaseMs > violation.deadlineMs * 2 ? 'Critical' : 'High'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {results.bottlenecks.length > 0 && (
          <div>
            <h4 className="font-medium text-white mb-4">Service Bottlenecks</h4>
            <div className="space-y-2">
              {results.bottlenecks.map((bottleneck, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{bottleneck.serviceId}</p>
                      <p className="text-sm text-dark-400">Utilization: {bottleneck.utilizationPct.toFixed(1)}%</p>
                    </div>
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-xs font-medium',
                      bottleneck.utilizationPct > 100 ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                    )}>
                      {bottleneck.utilizationPct > 100 ? 'Overloaded' : 'High Load'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h4 className="font-medium text-white mb-4">Service Utilization</h4>
          <div className="space-y-2">
            {Object.entries(results.utilizationPerService).map(([service, util]) => (
              <motion.div
                key={service}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: '100%' }}
                className="group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-white">{service}</span>
                  <span className="text-sm font-mono text-primary-400">{util.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(util, 100)}%` }}
                    transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ExperimentsPage;