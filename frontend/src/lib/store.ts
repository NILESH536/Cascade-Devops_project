import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Graph, Policy, Experiment, SimulationResults, GraphNode, GraphEdge } from './apiClient';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      clearAuth: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (userData) => set((state) => ({ user: state.user ? { ...state.user, ...userData } : null })),
    }),
    {
      name: 'cascadeguard-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token, user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

interface GraphState {
  graphs: Graph[];
  currentGraph: Graph | null;
  nodes: GraphNode[];
  edges: GraphEdge[];
  setGraphs: (graphs: Graph[]) => void;
  setCurrentGraph: (graph: Graph | null) => void;
  addGraph: (graph: Graph) => void;
  updateGraph: (graph: Graph) => void;
  removeGraph: (id: string) => void;
  setNodes: (nodes: GraphNode[]) => void;
  setEdges: (edges: GraphEdge[]) => void;
  addNode: (node: GraphNode) => void;
  updateNode: (id: string, data: Partial<GraphNode>) => void;
  removeNode: (id: string) => void;
  addEdge: (edge: GraphEdge) => void;
  updateEdge: (id: string, data: Partial<GraphEdge>) => void;
  removeEdge: (id: string) => void;
}

export const useGraphStore = create<GraphState>((set) => ({
  graphs: [],
  currentGraph: null,
  nodes: [],
  edges: [],
  setGraphs: (graphs) => set({ graphs }),
  setCurrentGraph: (graph) => set({ currentGraph: graph, nodes: graph?.nodes || [], edges: graph?.edges || [] }),
  addGraph: (graph) => set((state) => ({ graphs: [graph, ...state.graphs] })),
  updateGraph: (graph) => set((state) => ({
    graphs: state.graphs.map((g) => (g.id === graph.id ? graph : g)),
    currentGraph: state.currentGraph?.id === graph.id ? graph : state.currentGraph,
  })),
  removeGraph: (id) => set((state) => ({
    graphs: state.graphs.filter((g) => g.id !== id),
    currentGraph: state.currentGraph?.id === id ? null : state.currentGraph,
  })),
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  addNode: (node) => set((state) => ({ nodes: [...state.nodes, node] })),
  updateNode: (id, data) => set((state) => ({ nodes: state.nodes.map((n) => (n.id === id ? { ...n, ...data } : n)) })),
  removeNode: (id) => set((state) => ({ nodes: state.nodes.filter((n) => n.id !== id) })),
  addEdge: (edge) => set((state) => ({ edges: [...state.edges, edge] })),
  updateEdge: (id, data) => set((state) => ({ edges: state.edges.map((e) => (e.id === id ? { ...e, ...data } : e)) })),
  removeEdge: (id) => set((state) => ({ edges: state.edges.filter((e) => e.id !== id) })),
}));

interface PolicyState {
  policies: Policy[];
  currentPolicy: Policy | null;
  setPolicies: (policies: Policy[]) => void;
  setCurrentPolicy: (policy: Policy | null) => void;
  addPolicy: (policy: Policy) => void;
  updatePolicy: (policy: Policy) => void;
  removePolicy: (id: string) => void;
}

export const usePolicyStore = create<PolicyState>((set) => ({
  policies: [],
  currentPolicy: null,
  setPolicies: (policies) => set({ policies }),
  setCurrentPolicy: (policy) => set({ currentPolicy: policy }),
  addPolicy: (policy) => set((state) => ({ policies: [policy, ...state.policies] })),
  updatePolicy: (policy) => set((state) => ({ policies: state.policies.map((p) => (p.id === policy.id ? policy : p)) })),
  removePolicy: (id) => set((state) => ({ policies: state.policies.filter((p) => p.id !== id) })),
}));

interface ExperimentState {
  experiments: Experiment[];
  currentExperiment: Experiment | null;
  simulationResults: SimulationResults | null;
  isSimulating: boolean;
  setExperiments: (experiments: Experiment[]) => void;
  setCurrentExperiment: (experiment: Experiment | null) => void;
  addExperiment: (experiment: Experiment) => void;
  updateExperiment: (experiment: Experiment) => void;
  removeExperiment: (id: string) => void;
  setSimulationResults: (results: SimulationResults | null) => void;
  setIsSimulating: (isSimulating: boolean) => void;
}

export const useExperimentStore = create<ExperimentState>((set) => ({
  experiments: [],
  currentExperiment: null,
  simulationResults: null,
  isSimulating: false,
  setExperiments: (experiments) => set({ experiments }),
  setCurrentExperiment: (experiment) => set({ currentExperiment: experiment }),
  addExperiment: (experiment) => set((state) => ({ experiments: [experiment, ...state.experiments] })),
  updateExperiment: (experiment) => set((state) => ({ experiments: state.experiments.map((e) => (e.id === experiment.id ? experiment : e)) })),
  removeExperiment: (id) => set((state) => ({ experiments: state.experiments.filter((e) => e.id !== id) })),
  setSimulationResults: (results) => set({ simulationResults: results }),
  setIsSimulating: (isSimulating) => set({ isSimulating }),
}));

interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: 'dark' | 'light';
  notifications: Array<{ id: string; type: 'success' | 'error' | 'warning' | 'info'; message: string }>;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebarCollapse: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  addNotification: (notification: Omit<UIState['notifications'][0], 'id'>) => void;
  removeNotification: (id: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      sidebarCollapsed: false,
      theme: 'dark',
      notifications: [],
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebarCollapse: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setTheme: (theme) => set({ theme }),
      addNotification: (notification) => set((state) => ({
        notifications: [...state.notifications, { ...notification, id: crypto.randomUUID() }],
      })),
      removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      })),
    }),
    {
      name: 'cascadeguard-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed, theme: state.theme }),
    }
  )
);

interface SimulationConfigState {
  retries: number;
  timeoutMs: number;
  deadlineMs: number;
  failureRate: number;
  latencyMs: number;
  setRetries: (value: number) => void;
  setTimeoutMs: (value: number) => void;
  setDeadlineMs: (value: number) => void;
  setFailureRate: (value: number) => void;
  setLatencyMs: (value: number) => void;
  reset: () => void;
}

export const useSimulationConfigStore = create<SimulationConfigState>((set) => ({
  retries: 2,
  timeoutMs: 1000,
  deadlineMs: 5000,
  failureRate: 0.1,
  latencyMs: 100,
  setRetries: (retries) => set({ retries }),
  setTimeoutMs: (timeoutMs) => set({ timeoutMs }),
  setDeadlineMs: (deadlineMs) => set({ deadlineMs }),
  setFailureRate: (failureRate) => set({ failureRate }),
  setLatencyMs: (latencyMs) => set({ latencyMs }),
  reset: () => set({ retries: 2, timeoutMs: 1000, deadlineMs: 5000, failureRate: 0.1, latencyMs: 100 }),
}));