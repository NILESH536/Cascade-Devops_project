'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Shield,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Edit,
  Trash2,
  Eye,
  Zap,
  FileText,
} from 'lucide-react';
import { MetricCard, MetricGrid } from '../components/MetricCard';
import { AnimatedRadialChart, AnimatedBarChart } from '../components/Charts';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { usePolicyStore, useGraphStore } from '../lib/store';
import { policiesApi, graphsApi } from '../lib/apiClient';
import { cn, formatNumber, getSeverityColor } from '../lib/utils';
import type { Policy, DangerousFlag } from '../lib/apiClient';

export const PoliciesPage: React.FC = () => {
  const { policies, setPolicies, currentPolicy, setCurrentPolicy } = usePolicyStore();
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPolicy, setNewPolicy] = useState({
    name: '',
    graphId: '',
    edges: {} as Record<string, any>,
  });

  useEffect(() => {
    const loadPolicies = async () => {
      try {
        setIsLoading(true);
        const res = await policiesApi.list();
        setPolicies(res.policies);
      } catch (error) {
        console.error('Failed to load policies:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPolicies();
  }, [setPolicies]);

  const metrics = [
    {
      title: 'Total Policies',
      value: policies.length,
      change: 12,
      changeLabel: 'this month',
      icon: '🛡️',
      iconColor: 'primary-500',
      status: 'ok' as const,
      trend: 'up' as const,
    },
    {
      title: 'High Risk Flags',
      value: policies.reduce((sum, p) => sum + p.dangerousFlags.filter(f => f.severity === 'high').length, 0),
      change: -5,
      changeLabel: 'resolved',
      icon: '🔴',
      iconColor: 'danger',
      status: 'critical' as const,
      trend: 'down' as const,
    },
    {
      title: 'Medium Risk Flags',
      value: policies.reduce((sum, p) => sum + p.dangerousFlags.filter(f => f.severity === 'medium').length, 0),
      change: 3,
      changeLabel: 'new',
      icon: '🟡',
      iconColor: 'warning',
      status: 'warning' as const,
      trend: 'up' as const,
    },
    {
      title: 'Safe Policies',
      value: policies.filter(p => p.dangerousFlags.length === 0).length,
      change: 8,
      changeLabel: 'this month',
      icon: '🟢',
      iconColor: 'success',
      status: 'ok' as const,
      trend: 'up' as const,
    },
  ];

  const severityData = [
    { name: 'High', value: policies.reduce((sum, p) => sum + p.dangerousFlags.filter(f => f.severity === 'high').length, 0), color: CHART_COLORS.danger },
    { name: 'Medium', value: policies.reduce((sum, p) => sum + p.dangerousFlags.filter(f => f.severity === 'medium').length, 0), color: CHART_COLORS.warning },
    { name: 'Low', value: policies.reduce((sum, p) => sum + p.dangerousFlags.filter(f => f.severity === 'low').length, 0), color: CHART_COLORS.success },
  ];

  const policyStatusData = [
    { name: 'Safe', value: policies.filter(p => p.dangerousFlags.length === 0).length, color: CHART_COLORS.success },
    { name: 'Warning', value: policies.filter(p => p.dangerousFlags.some(f => f.severity === 'medium' && !p.dangerousFlags.some(f => f.severity === 'high'))).length, color: CHART_COLORS.warning },
    { name: 'Critical', value: policies.filter(p => p.dangerousFlags.some(f => f.severity === 'high')).length, color: CHART_COLORS.danger },
  ];

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await policiesApi.create(newPolicy);
      setShowCreateModal(false);
      setNewPolicy({ name: '', graphId: '', edges: {} });
    } catch (error) {
      console.error('Failed to create policy:', error);
    }
  };

  const handleDeletePolicy = async (id: string) => {
    if (!confirm('Are you sure you want to delete this policy?')) return;
    try {
      // await policiesApi.delete(id); // Need to add delete endpoint
    } catch (error) {
      console.error('Failed to delete policy:', error);
    }
  };

  const filteredPolicies = policies.filter((policy) =>
    policy.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      className="min-h-screen bg-dark-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatedBackground
        variant="waves"
        color="#d946ef"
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
                Retry Policies
              </h1>
              <p className="text-dark-400 text-lg">
                Configure and analyze retry policies with dangerous config detection
              </p>
            </div>
            <motion.button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-5 h-5" />
              Create Policy
            </motion.button>
          </motion.div>

          <MetricGrid metrics={metrics} />

          <motion.div
            className="grid gap-4 lg:grid-cols-2 mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <AnimatedRadialChart
              data={severityData}
              height={300}
              title="Dangerous Config Flags by Severity"
              subtitle="Distribution of detected policy violations"
            />
            <AnimatedRadialChart
              data={policyStatusData}
              height={300}
              title="Policy Safety Status"
              subtitle="Overall policy health classification"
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
                  placeholder="Search policies..."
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
            ) : filteredPolicies.length === 0 ? (
              <motion.div
                className="glass-card p-12 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Shield className="w-16 h-16 mx-auto mb-4 text-dark-600" />
                <h3 className="text-xl font-semibold text-white mb-2">No policies found</h3>
                <p className="text-dark-400 mb-6">Create your first retry policy to get started</p>
                <motion.button
                  onClick={() => setShowCreateModal(true)}
                  className="btn-primary"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Policy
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
                {filteredPolicies.map((policy) => (
                  <PolicyCard
                    key={policy.id}
                    policy={policy}
                    isSelected={selectedPolicy?.id === policy.id}
                    onSelect={() => setSelectedPolicy(policy)}
                    onDelete={() => handleDeletePolicy(policy.id)}
                  />
                ))}
              </motion.div>
            )}

            {selectedPolicy && (
              <motion.div
                className="mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <PolicyDetail policy={selectedPolicy} onClose={() => setSelectedPolicy(null)} />
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {showCreateModal && (
        <CreatePolicyModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreatePolicy}
          graphs={useGraphStore().graphs}
        />
      )}
    </motion.div>
  );
};

const PolicyCard: React.FC<{
  policy: Policy;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}> = ({ policy, isSelected, onSelect, onDelete }) => {
  const highFlags = policy.dangerousFlags.filter(f => f.severity === 'high').length;
  const mediumFlags = policy.dangerousFlags.filter(f => f.severity === 'medium').length;
  const lowFlags = policy.dangerousFlags.filter(f => f.severity === 'low').length;

  const getStatusBadge = () => {
    if (highFlags > 0) return (
      <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 text-[10px] font-semibold rounded-full">
        <AlertCircle className="w-3 h-3 mr-1 inline" /> Critical
      </span>
    );
    if (mediumFlags > 0) return (
      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-[10px] font-semibold rounded-full">
        <AlertTriangle className="w-3 h-3 mr-1 inline" /> Warning
      </span>
    );
    return (
      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold rounded-full">
        <CheckCircle className="w-3 h-3 mr-1 inline" /> Safe
      </span>
    );
  };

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
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white">{policy.name}</h3>
            <p className="text-xs text-dark-400">{(useGraphStore().graphs.find((g: any) => g.id === policy.graphId) as any)?.name || 'Unknown graph'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge()}
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
            <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-colors" aria-label="Delete">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20 text-center">
          <p className="text-2xl font-bold text-rose-400">{highFlags}</p>
          <p className="text-xs text-rose-400/80">High</p>
        </div>
        <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-center">
          <p className="text-2xl font-bold text-amber-400">{mediumFlags}</p>
          <p className="text-xs text-amber-400/80">Medium</p>
        </div>
        <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-center">
          <p className="text-2xl font-bold text-emerald-400">{lowFlags}</p>
          <p className="text-xs text-emerald-400/80">Low</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-dark-700/50">
        <span className="text-sm text-dark-400">
          {Object.keys(policy.edges).length} edges configured
        </span>
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-dark-500" />
          <span className="text-xs text-dark-400">View details</span>
        </div>
      </div>
    </motion.div>
  );
};

const PolicyDetail: React.FC<{ policy: Policy; onClose: () => void }> = ({ policy, onClose }) => {
  return (
    <motion.div
      className="glass-card overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="p-6 border-b border-dark-700/50 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">{policy.name}</h3>
          <p className="text-xs text-dark-400">Graph: {(useGraphStore().graphs.find((g: any) => g.id === policy.graphId) as any)?.name || 'Unknown'}</p>
        </div>
        <button onClick={onClose} className="p-2 rounded-xl hover:bg-dark-800/50 transition-colors">
          <X className="w-5 h-5 text-dark-400" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        {policy.dangerousFlags.length > 0 ? (
          <div>
            <h4 className="font-medium text-white mb-4">Dangerous Configurations Detected</h4>
            <div className="space-y-3">
              {policy.dangerousFlags.map((flag, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    'p-4 rounded-xl flex items-start gap-3',
                    getSeverityColor(flag.severity)
                  )}
                >
                  <div className={cn(
                    'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0',
                    flag.severity === 'high' && 'bg-rose-500/20',
                    flag.severity === 'medium' && 'bg-amber-500/20',
                    flag.severity === 'low' && 'bg-emerald-500/20',
                  )}>
                    {flag.severity === 'high' && <AlertCircle className="w-4 h-4 text-rose-400" />}
                    {flag.severity === 'medium' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
                    {flag.severity === 'low' && <FileText className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-white">{flag.code}</p>
                    <p className="text-sm text-dark-300 mt-1">{flag.message}</p>
                    <span className="px-2 py-0.5 bg-white/10 rounded text-xs font-mono mt-2 inline-block">{flag.edgeId}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-emerald-400" />
            <h4 className="text-lg font-semibold text-white mb-2">Policy is Safe</h4>
            <p className="text-dark-400">No dangerous configurations detected.</p>
          </div>
        )}

        <div className="pt-6 border-t border-dark-700/50">
          <h4 className="font-medium text-white mb-4">Edge Configurations</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {Object.entries(policy.edges).map(([edgeId, config]) => (
              <motion.div
                key={edgeId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-dark-900/50 rounded-xl border border-dark-700/50"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm text-primary-400">{edgeId}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {Object.entries(config).map(([key, value]) => (
                    <div key={key} className="text-dark-400">
                      <span className="text-dark-500">{key}:</span>
                      <span className="text-white font-mono ml-1">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const CreatePolicyModal: React.FC<{
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  graphs: any[];
}> = ({ onClose, onSubmit, graphs }) => (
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
          <h3 className="text-xl font-semibold text-white">Create New Policy</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-xl hover:bg-dark-800/50 transition-colors">
            <X className="w-5 h-5 text-dark-400" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="label-text">Policy Name</label>
            <input
              name="name"
              type="text"
              placeholder="e.g., Conservative Retry Policy"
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

          <div className="pt-4 border-t border-dark-700/50 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              Create Policy
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  </motion.div>
);

import { X } from 'lucide-react';

const CHART_COLORS = {
  primary: '#0ea5e9',
  accent: '#d946ef',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#64748b',
};

export default PoliciesPage;