import { vi } from 'vitest';
// Mock encryption service
vi.mock('../../encryption/encryptionService', () => ({
    encryptionService: {
        encrypt: vi.fn((data) => Promise.resolve(`encrypted:${data}`)),
        decrypt: vi.fn((data) => Promise.resolve(data.replace('encrypted:', ''))),
        encryptField: vi.fn((field) => `encrypted:${field}`),
        decryptField: vi.fn((field) => field.replace('encrypted:', '')),
        generateKey: vi.fn(() => 'mock-key'),
        isInitialized: true
    }
}));
// Mock audit logger
vi.mock('../../security/auditLogger', () => ({
    auditLogger: {
        log: vi.fn(),
        getAuditTrail: vi.fn(() => []),
        clearAuditTrail: vi.fn()
    },
    AuditEventType: {
        USER_LOGIN: 'USER_LOGIN',
        USER_LOGOUT: 'USER_LOGOUT',
        DATA_ACCESS: 'DATA_ACCESS',
        DATA_UPDATED: 'DATA_UPDATED',
        SECURITY_EVENT: 'SECURITY_EVENT',
        SYSTEM_EVENT: 'SYSTEM_EVENT'
    }
}));
// Mock WebSocket
global.WebSocket = vi.fn(() => ({
    send: vi.fn(),
    close: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    readyState: 1,
    CONNECTING: 0,
    OPEN: 1,
    CLOSING: 2,
    CLOSED: 3
}));
// Mock performance API
global.performance = {
    ...global.performance,
    now: vi.fn(() => Date.now()),
    mark: vi.fn(),
    measure: vi.fn(),
    getEntriesByName: vi.fn(() => []),
    getEntriesByType: vi.fn(() => []),
    clearMarks: vi.fn(),
    clearMeasures: vi.fn()
};
// Mock Worker
global.Worker = vi.fn(() => ({
    postMessage: vi.fn(),
    terminate: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    onmessage: null,
    onerror: null
}));
// Mock crypto
global.crypto = {
    ...global.crypto,
    getRandomValues: vi.fn((array) => {
        if (array && typeof array.length === 'number') {
            for (let i = 0; i < array.length; i++) {
                array[i] = Math.floor(Math.random() * 256);
            }
        }
        return array;
    }),
    subtle: {
        encrypt: vi.fn(),
        decrypt: vi.fn(),
        generateKey: vi.fn(),
        importKey: vi.fn(),
        exportKey: vi.fn(),
        sign: vi.fn(),
        verify: vi.fn(),
        digest: vi.fn()
    }
};
// Mock console methods to reduce noise in tests
const originalConsole = { ...console };
global.console = {
    ...console,
    log: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    debug: vi.fn()
};
// Restore console for test output
export const restoreConsole = () => {
    global.console = originalConsole;
};
// Helper to clear all mocks
export const clearAllMocks = () => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
};
// Helper to setup IndexedDB mock
export const setupIndexedDBMock = () => {
    const databases = new Map();
    const stores = new Map();
    const createObjectStore = (name, options) => {
        const store = {
            name,
            keyPath: options?.keyPath,
            indexes: new Map(),
            data: new Map(),
            createIndex: vi.fn((indexName, keyPath, options) => {
                store.indexes.set(indexName, { keyPath, options });
            })
        };
        stores.set(name, store);
        return store;
    };
    const createTransaction = (storeNames, mode) => {
        const transaction = {
            mode,
            stores: storeNames,
            objectStore: vi.fn((name) => {
                const store = stores.get(name);
                if (!store)
                    throw new Error(`Store ${name} not found`);
                return {
                    add: vi.fn((value) => {
                        const key = value[store.keyPath] || Date.now();
                        store.data.set(key, value);
                        return { onsuccess: null, onerror: null };
                    }),
                    get: vi.fn((key) => {
                        const value = store.data.get(key);
                        return {
                            onsuccess: null,
                            onerror: null,
                            result: value
                        };
                    }),
                    delete: vi.fn((key) => {
                        store.data.delete(key);
                        return { onsuccess: null, onerror: null };
                    }),
                    clear: vi.fn(() => {
                        store.data.clear();
                        return { onsuccess: null, onerror: null };
                    }),
                    openCursor: vi.fn(() => ({
                        onsuccess: null,
                        onerror: null,
                        result: null
                    })),
                    index: vi.fn((indexName) => ({
                        openCursor: vi.fn(() => ({
                            onsuccess: null,
                            onerror: null,
                            result: null
                        }))
                    }))
                };
            }),
            oncomplete: null,
            onerror: null,
            onabort: null
        };
        return transaction;
    };
    global.indexedDB = {
        open: vi.fn((name, version) => {
            const request = {
                result: {
                    name,
                    version: version || 1,
                    objectStoreNames: {
                        contains: vi.fn((name) => stores.has(name))
                    },
                    createObjectStore,
                    transaction: createTransaction,
                    close: vi.fn()
                },
                onsuccess: null,
                onerror: null,
                onupgradeneeded: null
            };
            // Simulate async success
            setTimeout(() => {
                if (request.onsuccess)
                    request.onsuccess({ target: request });
            }, 0);
            return request;
        }),
        deleteDatabase: vi.fn((name) => {
            databases.delete(name);
            stores.clear();
            return { onsuccess: null, onerror: null };
        })
    };
};
// Setup all mocks
setupIndexedDBMock();
