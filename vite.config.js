import { defineConfig } from 'vite';
import agentRoute from './server/agent-route.js';

export default defineConfig({
  plugins: [{
    name: 'local-agent-api',
    configureServer(server) {
      server.middlewares.use('/api/agent', agentRoute);
    },
  }],
});
