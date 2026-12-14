'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  Download,
  Edit,
  Trash2,
  Eye,
  GitBranch,
  Zap,
} from 'lucide-react';
import { Graph3D } from '../components/Graph3D';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { MetricCard, MetricGrid } from '../components/MetricCard';
import { useGraphStore } from '../lib/store';
import { graphsApi } from '../lib/apiClient';
import { cn, formatNumber } from '../lib/utils';

export const GraphPage: React.FC = () => {
  const { graphs, setGraphs, currentGraph, setCurrentGraph, nodes, edges } = useGraphStore();
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedGraph, setSelectedGraph] = useState<typeof graphs[0] | null>(null);

  useEffect(() => {
    const loadGraphs = async () => {
      try {
        setIsLoading(true);
        const res = await graphsApi.list();
        setGraphs(res.graphs);
        if (res.graphs.length > 0 && !currentGraph) {
          setCurrentGraph(res.graphs[0]);
        }
      } catch (error) {
        console.error('Failed to load graphs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadGraphs();
  }, [setGraphs, setCurrentGraph, currentGraph]);

  useEffect(() => {
    if (currentGraph) {
      setSelectedGraph(currentGraph);
    }
  }, [currentGraph]);

  const filteredGraphs = graphs.filter((graph) =>
    graph.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    graph.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateGraph = async () => {
    const name = prompt('Enter graph name:');
    if (!name) return;

    try {
      const res = await graphsApi.create({
        name,
        description: '',
        nodes: [],
        edges: [],
      });
      setSelectedGraph(res.graph);
    } catch (error) {
      console.error('Failed to create graph:', error);
    }
  };

  const handleDeleteGraph = async (id: string) => {
    if (!confirm('Are you sure you want to delete this graph?')) return;

    try {
      await graphsApi.delete(id);
    } catch (error) {
      console.error('Failed to delete graph:', error);
    }
  };

  const metrics = [
    {
      title: 'Total Graphs',
      value: graphs.length,
      change: 15,
      changeLabel: 'this month',
      icon: '📊',
      iconColor: 'primary-500',
      status: 'ok' as const,
      trend: 'up' as const,
    },
    {
      title: 'Total Nodes',
      value: graphs.reduce((sum, g) => sum + g.nodes.length, 0),
      change: 42,
      changeLabel: 'this month',
      icon: '🔗',
      iconColor: 'accent-500',
      status: 'ok' as const,
      trend: 'up' as const,
    },
    {
      title: 'Total Edges',
      value: graphs.reduce((sum, g) => sum + g.edges.length, 0),
      change: 28,
      changeLabel: 'this month',
      icon: '⚡',
      iconColor: 'success',
      status: 'ok' as const,
      trend: 'up' as const,
    },
    {
      title: 'Graphs with Cycles',
      value: graphs.filter(g => g.analysis?.cycle?.hasCycle).length,
      change: -3,
      changeLabel: 'resolved',
      icon: '🔄',
      iconColor: 'danger',
      status: 'warning' as const,
      trend: 'down' as const,
    },
  ];

  return (
    <motion.div
      className="min-h-screen bg-dark-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatedBackground
        variant="orbits"
        color="#d946ef"
        intensity={1.2}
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
                Service Maps
              </h1>
              <p className="text-dark-400 text-lg">
                Visualize and manage your microservices dependency graphs
              </p>
            </div>
            <motion.button
              onClick={handleCreateGraph}
              className="btn-primary flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-5 h-5" />
              New Graph
            </motion.button>
          </motion.div>

          <MetricGrid metrics={metrics} />

          <motion.div
            className="mt-6 lg:mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="glass-card p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                  <input
                    type="text"
                    placeholder="Search graphs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2 rounded-xl transition-colors',
                      viewMode === 'grid' ? 'bg-primary-500/20 text-primary-400' : 'text-dark-400 hover:text-white hover:bg-dark-800/50'
                    )}
                    aria-label="Grid view"
                  >
                    <GitBranch className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-2 rounded-xl transition-colors',
                      viewMode === 'list' ? 'bg-primary-500/20 text-primary-400' : 'text-dark-400 hover:text-white hover:bg-dark-800/50'
                    )}
                    aria-label="List view"
                  >
                    <Zap className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-64 text-dark-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
              </div>
            ) : filteredGraphs.length === 0 ? (
              <motion.div
                className="glass-card p-12 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <GitBranch className="w-16 h-16 mx-auto mb-4 text-dark-600" />
                <h3 className="text-xl font-semibold text-white mb-2">No graphs found</h3>
                <p className="text-dark-400 mb-6">Create your first service map to get started</p>
                <motion.button
                  onClick={handleCreateGraph}
                  className="btn-primary"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Graph
                </motion.button>
              </motion.div>
            ) : viewMode === 'grid' ? (
              <motion.div
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: { staggerChildren: 0.1 },
                  },
                }}
              >
                {filteredGraphs.map((graph) => (
                  <GraphCard
                    key={graph.id}
                    graph={graph}
                    isSelected={selectedGraph?.id === graph.id}
                    onSelect={() => setSelectedGraph(graph)}
                    onDelete={() => handleDeleteGraph(graph.id)}
                  />
                ))}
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
                {filteredGraphs.map((graph) => (
                  <GraphListItem
                    key={graph.id}
                    graph={graph}
                    isSelected={selectedGraph?.id === graph.id}
                    onSelect={() => setSelectedGraph(graph)}
                    onDelete={() => handleDeleteGraph(graph.id)}
                  />
                ))}
              </motion.div>
            )}
          </motion.div>

          {selectedGraph && (
            <motion.div
              className="mt-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-dark-700/50 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">{selectedGraph.name}</h3>
                    <p className="text-xs text-dark-400">{selectedGraph.description || 'No description'}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-dark-800 rounded-lg text-sm text-dark-300 font-mono">
                      {selectedGraph.nodes.length} nodes • {selectedGraph.edges.length} edges
                    </span>
                    {selectedGraph.analysis?.cycle?.hasCycle && (
                      <span className="px-3 py-1 bg-rose-500/20 text-rose-400 rounded-lg text-sm font-medium">
                        ⚠ Cycle detected
                      </span>
                    )}
                  </div>
                </div>

                <div className="h-[500px] p-6">
                  <Graph3D
                    nodes={selectedGraph.nodes}
                    edges={selectedGraph.edges}
                    selectedNodeId={undefined}
                    onNodeClick={() => {}}
                    showControls={true}
                  />
                </div>

                <div className="p-6 border-t border-dark-700/50">
                  <h4 className="font-medium text-white mb-4">Nodes</h4>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {selectedGraph.nodes.map((node) => (
                      <motion.div
                        key={node.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-3 bg-dark-900/50 rounded-xl border border-dark-700/50"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className={cn(
                            'w-2 h-2 rounded-full',
                            node.type === 'gateway' && 'bg-primary-500',
                            node.type === 'database' && 'bg-emerald-500',
                            node.type === 'service' && 'bg-blue-500',
                            node.type === 'cache' && 'bg-amber-500',
                            node.type === 'queue' && 'bg-rose-500',
                          )} />
                          <span className="font-medium text-white text-sm">{node.label || node.id}</span>
                        </div>
                        <p className="text-xs text-dark-400 capitalize">{node.type}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const GraphCard: React.FC<{
  graph: any;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}> = ({ graph, isSelected, onSelect, onDelete }) => (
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
    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="p-2 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 hover:text-rose-300 transition-colors"
        aria-label="Delete graph"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>

    <div className="flex items-start justify-between mb-4">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
        <GitBranch className="w-6 h-6 text-white" />
      </div>
      {graph.analysis?.cycle?.hasCycle && (
        <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 text-[10px] font-semibold rounded-full">
          Cycle
        </span>
      )}
    </div>

    <h3 className="font-semibold text-white mb-1 truncate">{graph.name}</h3>
    <p className="text-xs text-dark-400 mb-4 line-clamp-2">{graph.description || 'No description'}</p>

    <div className="flex items-center justify-between pt-4 border-t border-dark-700/50">
      <div className="flex items-center gap-4 text-sm">
        <span className="flex items-center gap-1 text-dark-400">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          {graph.nodes.length} nodes
        </span>
        <span className="flex items-center gap-1 text-dark-400">
          <Zap className="w-3 h-3" />
          {graph.edges.length} edges
        </span>
      </div>
      <Eye className="w-5 h-5 text-dark-500 group-hover:text-primary-400 transition-colors" />
    </div>
  </motion.div>
);

const GraphListItem: React.FC<{
  graph: any;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}> = ({ graph, isSelected, onSelect, onDelete }) => (
  <motion.div
    className={cn(
      'glass-card-hover p-4 flex items-center justify-between gap-4 cursor-pointer group',
      isSelected && 'border-primary-500/50 bg-primary-500/5'
    )}
    whileHover={{ x: 4 }}
    whileTap={{ scale: 0.99 }}
    onClick={onSelect}
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
  >
    <div className="flex items-center gap-4 flex-1 min-w-0">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
        <GitBranch className="w-6 h-6 text-white" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-white truncate">{graph.name}</h3>
          {graph.analysis?.cycle?.hasCycle && (
            <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 text-[10px] font-semibold rounded-full flex-shrink-0">
              Cycle
            </span>
          )}
        </div>
        <p className="text-xs text-dark-400 truncate mt-1">{graph.description || 'No description'}</p>
      </div>
    </div>

    <div className="flex items-center gap-4 text-sm text-dark-400 flex-shrink-0">
      <span className="flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-blue-500" />
        {graph.nodes.length}
      </span>
      <span className="flex items-center gap-1">
        <Zap className="w-3 h-3" />
        {graph.edges.length}
      </span>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="p-2 rounded-xl text-dark-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
        aria-label="Delete graph"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  </motion.div>
);

export default GraphPage;