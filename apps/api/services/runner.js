const http = require('node:http');

function runLocal(payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const req = http.request(
      {
        socketPath: process.env.RUNNER_SOCKET,
        path: '/run',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
        signal: AbortSignal.timeout(15000),
      },
      (res) => {
        let text = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          text += chunk;
        });
        res.on('error', reject);
        res.on('end', () => {
          try {
            if (res.statusCode !== 200) throw Error('Worker rejected request');
            resolve(JSON.parse(text));
          } catch (e) {
            reject(e);
          }
        });
      },
    );
    req.on('error', reject);
    req.end(body);
  });
}

async function runVercel(source, stdin) {
  const { Sandbox } = await import('@vercel/sandbox');
  const sandbox = await Sandbox.create({
    persistent: false,
    networkPolicy: 'deny-all',
    timeout: 30000,
    resources: { vcpus: 1 },
  });
  try {
    await sandbox.writeFiles([
      { path: 'solution.py', content: Buffer.from(source) },
      { path: 'input.txt', content: Buffer.from(stdin + '\n') },
    ]);
    const result = await sandbox.runCommand('bash', [
      '-c',
      'ulimit -f 32 -t 2 -v 163840; timeout -k 1 5 python3 -I -S -B solution.py <input.txt >output.txt 2>/dev/null; rc=$?; head -c 32768 output.txt; exit "$rc"',
    ]);
    if ([126, 127].includes(result.exitCode)) throw Error('Sandbox runtime unavailable');
    return {
      status: { id: result.exitCode === 0 ? 3 : result.exitCode === 124 ? 5 : 11 },
      stdout: await result.stdout(),
    };
  } finally {
    await sandbox.stop().catch(() => {});
  }
}
async function execute(source_code, stdin) {
  if (process.env.VERCEL && !process.env.RUNNER_URL) return runVercel(source_code, stdin);
  if (!process.env.RUNNER_URL) return runLocal({ source_code, stdin });
  const response = await fetch(process.env.RUNNER_URL + '/submissions?wait=true', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(process.env.RUNNER_TOKEN ? { 'X-Auth-Token': process.env.RUNNER_TOKEN } : {}),
    },
    body: JSON.stringify({
      language_id: 71,
      source_code,
      stdin,
      enable_network: false,
      cpu_time_limit: 2,
      wall_time_limit: 5,
      memory_limit: 128000,
      max_file_size: 32,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error('Remote runner unavailable');
  return response.json();
}
module.exports = { execute };
