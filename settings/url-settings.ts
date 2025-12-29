const isDev = import.meta.env.DEV;

export const urlSettings = {
  apiBaseUrl: isDev ? 'http://localhost:9300/api' : '/api',
  wsUrl: isDev ? 'ws://localhost:9300/ws' : `wss://${window.location.host}/ws`,
  frontendUrl: isDev ? 'http://localhost:9300' : window.location.origin,
};
