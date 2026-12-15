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

async function execute(source_code, stdin) {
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
