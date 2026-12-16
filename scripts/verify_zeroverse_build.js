#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const build = path.join(root, '.vercel', 'output');
const func = path.join(build, 'functions', 'server.js.func');
const staticRoot = path.join(build, 'static');
const output = JSON.parse(fs.readFileSync(path.join(build, 'config.json')));
const { filePathMap = {}, runtime } = JSON.parse(fs.readFileSync(path.join(func, '.vc-config.json')));
const entry = (dir, file) => path.join(dir, file);
const jsRoute = (rule, url) => rule.src && new RegExp('^(?:' + rule.src + ')$').test(url);
const routesBeforeFilesystem = output.routes.slice(0, output.routes.findIndex((r) => r.handle === 'filesystem'));
const sha = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

assert(output.routes.some((r) => r.handle === 'filesystem'), 'missing filesystem phase');
const large = ['film-hd.mp4', 'tide-scrub.mp4'].map((name) => 'zeroverse/universe/world/builder/noctiluca/' + name);
for (const file of large) {
  assert.equal(sha(entry(staticRoot, file)), sha(entry(root, file)), file + ' static payload differs from source');
  assert(!Object.hasOwn(filePathMap, file) && !fs.existsSync(entry(func, file)), file + ' leaked into the server function');
  assert(!routesBeforeFilesystem.some((r) => r.dest === '/server.js' && jsRoute(r,'/' + file)), file + ' still reaches the function');
}
for (const file of ['index.html','launch.html','bookings.html','portal.html','zeroverse/homepage.html',
  'zeroverse/universe/ascension/vendor/three.module.min.js','zeroverse/universe/film-archive.html',
  'zeroverse/universe/supernova/universe.mjs','zeroverse/universe/world/builder/noctiluca/film.mp4']) {
  const bundled = entry(func, file);
  const source = fs.existsSync(bundled) ? bundled : path.resolve(root, filePathMap[file] || '__missing_file__');
  assert.equal(sha(source), sha(entry(root, file)), file + ' absent or stale');
}
for (const url of ['/', '/classic', '/zeroverse/homepage.html', '/zeroverse/universe/film-archive.html']) {
  const chosen = routesBeforeFilesystem.find((r) => !r.continue && jsRoute(r, url));
  assert.equal(chosen?.dest,'/server.js', url + ' must reach the gated server');
}
function fileBytes(dir) {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() || f.isSymbolicLink())
    .reduce((size, f) => size + fs.statSync(path.join(f.parentPath,f.name)).size, 0);
}
let mappedAssetBytes = 0;
for (const [destination, source] of Object.entries(filePathMap)) {
  if (!fs.existsSync(entry(func,destination))) mappedAssetBytes += fs.statSync(path.resolve(root,source)).size;
}
const measuredFunctionBytes = mappedAssetBytes + fileBytes(func);
assert(measuredFunctionBytes < 250_000_000, 'uncompressed function plus mapped sources exceed 250 MB');
console.log(JSON.stringify({ ok:true, runtime, measuredFunctionBytes, staticBytes:fileBytes(staticRoot), checkedMedia:large.length }));
