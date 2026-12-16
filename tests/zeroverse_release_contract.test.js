'use strict';

const assert = require('node:assert/strict');
const { readFileSync, readdirSync, statSync } = require('node:fs');
const { resolve, relative } = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

const root = resolve(__dirname, '..');
const load = (path) => readFileSync(resolve(root, path), 'utf8');
const config = JSON.parse(load('vercel.json'));
const node = config.builds.find(({ src }) => src === 'server.js');
const large = [
  'zeroverse/universe/world/builder/noctiluca/film-hd.mp4',
  'zeroverse/universe/world/builder/noctiluca/tide-scrub.mp4'
];
const home = load('zeroverse/homepage.html');
const filesystemIndex = config.routes.findIndex(({ handle }) => handle === 'filesystem');
const match = (rule, path) => rule.src && new RegExp('^(?:' + rule.src + ')$').test(path);
const beforeFilesystem = config.routes.slice(0, filesystemIndex);
const routed = (path) => {
  const rule = beforeFilesystem.find((r) => !r.continue && match(r, path));
  if (rule) return rule.dest;
  if (config.builds.some((b) => b.use === '@vercel/static' && '/' + b.src === path)) return 'STATIC';
  return config.routes.at(-1).dest;
};

test('only the two large, approved NOCTILUCA files bypass the function', () => {
  assert(nodesIncludeZeroverseFrontend());
  const staticAssets = config.builds.filter(({use}) => use === '@vercel/static').map(({src}) => src);
  assert.deepEqual(staticAssets.filter((src) => src.startsWith('zeroverse/')).sort(), large);
  assert.deepEqual(readdirSync(resolve(root, 'zeroverse'), {recursive:true, withFileTypes:true})
    .filter((d) => d.isFile()).map((d) => resolve(d.parentPath, d.name))
    .filter((path) => statSync(path).size > 4_500_000).map((path) => relative(root,path).replace(/\\/g,'/')).sort(), large);
  for (const asset of large) {
    assert.equal(routed('/' + asset), 'STATIC');
    assert(config.routes.some((r) => r.continue && match(r,'/' + asset) && r.headers['X-Robots-Tag'] === 'noindex, nofollow'));
  }
  for (const path of ['/', '/classic', '/zeroverse', '/zeroverse/', '/zeroverse/homepage.html', '/zeroverse/universe/film-archive.html', '/zeroverse/universe/world/builder/noctiluca/film.mp4', '/api/launch/checkout-availability']) {
    assert.equal(routed(path), '/server.js', path);
  }
  assert.equal(routed('/launch'), '/launch.html');
  assert.equal(routed('/start-project'), '/bookings.html');
});
function nodesIncludeZeroverseFrontend() {
  return node.config.includeFiles.includes('zeroverse/**/*.{css,html,js,json,mjs,png,svg,txt,webp}')
    && !node.config.includeFiles.includes('zeroverse/**')
    && !node.config.includeFiles.some((rule) => rule.includes('noctiluca/*.mp4'));
}

test('homepage keeps OTP sales routes and return navigation', () => {
  assert.match(home, /<base href="\/zeroverse\/universe\/">/);
  assert.match(home, /href="\/launch\?source=zeroverse-home&amp;service=starter-website#starter-order"/);
  assert.match(home, /href="\/start-project\?source=zeroverse-home"/);
  assert.match(home, /film-archive\.html\?entry=studio-return&amp;from=home/);
  assert.equal((home.match(/from=studio&amp;return=home/g) || []).length, 3);
  assert.match(home, /#reality-switch button\[aria-pressed=true\]\{color:#fff1e9\}/);
  assert.match(home, /@media\(max-width:760px\)\{body\[data-build="world-builder"\]\.cosmos-on \.origin \.signal-hud\{display:none\}\}/);
  assert.match(load('zeroverse/universe/supernova/screening.js'), /\/\?from=archive&entry=studio-return#studio/);
  assert.match(load('zeroverse/universe/world/supernova/journey.js'), /\/\?from=world&entry=studio-return#studio/);
});

test('the production release guard is not bypassed', () => {
  assert.equal(config.git.deploymentEnabled['*'], false);
  assert.equal(config.git.deploymentEnabled.main, false);
  assert.equal(config.git.deploymentEnabled['feature/nexus'], true);
  for (const [mode,status] of [['production',0],['preview',1]]) {
    const result = spawnSync(process.execPath, ['scripts/vercel_ignore_build_step.js'], {cwd:root, env:{VERCEL_ENV:mode, VERCEL_GIT_COMMIT_REF:'zeroverse-test'}});
    assert.equal(result.status,status);
  }
});

test('loopback Express serves the homepage switch, assets, and exact rollback', async () => {
  // No real network calls: mount just the public read routes tested below, with no payment or auth requests.
  const http = require('node:http');
  const application = require('../server');
  const srv = http.createServer((req, res) => (req.method === 'GET' || req.method === 'HEAD')
    ? application(req, res)
    : res.writeHead(405).end());
  const flags = ['OTP_ZEROVERSE_ENABLED', 'OTP_ZEROVERSE_HOME'];
  const prev = Object.fromEntries(flags.map((f) => [f,process.env[f]]));
  const baseline = load('index.html');
  await new Promise((done, reject) => srv.once('error', reject).listen(0,'127.0.0.1',done));
  const get = (p, opts = {}) => fetch('http://127.0.0.1:' + srv.address().port + p,{redirect:'manual', ...opts});
  try {
    process.env.OTP_ZEROVERSE_ENABLED = '0';
    process.env.OTP_ZEROVERSE_HOME = '1';
    assert.equal(await (await get('/')).text(),baseline);
    assert.equal((await get('/zeroverse/homepage.html')).status,404);
    process.env.OTP_ZEROVERSE_ENABLED = '1';
    assert.equal(await (await get('/')).text(),home);
    assert.equal(await (await get('/classic')).text(),baseline);
    for (const path of ['/launch','/start-project','/bookings','/portal',
       '/zeroverse/universe/universe.css','/zeroverse/universe/supernova/universe.mjs',
       '/zeroverse/universe/film-archive.html',
       '/zeroverse/universe/world/builder/apex/index.html',
       '/zeroverse/universe/world/builder/forma/index.html',
       '/zeroverse/universe/world/supernova/outsole/index.html']) {
      const res = await get(path);
      assert.equal(res.status,200,path);
      assert((await res.arrayBuffer()).byteLength > 200,path);
    }
    for (const file of large) {
      const res = await get('/'+file,{headers:{Range:'bytes=0-1023'}});
      assert.equal(res.status,206);
      assert.equal(res.headers.get('content-range'), 'bytes 0-1023/'+statSync(resolve(root,file)).size);
      assert.equal((await res.arrayBuffer()).byteLength,1024);
    }
    process.env.OTP_ZEROVERSE_HOME = '0';
    assert.equal(await (await get('/')).text(),baseline);
  } finally {
    for (const f of flags) if (prev[f] === undefined) delete process.env[f]; else process.env[f] = prev[f];
    srv.close();
    srv.closeAllConnections();
  }
});

test('new archive returns to the canonical homepage after film selection', () => {
  const { JSDOM } = require('jsdom');
  const scope = new JSDOM(load('zeroverse/universe/film-archive.html'), {
    url: 'https://otp-sandbox.example.test/zeroverse/universe/film-archive.html?entry=studio-return&from=home',
    runScripts: 'outside-only'
  });
  try {
    const { window } = scope;
    window.matchMedia = () => ({ matches: false });
    window.HTMLMediaElement.prototype.play = () => Promise.resolve();
    window.HTMLMediaElement.prototype.pause = () => {};
    window.HTMLMediaElement.prototype.load = () => {};
    window.eval(load('zeroverse/universe/supernova/screening.js'));
    const spectral = window.document.querySelector('[data-film="spectral"]');
    spectral.dispatchEvent(new window.MouseEvent('click',{bubbles:true,cancelable:true}));
    assert.equal(window.document.querySelector('#film-title').textContent,'SPECTRAL');
    assert.equal(new URL(window.location.href).searchParams.get('from'),'home');
    for (const back of window.document.querySelectorAll('[data-studio-back]')) {
      assert.equal(new URL(back.href).pathname,'/');
      assert.equal(new URL(back.href).hash,'#studio');
    }
  } finally {
    scope.window.close();
  }
});

test('ZEROVERSE links directly to every existing homepage destination', () => {
  const { JSDOM } = require('jsdom');
  const rendered = new JSDOM(home).window.document;
  const legacy = new JSDOM(load('index.html')).window.document;
  const pathname = (a) => new URL(a.getAttribute('href'), 'https://www.onlytrueperspective.tech').pathname;
  const paths = [...new Set([...legacy.querySelectorAll('a[href^="/"]')].map(pathname))].filter(p => p !== '/');
  const accessible = new Set([...rendered.querySelectorAll('#otp-directory a[href^="/"]')].map(pathname));
  assert.deepEqual(paths.filter(path => !accessible.has(path)), []);
  assert(rendered.querySelector('header nav a[href^="/launch?"]'));
  assert(rendered.querySelector('#origin a[href^="/launch?"]'));
  assert(rendered.querySelector('#origin a[href="/#otp-directory"]'));
});

test('the GOD PARTICLE reveal retains a truthful study label and motion fallback', async () => {
  const module = load('zeroverse/universe/supernova/chamber.mjs');
  const css = load('zeroverse/universe/supernova/workbench.css');
  const { workbenchPages } = await import('../zeroverse/universe/supernova/workbench.mjs');
  assert.match(module, /'ILLUSTRATIVE PREVIEW'/);
  assert.match(module, /'genesis-first-frame',animate&&!reduced\.matches/);
  assert.match(module, /otp:beacon-request-selection/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.equal(workbenchPages({capabilityMatches:[{title:'GRAINWORK'}]}, {reference:{title:'An illustrative alternate'}})[1][0], 'Finishes');
});

test('GOD PARTICLE uses a pinned top bar and an isolated scroll surface', () => {
  const { JSDOM } = require('jsdom');
  const document = new JSDOM(home).window.document;
  assert(document.querySelector('#particle-dialog > .chamber-bar #creation-title'));
  assert(document.querySelector('#particle-dialog > #chamber-scroll #idea-form'));
  assert(document.querySelector('#particle-dialog > #chamber-scroll #result-actions'));
  const css = load('zeroverse/universe/supernova/workbench.css');
  assert.match(css, /\.chamber-scroll\{overflow-y:auto;overflow-x:hidden/);
  assert.match(css, /overscroll-behavior-y:contain/);
  const universe = load('zeroverse/universe/supernova/universe.mjs');
  assert.match(universe, /if\(!proof&&!body\.classList\.contains\('realm-forming'\)\)return;/);
});

test('the chamber particle changes appearance without sending the brief', () => {
  const { JSDOM } = require('jsdom');
  const doc = new JSDOM(home).window.document;
  assert(doc.querySelector('.particle-idol .particle-nucleus'));
  assert(doc.querySelector('.particle-idol .particle-orbit-shell'));
  const chamber = load('zeroverse/universe/supernova/chamber.mjs');
  assert.match(chamber, /dlg\.dataset\.particleIntent=b\.direction/);
  assert.match(chamber, /delete dlg\.dataset\.particleIntent/);
  const css = load('zeroverse/universe/supernova/workbench.css');
  assert.match(css, /prefers-reduced-motion:reduce[\s\S]*?\.particle-idol g[\s\S]*?animation:none/);
});
