import { deploymentEnv, routes, type VercelConfig } from '@vercel/config/v1';

export const config: VercelConfig = {
  framework: null,
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
};

// Serve the static frontend until a Render backend is configured.
const backend = process.env.RENDER_API_ORIGIN?.trim().replace(/\/$/, '');
if (backend && process.env.LEAN_FRONTEND_ONLY !== '1') {
  if (!/^https:\/\/[a-z0-9-]+\.onrender\.com$/.test(backend)) {
    throw new Error('RENDER_API_ORIGIN must be the Render backend HTTPS URL.');
  }

  const options = {
    requestHeaders: {
      'x-lean-proxy-token': deploymentEnv('LEAN_PROXY_TOKEN'),
    },
  };

  config.routes = [
    routes.rewrite('/api/:path*', backend + '/api/:path*', options),
    routes.rewrite('/reports/:path*', backend + '/reports/:path*', options),
    routes.rewrite('/sources/:path*', backend + '/sources/:path*', options),
    { handle: 'filesystem' },
  ];
}
