import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { encryptionService } from '../services/encryption/encryptionService';
import { keyManagementService } from '../services/encryption/keyManagement';
import { auditLogger, AuditEventType } from '../services/security/auditLogger';
// Encrypted storage adapter
const encryptedStorage = {
    getItem: async (name) => {
        try {
            const encryptedData = localStorage.getItem(name);
            if (!encryptedData)
                return null;
            // Get encryption key
            const keyId = localStorage.getItem(`${name}-key`);
            if (!keyId) {
                console.error('No encryption key found for store:', name);
                return null;
            }
            const key = await keyManagementService.getKey(keyId);
            if (!key) {
                console.error('Failed to retrieve encryption key');
                return null;
            }
            // Decrypt the data
            const decrypted = await encryptionService.decrypt(JSON.parse(encryptedData), key);
            // Log data access
            await auditLogger.log(AuditEventType.DATA_ACCESSED, 'success', { store: name, action: 'read' });
            return decrypted;
        }
        catch (error) {
            console.error('Failed to decrypt store data:', error);
            await auditLogger.log(AuditEventType.DATA_ACCESSED, 'failure', { store: name, error: error.message });
            return null;
        }
    },
    setItem: async (name, value) => {
        try {
            // Get or create encryption key
            let keyId = localStorage.getItem(`${name}-key`);
            if (!keyId) {
                keyId = await keyManagementService.generateKey('data', `store-${name}`);
                localStorage.setItem(`${name}-key`, keyId);
            }
            const key = await keyManagementService.getKey(keyId);
            if (!key) {
                throw new Error('Failed to retrieve encryption key');
            }
            // Encrypt the data
            const encrypted = await encryptionService.encrypt(value, key);
            localStorage.setItem(name, JSON.stringify(encrypted));
            // Log data update
            await auditLogger.log(AuditEventType.DATA_UPDATED, 'success', { store: name, action: 'write' });
        }
        catch (error) {
            console.error('Failed to encrypt store data:', error);
            await auditLogger.log(AuditEventType.DATA_UPDATED, 'failure', { store: name, error: error.message });
            throw error;
        }
    },
    removeItem: async (name) => {
        localStorage.removeItem(name);
        localStorage.removeItem(`${name}-key`);
        await auditLogger.log(AuditEventType.DATA_DELETED, 'success', { store: name });
    }
};
// Helper to create encrypted store
export function createEncryptedStore(stateCreator, options) {
    return create()(persist(stateCreator, {
        name: options.name,
        storage: createJSONStorage(() => encryptedStorage),
        version: options.version,
        migrate: options.migrate,
        partialize: (state) => {
            // If specific fields are specified, only encrypt those
            if (options.encryptFields && options.encryptFields.length > 0) {
                const partialState = {};
                for (const key in state) {
                    if (options.encryptFields.includes(key)) {
                        partialState[key] = state[key];
                    }
                }
                return partialState;
            }
            return state;
        }
    }));
}
export const useUserPreferencesStore = createEncryptedStore((set) => ({
    theme: 'light',
    language: 'en',
    notifications: true,
    dashboardLayout: 'default',
    sensitiveSettings: {
        apiKeys: {},
        webhookUrls: []
    },
    updateTheme: (theme) => set({ theme }),
    updateLanguage: (language) => set({ language }),
    updateNotifications: (notifications) => set({ notifications }),
    updateDashboardLayout: (dashboardLayout) => set({ dashboardLayout }),
    addApiKey: (name, key) => set((state) => ({
        sensitiveSettings: {
            ...state.sensitiveSettings,
            apiKeys: { ...state.sensitiveSettings.apiKeys, [name]: key }
        }
    })),
    removeApiKey: (name) => set((state) => {
        const { [name]: _, ...rest } = state.sensitiveSettings.apiKeys;
        return {
            sensitiveSettings: {
                ...state.sensitiveSettings,
                apiKeys: rest
            }
        };
    }),
    addWebhookUrl: (url) => set((state) => ({
        sensitiveSettings: {
            ...state.sensitiveSettings,
            webhookUrls: [...state.sensitiveSettings.webhookUrls, url]
        }
    })),
    removeWebhookUrl: (url) => set((state) => ({
        sensitiveSettings: {
            ...state.sensitiveSettings,
            webhookUrls: state.sensitiveSettings.webhookUrls.filter(u => u !== url)
        }
    }))
}), {
    name: 'user-preferences',
    encryptFields: ['sensitiveSettings']
});
export const useSessionStore = createEncryptedStore((set, get) => ({
    sessionId: null,
    userId: null,
    userRole: null,
    permissions: [],
    lastActivity: Date.now(),
    expiresAt: 0,
    setSession: (session) => {
        set({
            ...session,
            lastActivity: Date.now()
        });
        auditLogger.log(AuditEventType.LOGIN_SUCCESS, 'success', { userId: session.userId, role: session.userRole });
    },
    clearSession: () => {
        const { userId } = get();
        set({
            sessionId: null,
            userId: null,
            userRole: null,
            permissions: [],
            lastActivity: Date.now(),
            expiresAt: 0
        });
        if (userId) {
            auditLogger.log(AuditEventType.LOGOUT, 'success', { userId });
        }
    },
    updateActivity: () => set({ lastActivity: Date.now() }),
    isExpired: () => {
        const { expiresAt } = get();
        return Date.now() > expiresAt;
    }
}), {
    name: 'session',
    version: 1
});
// Utility to create field-level encrypted store
export function createFieldEncryptedStore(name, initialState, encryptedFields) {
    const stateCreator = (set) => {
        const actions = {
            reset: () => set(initialState)
        };
        // Create setter for each field
        for (const key in initialState) {
            const capitalizedKey = key.charAt(0).toUpperCase() + key.slice(1);
            actions[`set${capitalizedKey}`] = (value) => set({ [key]: value });
        }
        return {
            ...initialState,
            ...actions
        };
    };
    return createEncryptedStore(stateCreator, {
        name,
        encryptFields: encryptedFields
    });
}
// Example usage of field-level encryption
export const usePatientDataStore = createFieldEncryptedStore('patient-data', {
    patientId: '',
    name: '',
    dateOfBirth: '',
    ssn: '',
    medicalRecordNumber: '',
    insuranceInfo: {},
    medications: [],
    allergies: []
}, ['name', 'dateOfBirth', 'ssn', 'medicalRecordNumber', 'insuranceInfo']);
// Middleware for automatic PII detection and encryption
export function createPIIProtectedStore(stateCreator, name) {
    return create()(persist((set, get, api) => {
        // Wrap the set function to detect and mask PII
        const protectedSet = (partial, replace) => {
            let newState = partial;
            if (typeof partial === 'function') {
                const currentState = get();
                newState = partial(currentState);
            }
            // Check for PII in the new state
            const stateString = JSON.stringify(newState);
            const piiDetection = encryptionService.detectPII(stateString);
            if (piiDetection.hasPII) {
                console.warn('PII detected in state update:', piiDetection.types);
                auditLogger.log(AuditEventType.SUSPICIOUS_ACTIVITY, 'failure', {
                    reason: 'PII detected in unencrypted store',
                    types: piiDetection.types,
                    store: name
                });
            }
            return set(newState, replace);
        };
        return stateCreator(protectedSet, get, api);
    }, {
        name,
        storage: createJSONStorage(() => encryptedStorage)
    }));
}
