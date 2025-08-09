import { defineConfig } from 'vitest/config';
import path from 'path';
export default defineConfig({
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./setup.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            exclude: [
                'node_modules/',
                'src/services/persistence/__tests__/',
            ],
        },
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, '../../../'),
            '@services': path.resolve(__dirname, '../../'),
            '@components': path.resolve(__dirname, '../../../components'),
            '@state': path.resolve(__dirname, '../../../state'),
            '@utils': path.resolve(__dirname, '../../../utils'),
        },
    },
});
