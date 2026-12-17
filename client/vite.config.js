import { defineConfig } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

function demoAI() {
  let keys;
  return {
    name: 'recall-demo-ai',
    apply: (_, env) => env.command === 'serve' && env.mode === 'demo',
    config() {
      const file = path.resolve(__dirname, '../server/.env');
      keys = existsSync(file) ? parseEnv(readFileSync(file, 'utf8')) : {};
      return { define: {
        'import.meta.env.DEMO_GEMINI': Boolean(keys.GEMINI_API_KEY),
        'import.meta.env.DEMO_GROQ': Boolean(keys.GROQ_API_KEY),
      } };
    },
    configureServer(server) {
      if (!keys.GEMINI_API_KEY && !keys.GROQ_API_KEY) return;
      const createApi = createRequire(import.meta.url)(path.resolve(__dirname, '../server/demo.cjs'));
      server.middlewares.use('/api/ai', createApi(keys));
    },
  };
}


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    demoAI(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
