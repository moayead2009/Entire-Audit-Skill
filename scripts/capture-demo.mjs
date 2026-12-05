// Render only the deliberately flawed local synthetic fixture with disposable profiles.
import { createFixture } from '../tests/synthetic-app.mjs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, writeFile, readFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const output = process.argv[2] && resolve(process.argv[2]);
const chrome = process.env.CHROME_BIN;
if (!output || !chrome) throw Error('Set CHROME_BIN and a new output directory');
await mkdir(output, { recursive: false });
const cases = [
  { name: 'desktop', route: '/', viewport: '1024,640', marker: 'Synthetic Shop' },
  { name: 'mobile', route: '/', viewport: '390,740', marker: 'Intentional mobile overflow' },
  { name: 'admin', route: '/admin', viewport: '1024,640', marker: 'Synthetic admin' },
];

async function capture(base, item) {
  // Retry a transient browser failure once, using a fresh isolated profile each time.
  for (let attempt = 1; attempt <= 2; attempt++) {
    const profile = await mkdtemp(join(tmpdir(), 'entire-audit-chrome-'));
    const shot = join(output, item.name + '.png');
    let child, timer, forceTimer;
    try {
      await rm(shot, { force: true });
      const args = [
        '--headless=new', '--disable-gpu', '--disable-background-networking',
        '--disable-sync', '--disable-extensions', '--no-first-run',
        '--no-default-browser-check', '--disable-component-update',
        '--proxy-server=http://127.0.0.1:9', '--proxy-bypass-list=127.0.0.1',
        '--user-data-dir=' + profile, '--window-size=' + item.viewport,
        '--force-device-scale-factor=1', '--screenshot=' + shot, '--dump-dom',
        base + item.route,
      ];
      child = spawn(chrome, args, { stdio: ['ignore', 'pipe', 'pipe'] });
      const stdout = [], stderr = [];
      child.stdout.on('data', chunk => stdout.push(chunk));
      child.stderr.on('data', chunk => stderr.push(chunk));
      timer = setTimeout(() => {
        child.kill('SIGTERM');
        forceTimer = setTimeout(() => child.kill('SIGKILL'), 3000);
      }, 45000);
      const [code] = await once(child, 'close');
      const html = Buffer.concat(stdout).toString('utf8');
      await writeFile(join(output, item.name + '.attempt-' + attempt + '.log'), Buffer.concat(stderr));
      if (code !== 0 || !html.includes(item.marker)) throw Error('Browser exit or DOM mismatch');
      const png = await readFile(shot);
      const [width, height] = item.viewport.split(',').map(Number);
      if (png.length < 33 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
          || png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) {
        throw Error('PNG signature or dimensions mismatch');
      }
      await writeFile(join(output, item.name + '.html'), html);
      console.log('Verified ' + item.name + ': DOM marker, PNG ' + width + 'x' + height);
      return { name: item.name, width, height, attempt };
    } catch {
      console.error('Synthetic capture failed: ' + item.name + ' attempt ' + attempt);
      if (attempt === 2) throw Error('Capture failed: ' + item.name);
    } finally {
      clearTimeout(timer);
      clearTimeout(forceTimer);
      if (child && child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
      await rm(profile, { recursive: true, force: true });
    }
  }
}
const server = createFixture();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const base = 'http://127.0.0.1:' + server.address().port;
  const results = [];
  for (const item of cases) results.push(await capture(base, item));
  await writeFile(join(output, 'capture-results.json'), JSON.stringify(results, null, 2) + '\n');
} finally {
  server.closeAllConnections();
  await new Promise(resolveClose => server.close(resolveClose));
}
