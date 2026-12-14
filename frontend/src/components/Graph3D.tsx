'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import type { GraphNode, GraphEdge } from '../lib/apiClient';

interface Graph3DProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedNodeId?: string;
  onNodeClick?: (node: GraphNode) => void;
  onNodeHover?: (node: GraphNode | null) => void;
  className?: string;
  showControls?: boolean;
}

export const Graph3D: React.FC<Graph3DProps> = ({
  nodes,
  edges,
  className,
}) => {
  return (
    <motion.div
      className={cn(
        'relative w-full h-full glass-card overflow-hidden flex items-center justify-center',
        className
      )}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center p-8">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">3D Graph Visualization</h3>
        <p className="text-dark-400 mb-6 max-w-md mx-auto">
          Interactive 3D service dependency graph with animated edges, bloom effects, and real-time node inspection.
        </p>
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto text-left">
          <div className="p-3 bg-dark-800/50 rounded-xl border border-dark-700/50">
            <p className="text-xs text-dark-400">Nodes</p>
            <p className="text-2xl font-bold text-white">{nodes.length}</p>
          </div>
          <div className="p-3 bg-dark-800/50 rounded-xl border border-dark-700/50">
            <p className="text-xs text-dark-400">Edges</p>
            <p className="text-2xl font-bold text-white">{edges.length}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          {nodes.slice(0, 5).map((node) => (
            <motion.span
              key={node.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="px-3 py-1 bg-dark-800 rounded-full text-xs font-medium border border-dark-700/50"
            >
              {node.label || node.id}
            </motion.span>
          ))}
          {nodes.length > 5 && (
            <span className="px-3 py-1 bg-dark-800 rounded-full text-xs font-medium border border-dark-700/50 text-dark-400">
              +{nodes.length - 5} more
          </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Graph3D;