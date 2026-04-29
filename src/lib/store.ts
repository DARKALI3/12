import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Task, Category, AnalyticsSummary } from '@/lib/types';

const API_BASE = '/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

interface TaskState {
  tasks: (Task & { log_status?: string; log_id?: string })[];
  categories: Category[];
  selectedDate: string;
  isLoading: boolean;
  fetchTasks: (date?: string) => Promise<void>;
  fetchCategories: () => Promise<void>;
  toggleTask: (taskId: string, status: string) => Promise<void>;
  createTask: (task: Partial<Task>) => Promise<boolean>;
  updateTask: (id: string, task: Partial<Task>) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  setSelectedDate: (date: string) => void;
}

interface AnalyticsState {
  analytics: AnalyticsSummary | null;
  isLoading: boolean;
  fetchAnalytics: (userId?: string) => Promise<void>;
}

interface AdminState {
  users: (User & { today_total: number; today_completed: number; today_percentage: number })[];
  isLoading: boolean;
  fetchUsers: () => Promise<void>;
  createUser: (data: { username: string; email: string; password: string; display_name: string; role: string }) => Promise<boolean>;
  exportReport: (format: string, filters?: Record<string, string>) => Promise<void>;
}

interface ThemeState {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

function getHeaders(): Record<string, string> {
  const token = JSON.parse(localStorage.getItem('auth-storage') || '{}')?.state?.token;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      login: async (username, password) => {
        set({ isLoading: true });
        try {
          const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
          });
          const data = await res.json();
          if (data.success) {
            set({ user: data.data.user, token: data.data.token, isAuthenticated: true, isLoading: false });
            return true;
          }
          set({ isLoading: false });
          return false;
        } catch {
          set({ isLoading: false });
          return false;
        }
      },
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      fetchMe: async () => {
        try {
          const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
          const data = await res.json();
          if (data.success) {
            set({ user: data.data });
          } else {
            get().logout();
          }
        } catch {
          get().logout();
        }
      },
    }),
    { name: 'auth-storage', partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }) }
  )
);

export const useTaskStore = create<TaskState>()((set) => ({
  tasks: [],
  categories: [],
  selectedDate: new Date().toISOString().split('T')[0],
  isLoading: false,
  fetchTasks: async (date?: string) => {
    set({ isLoading: true });
    try {
      const d = date || useTaskStore.getState().selectedDate;
      const res = await fetch(`${API_BASE}/tasks?date=${d}`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) set({ tasks: data.data, isLoading: false });
      else set({ isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },
  fetchCategories: async () => {
    try {
      const res = await fetch(`${API_BASE}/categories`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) set({ categories: data.data });
    } catch { /* ignore */ }
  },
  toggleTask: async (taskId, status) => {
    const date = useTaskStore.getState().selectedDate;
    try {
      await fetch(`${API_BASE}/task-logs`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ task_id: taskId, date, status }),
      });
      // Optimistic update
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, log_status: status } : t
        ),
      }));
    } catch { /* ignore */ }
  },
  createTask: async (task) => {
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(task),
      });
      const data = await res.json();
      return data.success;
    } catch {
      return false;
    }
  },
  updateTask: async (id, task) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(task),
      });
      const data = await res.json();
      return data.success;
    } catch {
      return false;
    }
  },
  deleteTask: async (id) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      const data = await res.json();
      return data.success;
    } catch {
      return false;
    }
  },
  setSelectedDate: (date) => {
    set({ selectedDate: date });
    useTaskStore.getState().fetchTasks(date);
  },
}));

export const useAnalyticsStore = create<AnalyticsState>()((set) => ({
  analytics: null,
  isLoading: false,
  fetchAnalytics: async (userId?: string) => {
    set({ isLoading: true });
    try {
      const url = userId ? `${API_BASE}/analytics?userId=${userId}` : `${API_BASE}/analytics`;
      const res = await fetch(url, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) set({ analytics: data.data, isLoading: false });
      else set({ isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },
}));

export const useAdminStore = create<AdminState>()((set) => ({
  users: [],
  isLoading: false,
  fetchUsers: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_BASE}/admin/users`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) set({ users: data.data, isLoading: false });
      else set({ isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },
  createUser: async (userData) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(userData),
      });
      const data = await res.json();
      if (data.success) {
        useAdminStore.getState().fetchUsers();
      }
      return data.success;
    } catch {
      return false;
    }
  },
  exportReport: async (format, filters = {}) => {
    try {
      const params = new URLSearchParams({ format, ...filters });
      const res = await fetch(`${API_BASE}/admin/reports?${params}`, { headers: getHeaders() });
      
      if (format === 'csv') {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `taskflow-report.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const data = await res.json();
        const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `taskflow-report.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch { /* ignore */ }
  },
}));

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'dark',
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
    }),
    { name: 'theme-storage' }
  )
);
