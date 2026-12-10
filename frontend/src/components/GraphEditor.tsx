import React, { useCallback, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';

const INITIAL_NODES: Node[] = [
  { id: 'gateway', position: { x: 40, y: 90 }, data: { label: 'api-gateway (500 RPS)' } },
  { id: 'orders', position: { x: 280, y: 40 }, data: { label: 'orders-svc (200 RPS)' } },
  { id: 'payments', position: { x: 280, y: 150 }, data: { label: 'payments-svc (150 RPS)' } },
];

const INITIAL_EDGES: Edge[] = [
  { id: 'gateway->orders', source: 'gateway', target: 'orders', animated: true, label: '2 retries' },
  { id: 'gateway->payments', source: 'gateway', target: 'payments', animated: true, label: '2 retries' },
];

export const GraphEditor: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES);
  const [newServiceName, setNewServiceName] = useState('');

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge({ ...params, animated: true, label: '2 retries' }, eds)
      ),
    [setEdges]
  );

  function handleAddNode() {
    const trimmed = newServiceName.trim();
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/\s+/g, '-');
    setNodes((nds) => [
      ...nds,
      {
        id,
        position: { x: 120 + nds.length * 40, y: 60 + nds.length * 30 },
        data: { label: `${trimmed} (250 RPS)` },
      },
    ]);
    setNewServiceName('');
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-200">
            Service Dependency Graph (React Flow)
          </h2>
          <p className="text-xs text-slate-400">
            Drag nodes or connect handles to model microservice call paths
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="New service name..."
            value={newServiceName}
            onChange={(e) => setNewServiceName(e.target.value)}
            className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
          />
          <button
            type="button"
            onClick={handleAddNode}
            className="rounded bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-500"
          >
            + Add Service
          </button>
        </div>
      </div>

      <div className="h-72 w-full rounded-lg border border-slate-800 bg-slate-950">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Background color="#334155" gap={16} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
};
