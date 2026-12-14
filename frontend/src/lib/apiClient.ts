const API_BASE = import.meta.env.VITE_API_BASE || '/api';

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  requireAuth?: boolean;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(`${API_BASE}${endpoint}`, window.location.origin);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }
    return url.toString();
  }

  private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { params, requireAuth = true, headers = {}, ...fetchOptions } = options;

    const requestHeaders: HeadersInit = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (requireAuth && this.token) {
      (requestHeaders as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(this.buildUrl(endpoint, params), {
      ...fetchOptions,
      headers: requestHeaders,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new ApiError(response.status, error.error || 'Request failed');
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async get<T>(endpoint: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', params });
  }

  async post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body: JSON.stringify(data), ...options });
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, { method: 'PUT', body: JSON.stringify(data) });
  }

  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(data) });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export const api = new ApiClient();

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'service' | 'gateway' | 'database' | 'cache' | 'queue';
  position: { x: number; y: number };
  config?: Record<string, unknown>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  animated?: boolean;
  config?: Record<string, unknown>;
}

export interface Graph {
  id: string;
  name: string;
  description: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  userId: string;
  createdAt: string;
  updatedAt: string;
  analysis?: {
    degrees: Record<string, { inDegree: number; outDegree: number }>;
    cycle: { hasCycle: boolean; cycleNodes: string[] };
  };
}

export interface PolicyEdgeConfig {
  timeoutMs?: number;
  retries?: number;
  backoffMs?: number;
  jitter?: number;
  deadlineMs?: number;
  circuitBreaker?: boolean;
  bulkhead?: number;
  maxRetries?: number;
  timeout?: number;
  backoff?: string;
}

export interface Policy {
  id: string;
  name: string;
  graphId: string;
  edges: Record<string, PolicyEdgeConfig>;
  dangerousFlags: DangerousFlag[];
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DangerousFlag {
  edgeId: string;
  severity: 'high' | 'medium' | 'low';
  code: string;
  message: string;
}

export interface Experiment {
  id: string;
  name: string;
  graphId: string;
  policyId?: string;
  seed: number;
  scenario: Record<string, unknown>;
  status: 'pending' | 'running' | 'completed' | 'failed';
  results?: SimulationResults;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SimulationResults {
  seed: number;
  jitterSample: number;
  amplificationFactor: number;
  perEdgeAttempts: Record<string, number>;
  deadlineConsumedPct: number;
  violations: Array<{ edgeId: string; worstCaseMs: number; deadlineMs: number }>;
  bottlenecks: Array<{ serviceId: string; utilizationPct: number }>;
  utilizationPerService: Record<string, number>;
  simulatedAt: string;
}

export interface SimulationRequest {
  graphId: string;
  policyConfig: Record<string, PolicyEdgeConfig>;
  scenario: Record<string, unknown>;
  seed: number;
  experimentId?: string;
}

export interface SimulationResponse {
  results: SimulationResults;
}

export const authApi = {
  register: (name: string, email: string, password: string) =>
    api.post<AuthResponse>('/auth/register', { name, email, password }, { requireAuth: false }),

  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }, { requireAuth: false }),

  me: () => api.get<User>('/auth/me'),
};

export const graphsApi = {
  list: () => api.get<{ graphs: Graph[] }>('/graph'),
  get: (id: string) => api.get<{ graph: Graph }>(`/graph/${id}`),
  create: (data: Partial<Graph>) => api.post<{ graph: Graph }>('/graph', data),
  update: (id: string, data: Partial<Graph>) => api.put<{ graph: Graph }>(`/graph/${id}`, data),
  delete: (id: string) => api.delete<{ deleted: boolean }>(`/graph/${id}`),
};

export const policiesApi = {
  list: () => api.get<{ policies: Policy[] }>('/policy'),
  get: (id: string) => api.get<{ policy: Policy }>(`/policy/${id}`),
  create: (data: { graphId: string; name: string; edges: Record<string, PolicyEdgeConfig> }) =>
    api.post<{ policy: Policy; dangerousFlags: DangerousFlag[] }>('/policy', data),
  update: (id: string, data: Partial<Policy>) => api.put<{ policy: Policy; dangerousFlags: DangerousFlag[] }>(`/policy/${id}`, data),
};

export const experimentsApi = {
  list: () => api.get<{ experiments: Experiment[] }>('/experiment'),
  get: (id: string) => api.get<{ experiment: Experiment }>(`/experiment/${id}`),
  create: (data: { graphId: string; policyId?: string; name: string; seed: number; scenario: Record<string, unknown> }) =>
    api.post<{ experiment: Experiment }>('/experiment', data),
};

export const simulateApi = {
  run: (data: SimulationRequest) => api.post<SimulationResponse>('/simulate', data),
};

export const healthApi = {
  check: () => api.get<{ status: string; service: string; timestamp: string }>('/health', { requireAuth: false }),
};