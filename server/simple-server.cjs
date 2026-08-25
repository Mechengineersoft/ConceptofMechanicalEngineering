const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, 'simple-server.log');

function log(m) {
  const line = `[${new Date().toISOString()}] ${m}\n`;
  fs.appendFileSync(logFile, line);
  process.stdout.write(line);
}

log('Starting simple HTTP test server...');

const http = require('http');
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'ok', time: new Date().toISOString() }));
});

server.listen(4000, '0.0.0.0', () => {
  log('✅ Simple HTTP server running on http://localhost:4000');
  log(`PID: ${process.pid}`);
});

process.on('SIGTERM', () => { log('SIGTERM received'); process.exit(0); });
process.on('SIGINT', () => { log('SIGINT received'); process.exit(0); });
process.on('uncaughtException', (e) => { log('UNCAUGHT: ' + e.message); });
process.on('unhandledRejection', (e) => { log('UNHANDLED: ' + String(e)); });

setInterval(() => { log('Heartbeat - server alive'); }, 30000);
