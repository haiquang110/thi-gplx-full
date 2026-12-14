import { spawn } from 'node:child_process';

const services = [
  spawn(process.execPath, ['server/index.mjs'], { stdio: 'inherit', env: { ...process.env, PORT: '3001' } }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'inherit' })
];
function stop() {
  for (const service of services) service.kill();
}
for (const service of services) {
  service.on('exit', code => {
    stop();
    process.exitCode = code || 0;
  });
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
