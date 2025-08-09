/**
 * Mock Firebase types for development
 * In production, install actual Firebase SDK
 */

export interface FirebaseApp {
    name: string;
    options: any;
}

export interface Firestore {
    app: FirebaseApp;
    collection: (path: string) => any;
    doc: (path: string) => any;
}

export interface Auth {
    app: FirebaseApp;
    currentUser: any;
}

export interface FirebaseStorage {
    app: FirebaseApp;
    ref: (path: string) => any;
}

export interface Functions {
    app: FirebaseApp;
    httpsCallable: (name: string) => any;
}

export function initializeApp(config: any): FirebaseApp {
    return {
        name: '[DEFAULT]',
        options: config
    };
}

export function getFirestore(app: FirebaseApp): Firestore {
    return {
        app,
        collection: (path: string) => ({ path }),
        doc: (path: string) => ({ path })
    };
}

export function getAuth(app: FirebaseApp): Auth {
    return {
        app,
        currentUser: null
    };
}

export function getStorage(app: FirebaseApp): FirebaseStorage {
    return {
        app,
        ref: (path: string) => ({ path })
    };
}

export function getFunctions(app: FirebaseApp): Functions {
    return {
        app,
        httpsCallable: (name: string) => ({ name })
    };
}