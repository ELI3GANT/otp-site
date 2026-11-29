const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'otp-release-scope-'));

function git(args) {
  return execFileSync('git', args, { cwd: temp, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function writeManifest(includedFiles, baseProductionCommit) {
  fs.writeFileSync(path.join(temp, 'release-manifest.json'), `${JSON.stringify({
    releaseName: 'isolated-validator-fixture',
    baseProductionCommit,
    includedFiles,
    excludedDirtyFiles: [],
    testsRun: [],
    browserQa: { status: 'pending', summary: '' },
    authenticatedSweep: { status: 'pending', summary: '' },
    deploymentTarget: { project: 'otp-site', aliases: [] }
  }, null, 2)}\n`);
}

function runGuard() {
  return spawnSync(process.execPath, [path.join(root, 'scripts/verify_release_scope.js'), '--manifest=release-manifest.json'], {
    cwd: temp,
    encoding: 'utf8',
    env: { ...process.env, OTP_PRIMARY_CHECKOUT: path.join(temp, 'primary-checkout') }
  });
}

try {
  git(['init', '--quiet', '--initial-branch=main']);
  git(['config', 'user.email', 'diamond-scope-test@example.invalid']);
  git(['config', 'user.name', 'Diamond Scope Test']);
  fs.writeFileSync(path.join(temp, 'baseline.txt'), 'baseline\n');
  git(['add', 'baseline.txt']);
  git(['commit', '-m', 'baseline']);
  const base = git(['rev-parse', 'HEAD']);

  fs.writeFileSync(path.join(temp, 'candidate.txt'), 'candidate change\n');
  writeManifest(['release-manifest.json'], base);
  git(['add', 'candidate.txt', 'release-manifest.json']);
  git(['commit', '-m', 'candidate with stale manifest']);
  let result = runGuard();
  assert.notEqual(result.status, 0, 'release guard rejects a manifest that omits a committed candidate file');
  assert.match(result.stderr, /missing: candidate\.txt/);

  writeManifest(['candidate.txt', 'release-manifest.json'], base);
  git(['add', 'release-manifest.json']);
  git(['commit', '-m', 'correct candidate manifest']);
  result = runGuard();
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /"ok": true/);

  writeManifest(['candidate.txt', 'release-manifest.json', 'baseline.txt'], base);
  git(['add', 'release-manifest.json']);
  git(['commit', '-m', 'candidate with stale extra manifest path']);
  result = runGuard();
  assert.notEqual(result.status, 0, 'release guard rejects stale extra paths');
  assert.match(result.stderr, /stale: baseline\.txt/);

  console.log('RELEASE SCOPE VALIDATION COMPLETE');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
