import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function startProcess(label, colorCode, cwd, args) {
  const child = spawn(npmCmd, args, {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: isWin,
  });

  const prefix = `\x1b[${colorCode}m[${label}]\x1b[0m `;
  const logLines = (stream, out) => {
    stream.on('data', (chunk) => {
      const text = chunk.toString();
      text.split(/\r?\n/).forEach((line) => {
        if (line.length > 0) out.write(`${prefix}${line}\n`);
      });
    });
  };

  logLines(child.stdout, process.stdout);
  logLines(child.stderr, process.stderr);

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`${prefix}Exited with code ${code}`);
    }
  });

  return child;
}

console.log('\n======================================================');
console.log('  VNPT Enterprise ERP — Starting BE + FE Dev Servers');
console.log('  - Backend API:  http://localhost:8000');
console.log('  - Frontend App: http://localhost:5173');
console.log('  - MongoDB URI:  mongodb://127.0.0.1:27017/vnpt_erp');
console.log('======================================================\n');

const be = startProcess('BE', '36', path.join(rootDir, 'HT QL Kho', 'BE'), ['run', 'dev']);
const fe = startProcess('FE', '34', path.join(rootDir, 'HT QL Kho', 'FE'), ['run', 'dev']);

function shutdown() {
  be.kill('SIGINT');
  fe.kill('SIGINT');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
