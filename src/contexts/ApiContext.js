import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import axios from 'axios';
import { showToast, handleApiError } from '../components/ErrorHandling';
// Create context
const ApiContext = createContext(undefined);
// Default configuration
const defaultConfig = {
    baseURL: process.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
    retryAttempts: 3,
    retryDelay: 1000,
};
const defaultCacheConfig = {
    enabled: true,
    ttl: 5 * 60 * 1000, // 5 minutes
    maxSize: 100,
};
// API Provider Component
export const ApiProvider = ({ children, config = {}, cacheConfig = {} }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeRequests, setActiveRequests] = useState(new Map());
    const [requestHistory, setRequestHistory] = useState([]);
    const axiosInstance = useRef();
    const cache = useRef(new Map());
    const abortControllers = useRef(new Map());
    const finalConfig = { ...defaultConfig, ...config };
    const finalCacheConfig = { ...defaultCacheConfig, ...cacheConfig };
    // Initialize axios instance
    if (!axiosInstance.current) {
        axiosInstance.current = axios.create(finalConfig);
        // Request interceptor
        axiosInstance.current.interceptors.request.use((config) => {
            const requestId = generateRequestId();
            const request = {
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
        }, (error) => {
            return Promise.reject(error);
        });
        // Response interceptor
        axiosInstance.current.interceptors.response.use((response) => {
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
        }, async (error) => {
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
            if (config &&
                config.__retryCount < finalConfig.retryAttempts &&
                error.response?.status !== 401 &&
                error.response?.status !== 403) {
                config.__retryCount += 1;
                await new Promise(resolve => setTimeout(resolve, finalConfig.retryDelay * config.__retryCount));
                return axiosInstance.current(config);
            }
            return Promise.reject(error);
        });
    }
    // Helper functions
    const generateRequestId = () => {
        return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    };
    const updateRequest = (requestId, updates) => {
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
    const getCacheKey = (url, config) => {
        return `${config?.method || 'GET'}_${url}_${JSON.stringify(config?.params || {})}`;
    };
    const getFromCache = (key) => {
        if (!finalCacheConfig.enabled)
            return null;
        const entry = cache.current.get(key);
        if (entry) {
            const isExpired = Date.now() - entry.timestamp > entry.ttl;
            if (!isExpired) {
                return entry.data;
            }
            else {
                cache.current.delete(key);
            }
        }
        return null;
    };
    const setToCache = (key, data, ttl) => {
        if (!finalCacheConfig.enabled)
            return;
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
    const request = useCallback(async (config) => {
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
            const response = await axiosInstance.current.request(config);
            // Cache successful GET requests
            if (config.method?.toUpperCase() === 'GET') {
                const cacheKey = getCacheKey(config.url || '', config);
                setToCache(cacheKey, response.data);
            }
            return response.data;
        }
        catch (err) {
            const apiError = handleApiError(err);
            setError(apiError);
            throw apiError;
        }
        finally {
            setLoading(false);
        }
    }, []);
    const get = useCallback((url, config) => {
        return request({ ...config, method: 'GET', url });
    }, [request]);
    const post = useCallback((url, data, config) => {
        return request({ ...config, method: 'POST', url, data });
    }, [request]);
    const put = useCallback((url, data, config) => {
        return request({ ...config, method: 'PUT', url, data });
    }, [request]);
    const patch = useCallback((url, data, config) => {
        return request({ ...config, method: 'PATCH', url, data });
    }, [request]);
    const deleteMethod = useCallback((url, config) => {
        return request({ ...config, method: 'DELETE', url });
    }, [request]);
    const upload = useCallback(async (url, file, onProgress) => {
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
    const download = useCallback(async (url, filename) => {
        try {
            const response = await axiosInstance.current.get(url, {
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
        }
        catch (err) {
            const apiError = handleApiError(err);
            showToast({
                type: 'error',
                title: 'Download Failed',
                message: apiError.message,
            });
            throw apiError;
        }
    }, []);
    const cancelRequest = useCallback((requestId) => {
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
    const setAuthToken = useCallback((token) => {
        if (token) {
            axiosInstance.current.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        else {
            delete axiosInstance.current.defaults.headers.common['Authorization'];
        }
    }, []);
    const setHeader = useCallback((key, value) => {
        axiosInstance.current.defaults.headers.common[key] = value;
    }, []);
    const removeHeader = useCallback((key) => {
        delete axiosInstance.current.defaults.headers.common[key];
    }, []);
    const clearCache = useCallback((pattern) => {
        if (pattern) {
            const regex = new RegExp(pattern);
            Array.from(cache.current.keys()).forEach(key => {
                if (regex.test(key)) {
                    cache.current.delete(key);
                }
            });
        }
        else {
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
    const value = {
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
    return _jsx(ApiContext.Provider, { value: value, children: children });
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
export const useApiGet = (url, options) => {
    const api = useApi();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const fetch = useCallback(async () => {
        if (options?.enabled === false)
            return;
        try {
            setLoading(true);
            setError(null);
            const result = await api.get(url, { params: options?.params });
            setData(result);
            options?.onSuccess?.(result);
        }
        catch (err) {
            const apiError = err;
            setError(apiError);
            options?.onError?.(apiError);
        }
        finally {
            setLoading(false);
        }
    }, [api, url, options]);
    useEffect(() => {
        fetch();
    }, [fetch]);
    return { data, loading, error, refetch: fetch };
};
export const useApiMutation = (mutationFn, options) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);
    const mutate = useCallback(async (variables) => {
        try {
            setLoading(true);
            setError(null);
            const result = await mutationFn(variables);
            setData(result);
            options?.onSuccess?.(result);
            return result;
        }
        catch (err) {
            const apiError = err;
            setError(apiError);
            options?.onError?.(apiError);
            throw apiError;
        }
        finally {
            setLoading(false);
        }
    }, [mutationFn, options]);
    return { mutate, loading, error, data };
};
// Export everything
export default ApiContext;
