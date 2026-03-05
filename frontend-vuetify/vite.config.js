import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vuetify from 'vite-plugin-vuetify';
import { fileURLToPath, URL } from 'node:url';
import http from 'http';
import vueDevTools from 'vite-plugin-vue-devtools'
// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        vue(),
        vuetify({ autoImport: true }),
        vueDevTools()
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    server: {
        port: 5173,
        host: true,
        proxy: {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true,
                secure: false,
                agent: new http.Agent({ keepAlive: true }),
                configure: (proxy, options) => {
                    proxy.on('error', (err, req, res) => {
                        console.log('proxy error', err);
                    });
                }
            }
        }
    },
    build: {
        outDir: 'dist',
        ssourcemap: true,
        rollupOptions: {
            output: {
                manualChunks: {
                    'vuetify': ['vuetify'],
                    'vendor': ['vue', 'vue-router', 'pinia', 'axios']
                }
            }
        }
    }
});
