import { useEffect, useRef, useCallback, useState } from 'react';
import { persistenceManager } from '../services/persistence/persistenceWrapper';
import { eventInterceptor } from '../services/events/eventInterceptor';
import { auditLogger, AuditEventType } from '../services/security/auditLogger';
// Hook for persisting Zustand store state
export function usePersistentStore(store, storeId, options = {}) {
    const { enabled = true, syncInterval = 60000, maxSnapshots = 10, encryptState = true, debounceDelay = 1000, onSaveSuccess, onSaveError, onLoadSuccess, onLoadError, ...restOptions } = options;
    const isInitialized = useRef(false);
    const [isLoading, setIsLoading] = useState(true);
    const [lastSyncTime, setLastSyncTime] = useState(null);
    const [syncError, setSyncError] = useState(null);
    // Load initial state
    useEffect(() => {
        if (!enabled || isInitialized.current)
            return;
        const loadState = async () => {
            try {
                setIsLoading(true);
                const savedState = await persistenceManager.loadSnapshot(storeId, {
                    storeId,
                    encryptState,
                    ...restOptions
                });
                if (savedState) {
                    store.setState(savedState);
                    onLoadSuccess?.(savedState);
                    await auditLogger.log(AuditEventType.DATA_ACCESSED, 'success', { action: 'state_restored', storeId });
                }
            }
            catch (error) {
                console.error('Failed to load persisted state:', error);
                setSyncError(error);
                onLoadError?.(error);
                await auditLogger.log(AuditEventType.SYSTEM_ERROR, 'failure', {
                    action: 'state_restore_failed',
                    storeId,
                    error: error.message
                });
            }
            finally {
                setIsLoading(false);
                isInitialized.current = true;
            }
        };
        loadState();
    }, [enabled, storeId]);
    // Save state manually
    const saveState = useCallback(async () => {
        if (!enabled)
            return;
        try {
            const state = store.getState();
            await persistenceManager.saveSnapshot(storeId, state, {
                storeId,
                encryptState,
                maxSnapshots,
                ...restOptions
            });
            setLastSyncTime(Date.now());
            setSyncError(null);
            onSaveSuccess?.(state);
            eventInterceptor.emit({
                type: 'persistence:saved',
                category: 'state',
                source: 'usePersistentStore',
                data: { storeId }
            });
        }
        catch (error) {
            console.error('Failed to save state:', error);
            setSyncError(error);
            onSaveError?.(error);
        }
    }, [enabled, storeId, encryptState, maxSnapshots, onSaveSuccess, onSaveError]);
    // Set up auto-sync
    useEffect(() => {
        if (!enabled || !syncInterval)
            return;
        persistenceManager.startAutoSync(storeId, () => store.getState(), {
            storeId,
            syncInterval,
            encryptState,
            maxSnapshots,
            onSync: (state) => {
                setLastSyncTime(Date.now());
                onSaveSuccess?.(state);
            },
            onError: (error) => {
                setSyncError(error);
                onSaveError?.(error);
            },
            ...restOptions
        });
        return () => {
            persistenceManager.stopAutoSync(storeId);
        };
    }, [enabled, storeId, syncInterval]);
    // Set up debounced persistence on state changes
    useEffect(() => {
        if (!enabled || !debounceDelay)
            return;
        const unsubscribe = store.subscribe((state) => {
            persistenceManager.debouncedWrite(storeId, state, {
                storeId,
                debounceDelay,
                encryptState,
                maxSnapshots,
                onError: (error) => {
                    setSyncError(error);
                    onSaveError?.(error);
                },
                ...restOptions
            });
        });
        return unsubscribe;
    }, [enabled, storeId, debounceDelay]);
    return {
        isLoading,
        lastSyncTime,
        syncError,
        saveState,
        clearSnapshots: () => persistenceManager.clearSnapshots(storeId),
        getSnapshots: () => persistenceManager.getSnapshots(storeId),
        exportState: () => persistenceManager.exportSnapshots(storeId),
        importState: (data) => persistenceManager.importSnapshots(data)
    };
}
// Hook for persisting component state
export function usePersistentState(key, initialValue, options = {}) {
    const [state, setState] = useState(initialValue);
    const [isLoading, setIsLoading] = useState(true);
    const [lastSyncTime, setLastSyncTime] = useState(null);
    const [syncError, setSyncError] = useState(null);
    const isInitialized = useRef(false);
    const { enabled = true, encryptState = true, debounceDelay = 500, ...restOptions } = options;
    // Load initial state
    useEffect(() => {
        if (!enabled || isInitialized.current)
            return;
        const loadState = async () => {
            try {
                setIsLoading(true);
                const savedState = await persistenceManager.loadSnapshot(key, {
                    storeId: key,
                    encryptState,
                    ...restOptions
                });
                if (savedState !== null) {
                    setState(savedState);
                    options.onLoadSuccess?.(savedState);
                }
            }
            catch (error) {
                console.error('Failed to load persistent state:', error);
                setSyncError(error);
                options.onLoadError?.(error);
            }
            finally {
                setIsLoading(false);
                isInitialized.current = true;
            }
        };
        loadState();
    }, [enabled, key]);
    // Persist state changes
    useEffect(() => {
        if (!enabled || !isInitialized.current)
            return;
        persistenceManager.debouncedWrite(key, state, {
            storeId: key,
            debounceDelay,
            encryptState,
            onError: (error) => {
                setSyncError(error);
                options.onSaveError?.(error);
            },
            ...restOptions
        });
        setLastSyncTime(Date.now());
    }, [enabled, key, state, debounceDelay]);
    // Enhanced setState that tracks changes
    const setPersistentState = useCallback((value) => {
        setState(prev => {
            const newValue = typeof value === 'function' ? value(prev) : value;
            eventInterceptor.emit({
                type: 'state:changed',
                category: 'state',
                source: 'usePersistentState',
                data: { key, previousValue: prev, newValue }
            });
            return newValue;
        });
    }, [key]);
    // Reset to initial value
    const reset = useCallback(() => {
        setState(initialValue);
        setLastSyncTime(null);
        setSyncError(null);
    }, [initialValue]);
    return [state, setPersistentState, { isLoading, lastSyncTime, syncError, reset }];
}
// Hook for tracking component interactions
export function useTrackedComponent(componentName, metadata) {
    const mountTime = useRef(Date.now());
    const interactionCount = useRef(0);
    useEffect(() => {
        eventInterceptor.emit({
            type: 'component:mounted',
            category: 'user',
            source: componentName,
            metadata: {
                ...metadata,
                mountTime: mountTime.current
            }
        });
        return () => {
            eventInterceptor.emit({
                type: 'component:unmounted',
                category: 'user',
                source: componentName,
                metadata: {
                    ...metadata,
                    mountDuration: Date.now() - mountTime.current,
                    interactionCount: interactionCount.current
                }
            });
        };
    }, [componentName]);
    const trackInteraction = useCallback((interactionType, data) => {
        interactionCount.current++;
        eventInterceptor.emit({
            type: `component:${interactionType}`,
            category: 'user',
            source: componentName,
            data,
            metadata: {
                ...metadata,
                interactionNumber: interactionCount.current
            }
        });
    }, [componentName, metadata]);
    return { trackInteraction };
}
// Hook for session-based persistence
export function useSessionPersistence(key, initialValue) {
    const [value, setValue] = useState(() => {
        try {
            const item = sessionStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        }
        catch {
            return initialValue;
        }
    });
    useEffect(() => {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
        }
        catch (error) {
            console.error('Failed to save to session storage:', error);
        }
    }, [key, value]);
    return [value, setValue];
}
// Hook for syncing state across tabs
export function useCrossTabState(key, initialValue) {
    const [state, setState] = useState(initialValue);
    useEffect(() => {
        // Load initial value from localStorage
        try {
            const stored = localStorage.getItem(key);
            if (stored) {
                setState(JSON.parse(stored));
            }
        }
        catch (error) {
            console.error('Failed to load cross-tab state:', error);
        }
        // Listen for changes from other tabs
        const handleStorageChange = (e) => {
            if (e.key === key && e.newValue) {
                try {
                    setState(JSON.parse(e.newValue));
                }
                catch (error) {
                    console.error('Failed to parse cross-tab state:', error);
                }
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [key]);
    const setCrossTabState = useCallback((value) => {
        setState(prev => {
            const newValue = typeof value === 'function' ? value(prev) : value;
            try {
                localStorage.setItem(key, JSON.stringify(newValue));
            }
            catch (error) {
                console.error('Failed to save cross-tab state:', error);
            }
            return newValue;
        });
    }, [key]);
    return [state, setCrossTabState];
}
