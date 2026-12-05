// Developer-only: render the deliberately flawed local synthetic fixture in a trusted disposable environment.
import { createFixture } from '../tests/synthetic-app.mjs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, writeFile, readFile, rm, mkdir, realpath, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const requestedOutput=process.argv[2]&&resolve(process.argv[2]);
const requestedChrome=process.env.CHROME_BIN;
const expectedHash=process.env.CHROME_SHA256;
if(process.argv.length!==3||!requestedOutput||!requestedChrome||!isAbsolute(requestedChrome)||
   !/^[a-f0-9]{64}$/.test(expectedHash??''))throw Error('Set reviewed absolute CHROME_BIN, CHROME_SHA256 and a new output directory');
const chrome=await realpath(requestedChrome);
if(!(await stat(chrome)).isFile()||createHash('sha256').update(await readFile(chrome)).digest('hex')!==expectedHash)
  throw Error('Reviewed browser binary mismatch');
const root=await realpath(fileURLToPath(new URL('../',import.meta.url)));
const output=join(await realpath(dirname(requestedOutput)),basename(requestedOutput));
const rel=relative(root,output);
if(rel===''||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep)))throw Error('Capture output must be outside the source checkout');
await mkdir(output,{recursive:false,mode:0o700});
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
      // The caller must independently verify browser provenance and actual host isolation.
      // Do not inherit provider tokens, proxy configuration, browser profiles or NODE_OPTIONS.
      const env={HOME:profile,TMPDIR:profile,TEMP:profile,TMP:profile};
      if(process.platform==='win32'){
        env.USERPROFILE=profile;env.LOCALAPPDATA=profile;env.APPDATA=profile;
        if(process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
      }
      child=spawn(chrome,args,{stdio:['ignore','pipe','ignore'],shell:false,env,cwd:profile,windowsHide:true});
      const stdout=[];let total=0,overflow=false;
      child.stdout.on('data',chunk=>{
        total+=chunk.length;
        if(total>1024*1024){overflow=true;child.kill('SIGKILL');return;}
        stdout.push(chunk);
      });
      timer = setTimeout(() => {
        child.kill('SIGTERM');
        forceTimer = setTimeout(() => child.kill('SIGKILL'), 3000);
      }, 45000);
      const [code] = await once(child, 'close');
      const html = Buffer.concat(stdout).toString('utf8');
      if (overflow || code !== 0 || !html.includes(item.marker)) throw Error('Browser exit or DOM mismatch');
      const png = await readFile(shot);
      const [width, height] = item.viewport.split(',').map(Number);
      if (png.length < 33 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
          || png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) {
        throw Error('PNG signature or dimensions mismatch');
      }
      // Keep only the synthetic PNG and typed verification counts; never persist raw DOM/stderr.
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
