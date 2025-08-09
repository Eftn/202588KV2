import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { showToast, handleApiError } from '../components/ErrorHandling';

// API Configuration
export interface ApiConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
  withCredentials?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
}

// Request/Response Types
export interface ApiRequest {
  id: string;
  method: string;
  url: string;
  timestamp: Date;
  status: 'pending' | 'success' | 'error' | 'cancelled';
  duration?: number;
  error?: any;
  response?: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: any;
}

// Cache Configuration
interface CacheConfig {
  enabled: boolean;
  ttl: number; // Time to live in milliseconds
  maxSize: number;
}

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number;
}

// API Context Value
interface ApiContextValue {
  // Core API methods
  get: <T = any>(url: string, config?: AxiosRequestConfig) => Promise<T>;
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => Promise<T>;
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => Promise<T>;
  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => Promise<T>;
  delete: <T = any>(url: string, config?: AxiosRequestConfig) => Promise<T>;
  
  // Utility methods
  request: <T = any>(config: AxiosRequestConfig) => Promise<T>;
  upload: (url: string, file: File, onProgress?: (progress: number) => void) => Promise<any>;
  download: (url: string, filename?: string) => Promise<void>;
  
  // Request management
  cancelRequest: (requestId: string) => void;
  cancelAllRequests: () => void;
  getActiveRequests: () => ApiRequest[];
  getRequestHistory: () => ApiRequest[];
  
  // Configuration
  setAuthToken: (token: string | null) => void;
  setHeader: (key: string, value: string) => void;
  removeHeader: (key: string) => void;
  
  // Cache management
  clearCache: (pattern?: string) => void;
  getCacheStats: () => { size: number; entries: number };
  
  // State
  loading: boolean;
  error: ApiError | null;
}

// Create context
const ApiContext = createContext<ApiContextValue | undefined>(undefined);

// Default configuration
const defaultConfig: ApiConfig = {
  baseURL: process.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  retryAttempts: 3,
  retryDelay: 1000,
};

const defaultCacheConfig: CacheConfig = {
  enabled: true,
  ttl: 5 * 60 * 1000, // 5 minutes
  maxSize: 100,
};

// API Provider Component
export const ApiProvider: React.FC<{
  children: React.ReactNode;
  config?: Partial<ApiConfig>;
  cacheConfig?: Partial<CacheConfig>;
}> = ({ children, config = {}, cacheConfig = {} }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [activeRequests, setActiveRequests] = useState<Map<string, ApiRequest>>(new Map());
  const [requestHistory, setRequestHistory] = useState<ApiRequest[]>([]);
  
  const axiosInstance = useRef<AxiosInstance>();
  const cache = useRef<Map<string, CacheEntry>>(new Map());
  const abortControllers = useRef<Map<string, AbortController>>(new Map());
  
  const finalConfig = { ...defaultConfig, ...config };
  const finalCacheConfig = { ...defaultCacheConfig, ...cacheConfig };
  
  // Initialize axios instance
  if (!axiosInstance.current) {
    axiosInstance.current = axios.create(finalConfig);
    
    // Request interceptor
    axiosInstance.current.interceptors.request.use(
      (config) => {
        const requestId = generateRequestId();
        const request: ApiRequest = {
          id: requestId,
          method: config.method?.toUpperCase() || 'GET',
          url: config.url || '',
          timestamp: new Date(),
          status: 'pending',
        };
        
        setActiveRequests(prev => new Map(prev).set(requestId, request));
        config.metadata = { requestId };
        
        // Add abort controller
        const controller = new AbortController();
        abortControllers.current.set(requestId, controller);
        config.signal = controller.signal;
        
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
    
    // Response interceptor
    axiosInstance.current.interceptors.response.use(
      (response) => {
        const requestId = response.config.metadata?.requestId;
        if (requestId) {
          updateRequest(requestId, {
            status: 'success',
            duration: Date.now() - activeRequests.get(requestId)?.timestamp.getTime() || 0,
            response: response.data,
          });
          abortControllers.current.delete(requestId);
        }
        return response;
      },
      async (error: AxiosError) => {
        const requestId = error.config?.metadata?.requestId;
        if (requestId) {
          updateRequest(requestId, {
            status: 'error',
            duration: Date.now() - activeRequests.get(requestId)?.timestamp.getTime() || 0,
            error: error.response?.data || error.message,
          });
          abortControllers.current.delete(requestId);
        }
        
        // Retry logic
        const config = error.config;
        if (config && !config.__retryCount) {
          config.__retryCount = 0;
        }
        
        if (
          config &&
          config.__retryCount < finalConfig.retryAttempts! &&
          error.response?.status !== 401 &&
          error.response?.status !== 403
        ) {
          config.__retryCount += 1;
          await new Promise(resolve => setTimeout(resolve, finalConfig.retryDelay! * config.__retryCount));
          return axiosInstance.current!(config);
        }
        
        return Promise.reject(error);
      }
    );
  }
  
  // Helper functions
  const generateRequestId = () => {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };
  
  const updateRequest = (requestId: string, updates: Partial<ApiRequest>) => {
    setActiveRequests(prev => {
      const request = prev.get(requestId);
      if (request) {
        const updatedRequest = { ...request, ...updates };
        const newMap = new Map(prev);
        newMap.set(requestId, updatedRequest);
        
        // Move to history if completed
        if (updates.status === 'success' || updates.status === 'error') {
          setRequestHistory(history => [...history, updatedRequest].slice(-100));
          newMap.delete(requestId);
        }
        
        return newMap;
      }
      return prev;
    });
  };
  
  const getCacheKey = (url: string, config?: AxiosRequestConfig) => {
    return `${config?.method || 'GET'}_${url}_${JSON.stringify(config?.params || {})}`;
  };
  
  const getFromCache = (key: string): any | null => {
    if (!finalCacheConfig.enabled) return null;
    
    const entry = cache.current.get(key);
    if (entry) {
      const isExpired = Date.now() - entry.timestamp > entry.ttl;
      if (!isExpired) {
        return entry.data;
      } else {
        cache.current.delete(key);
      }
    }
    return null;
  };
  
  const setToCache = (key: string, data: any, ttl?: number) => {
    if (!finalCacheConfig.enabled) return;
    
    // Enforce max cache size
    if (cache.current.size >= finalCacheConfig.maxSize) {
      const firstKey = cache.current.keys().next().value;
      cache.current.delete(firstKey);
    }
    
    cache.current.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttl || finalCacheConfig.ttl,
    });
  };
  
  // API Methods
  const request = useCallback(async <T = any>(config: AxiosRequestConfig): Promise<T> => {
    try {
      setLoading(true);
      setError(null);
      
      // Check cache for GET requests
      if (config.method?.toUpperCase() === 'GET') {
        const cacheKey = getCacheKey(config.url || '', config);
        const cachedData = getFromCache(cacheKey);
        if (cachedData !== null) {
          return cachedData;
        }
      }
      
      const response = await axiosInstance.current!.request<T>(config);
      
      // Cache successful GET requests
      if (config.method?.toUpperCase() === 'GET') {
        const cacheKey = getCacheKey(config.url || '', config);
        setToCache(cacheKey, response.data);
      }
      
      return response.data;
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError);
      throw apiError;
    } finally {
      setLoading(false);
    }
  }, []);
  
  const get = useCallback(<T = any>(url: string, config?: AxiosRequestConfig) => {
    return request<T>({ ...config, method: 'GET', url });
  }, [request]);
  
  const post = useCallback(<T = any>(url: string, data?: any, config?: AxiosRequestConfig) => {
    return request<T>({ ...config, method: 'POST', url, data });
  }, [request]);
  
  const put = useCallback(<T = any>(url: string, data?: any, config?: AxiosRequestConfig) => {
    return request<T>({ ...config, method: 'PUT', url, data });
  }, [request]);
  
  const patch = useCallback(<T = any>(url: string, data?: any, config?: AxiosRequestConfig) => {
    return request<T>({ ...config, method: 'PATCH', url, data });
  }, [request]);
  
  const deleteMethod = useCallback(<T = any>(url: string, config?: AxiosRequestConfig) => {
    return request<T>({ ...config, method: 'DELETE', url });
  }, [request]);
  
  const upload = useCallback(async (url: string, file: File, onProgress?: (progress: number) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return request({
      method: 'POST',
      url,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
  }, [request]);
  
  const download = useCallback(async (url: string, filename?: string) => {
    try {
      const response = await axiosInstance.current!.get(url, {
        responseType: 'blob',
      });
      
      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || url.split('/').pop() || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      const apiError = handleApiError(err);
      showToast({
        type: 'error',
        title: 'Download Failed',
        message: apiError.message,
      });
      throw apiError;
    }
  }, []);
  
  const cancelRequest = useCallback((requestId: string) => {
    const controller = abortControllers.current.get(requestId);
    if (controller) {
      controller.abort();
      updateRequest(requestId, { status: 'cancelled' });
      abortControllers.current.delete(requestId);
    }
  }, []);
  
  const cancelAllRequests = useCallback(() => {
    abortControllers.current.forEach((controller, requestId) => {
      controller.abort();
      updateRequest(requestId, { status: 'cancelled' });
    });
    abortControllers.current.clear();
  }, []);
  
  const setAuthToken = useCallback((token: string | null) => {
    if (token) {
      axiosInstance.current!.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axiosInstance.current!.defaults.headers.common['Authorization'];
    }
  }, []);
  
  const setHeader = useCallback((key: string, value: string) => {
    axiosInstance.current!.defaults.headers.common[key] = value;
  }, []);
  
  const removeHeader = useCallback((key: string) => {
    delete axiosInstance.current!.defaults.headers.common[key];
  }, []);
  
  const clearCache = useCallback((pattern?: string) => {
    if (pattern) {
      const regex = new RegExp(pattern);
      Array.from(cache.current.keys()).forEach(key => {
        if (regex.test(key)) {
          cache.current.delete(key);
        }
      });
    } else {
      cache.current.clear();
    }
  }, []);
  
  const getCacheStats = useCallback(() => {
    let size = 0;
    cache.current.forEach(entry => {
      size += JSON.stringify(entry).length;
    });
    return {
      size,
      entries: cache.current.size,
    };
  }, []);
  
  const getActiveRequests = useCallback(() => {
    return Array.from(activeRequests.values());
  }, [activeRequests]);
  
  const getRequestHistory = useCallback(() => {
    return requestHistory;
  }, [requestHistory]);
  
  const value: ApiContextValue = {
    get,
    post,
    put,
    patch,
    delete: deleteMethod,
    request,
    upload,
    download,
    cancelRequest,
    cancelAllRequests,
    getActiveRequests,
    getRequestHistory,
    setAuthToken,
    setHeader,
    removeHeader,
    clearCache,
    getCacheStats,
    loading,
    error,
  };
  
  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
};

// Hook to use API context
export const useApi = () => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within ApiProvider');
  }
  return context;
};

// Utility hooks
export const useApiGet = <T = any>(url: string, options?: {
  params?: any;
  enabled?: boolean;
  onSuccess?: (data: T) => void;
  onError?: (error: ApiError) => void;
}) => {
  const api = useApi();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  
  const fetch = useCallback(async () => {
    if (options?.enabled === false) return;
    
    try {
      setLoading(true);
      setError(null);
      const result = await api.get<T>(url, { params: options?.params });
      setData(result);
      options?.onSuccess?.(result);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError);
      options?.onError?.(apiError);
    } finally {
      setLoading(false);
    }
  }, [api, url, options]);
  
  useEffect(() => {
    fetch();
  }, [fetch]);
  
  return { data, loading, error, refetch: fetch };
};

export const useApiMutation = <TData = any, TVariables = any>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: {
    onSuccess?: (data: TData) => void;
    onError?: (error: ApiError) => void;
  }
) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [data, setData] = useState<TData | null>(null);
  
  const mutate = useCallback(async (variables: TVariables) => {
    try {
      setLoading(true);
      setError(null);
      const result = await mutationFn(variables);
      setData(result);
      options?.onSuccess?.(result);
      return result;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError);
      options?.onError?.(apiError);
      throw apiError;
    } finally {
      setLoading(false);
    }
  }, [mutationFn, options]);
  
  return { mutate, loading, error, data };
};

// Export everything
export default ApiContext;

// Extend AxiosRequestConfig to include metadata
declare module 'axios' {
  export interface AxiosRequestConfig {
    metadata?: any;
    __retryCount?: number;
  }
}