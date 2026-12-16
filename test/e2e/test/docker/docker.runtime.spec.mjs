// COSPACE-37: Docker runtime alignment tests.
// Run from test/e2e:  node --test test/docker/docker.runtime.spec.mjs
// Uses only built-in node:test; no browser or extra dependencies needed.
// Static tests always run; container tests are skipped when Docker is unavailable.
import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const IMAGE = 'sample-app-web:cospace-37-test';

const parse = (v) => v.replace(/^v/, '').split('.').map(Number);
const gte = (a, b) => { for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] > b[i]; } return true; };

const dockerAvailable = spawnSync('docker', ['version', '--format', '{{.Server.Version}}'], { encoding: 'utf8' }).status === 0;
const skipContainer = dockerAvailable ? false : 'Docker is not available';

describe('COSPACE-37 static checks', () => {
  const pkg = JSON.parse(read('package.json'));
  const nvmrc = read('.nvmrc').trim();
  const from = read('Dockerfile').match(/^FROM\s+(\S+)/m)?.[1];

  test('Dockerfile base image is node:<.nvmrc version>', () => {
    assert.equal(from, `node:${nvmrc}`);
  });

  test('base image version satisfies engines.node (>=X.Y.Z)', () => {
    const min = pkg.engines.node.match(/^>=\s*(\d+\.\d+\.\d+)$/)?.[1];
    assert.ok(min, `unsupported engines range ${pkg.engines.node}`);
    assert.ok(gte(parse(from.split(':')[1]), parse(min)));
  });

  test('.dockerignore excludes node_modules', () => {
    const lines = read('.dockerignore').split(/\r?\n/).map((l) => l.trim());
    assert.ok(lines.includes('node_modules'));
  });
});

describe('COSPACE-37 container checks', { skip: skipContainer }, () => {
  let build;
  const run = (...cmd) => execFileSync('docker', ['run', '--rm', IMAGE, ...cmd], { encoding: 'utf8' }).trim();

  before(() => {
    build = spawnSync('docker', ['build', '--progress=plain', '-t', IMAGE, root], { encoding: 'utf8', maxBuffer: 1 << 28 });
  });

  test('AC1: container runs Node 24.x (v24.9.0)', () => {
    assert.equal(build.status, 0, build.stderr);
    const v = run('node', '--version');
    assert.match(v, /^v24\./);
    assert.equal(v, `v${read('.nvmrc').trim()}`);
  });

  test('AC2: npm ci succeeds with no engine warnings', () => {
    assert.equal(build.status, 0);
    const out = build.stdout + build.stderr;
    assert.doesNotMatch(out, /EBADENGINE/);
    assert.doesNotMatch(out, /npm WARN/i);
  });

  test('AC3: container matches local behaviour (Node >= engines, same deps)', () => {
    const min = JSON.parse(read('package.json')).engines.node.match(/(\d+\.\d+\.\d+)/)[1];
    assert.ok(gte(parse(run('node', '--version')), parse(min)));
    const ls = (out) => out.split('\n').filter((l) => /@/.test(l)).map((l) => l.replace(/^\S*\s/, '')).sort();
    const local = execFileSync('npm', ['ls', '--depth=0'], { cwd: root, encoding: 'utf8', shell: true });
    assert.deepEqual(ls(run('npm', 'ls', '--depth=0')), ls(local));
  });
});
