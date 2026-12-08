import http from 'node:http';
import { config } from './config.js';
import { createApp } from './app.js';
import { initSocket } from './socket/index.js';

const app = createApp();
const server = http.createServer(app);
initSocket(server);

server.listen(config.port, () => {
  console.log(`Saroy server: http://localhost:${config.port} (simulyatsiya: ${config.simulationMode ? 'yoqilgan' : "o'chiq"})`);
});
