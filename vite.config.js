import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const todosPath = env.VITE_TODOS_PATH || "/todos";

  return {
    plugins: [react()],
    server: {
      proxy: {
        [todosPath]: {
          target: "http://localhost:5000",
          changeOrigin: true,
        },
      },
    },
  };
});
