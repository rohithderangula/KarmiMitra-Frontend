import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    server: {
      proxy: env.VITE_DEV_API_TARGET
        ? { '/api': { target: env.VITE_DEV_API_TARGET, changeOrigin: false } }
        : undefined,
    },
  };
});
