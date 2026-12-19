import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { openSync, closeSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skillName = 'math-research-activator';
const marker = '.math-skill-install.json';
const samples = ['references/principles.md', 'references/books/sample.md', 'references/worked-examples/example.md',
  'knowledge-base/cryptography/index.md', 'extra/nested/notes.txt'];
const entry = '---\nname: math-research-activator\ndescription: Fixture\n---\n';

async function fixture(t, packageLocation = 'package') {
  const dir = await fs.mkdtemp(path.join(root, '.installer-test-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const home = path.join(dir, 'home');
  const pkg = path.join(dir, packageLocation);
  const runtime = path.join(pkg, 'skills', skillName);
  const cli = path.join(pkg, 'bin', 'math-skill.cjs');
  const hook = path.join(dir, 'isolate.cjs');
  await fs.mkdir(path.dirname(cli), { recursive: true });
  await fs.mkdir(home, { recursive: true });
  await fs.copyFile(path.join(root, 'bin', 'math-skill.cjs'), cli);
  await fs.writeFile(path.join(pkg, 'package.json'), JSON.stringify({ name: 'math-skill', version: '4.0.0' }));
  await fs.mkdir(runtime, { recursive: true });
  await fs.writeFile(path.join(runtime, 'SKILL.md'), entry);
  await fs.writeFile(path.join(runtime, 'SKILL.en.md'), entry + 'English fixture\n');
  await fs.writeFile(path.join(pkg, 'LICENSE'), 'Fixture license\n');
  for (const name of samples) {
    await fs.mkdir(path.dirname(path.join(runtime, name)), { recursive: true });
    await fs.writeFile(path.join(runtime, name), `${name} fixture\n`);
  }
  // Stub only the child's home lookup; never read or change the real home.
  await fs.writeFile(hook, `
require('node:os').homedir = () => process.env.MATH_SKILL_TEST_HOME;
const fs = require('node:fs');
const path = require('node:path');
const rename = fs.promises.rename;
const copy = fs.promises.cp;
const staged = (source) => path.dirname(source) === path.join(process.env.MATH_SKILL_TEST_HOME, '.math-skill', 'tmp');
fs.promises.cp = async (source, target, options) => {
  if (process.env.MATH_SKILL_TEST_BACKUP_FAILURE === source) throw new Error('simulated v3 backup failure');
  if (process.env.MATH_SKILL_TEST_COPY_FAILURE === target) {
    await fs.promises.mkdir(target, { recursive: true });
    await fs.promises.writeFile(path.join(target, 'partial-copy.txt'), 'partial');
    throw new Error('simulated interrupted cross-device copy');
  }
  return copy(source, target, options);
};
fs.promises.rename = async (source, target) => {
  if (source === process.env.MATH_SKILL_TEST_RENAME_FAILURE) {
    const error = new Error('simulated backup permission failure');
    error.code = 'EACCES';
    throw error;
  }
  if (process.env.MATH_SKILL_TEST_EXDEV_TARGET === target && staged(source)) {
    const error = new Error('simulated cross-device staging');
    error.code = 'EXDEV';
    throw error;
  }
  const result = await rename(source, target);
  if (process.env.MATH_SKILL_TEST_CORRUPT_TARGET === target && staged(source)) {
    await fs.promises.unlink(path.join(target, 'SKILL.en.md'));
  }
  return result;
};
`);
  const target = (platform = 'agents') => path.join(home, `.${platform}`, 'skills', skillName);
  const run = (args, env = {}) => {
    const stdoutPath = path.join(dir, 'stdout.txt');
    const stderrPath = path.join(dir, 'stderr.txt');
    const stdout = openSync(stdoutPath, 'w');
    const stderr = openSync(stderrPath, 'w');
    let result;
    try {
      result = spawnSync(process.execPath, ['--require', hook, cli, ...args], {
        cwd: dir,
        stdio: ['ignore', stdout, stderr],
        env: { ...process.env, DSH_HOME: path.join(home, '.dsh'), MATH_SKILL_TEST_HOME: home, ...env },
      });
    } finally {
      closeSync(stdout);
      closeSync(stderr);
    }
    assert.ifError(result.error);
    return { ...result, stdout: readFileSync(stdoutPath, 'utf8'), stderr: readFileSync(stderrPath, 'utf8') };
  };
  return { dir, home, pkg, runtime, target, run };
}

function succeeds(result) {
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

function protectedEntry(result, reason) {
  assert.equal(result.status, 2, result.stderr || result.stdout);
  assert.match(result.stdout, reason);
}

async function legacy(f, platform = 'codex') {
  const dir = f.target(platform);
  await fs.mkdir(path.join(dir, 'lenses'), { recursive: true });
  await fs.writeFile(path.join(dir, 'SKILL.md'), entry + 'local changes');
  await fs.writeFile(path.join(dir, 'SKILL.en.md'), entry);
  await fs.writeFile(path.join(dir, 'LICENSE'), 'old license');
  await fs.writeFile(path.join(dir, 'lenses', 'custom.md'), 'user data');
  await fs.writeFile(path.join(dir, marker), JSON.stringify({ package: 'math-skill', version: '3.3.7', skillName }));
  return dir;
}

test('all platforms get one bilingual runtime, extra files and the package license from another cwd', async (t) => {
  const f = await fixture(t);
  await fs.writeFile(path.join(f.pkg, 'SKILL.md'), 'wrong source');
  succeeds(f.run(['install', '--all']));
  const targets = ['agents', 'claude', 'dsh'].map(f.target);
  for (const target of targets) {
    assert.equal(await fs.readFile(path.join(target, 'SKILL.md'), 'utf8'), entry);
    assert.equal(await fs.readFile(path.join(target, 'SKILL.en.md'), 'utf8'), entry + 'English fixture\n');
    assert.equal(await fs.readFile(path.join(target, 'LICENSE'), 'utf8'), 'Fixture license\n');
    for (const sample of samples) {
      assert.equal(await fs.readFile(path.join(target, sample), 'utf8'), `${sample} fixture\n`);
    }
  }
  await fs.unlink(path.join(f.runtime, samples.at(-1)));
  succeeds(f.run(['update', '--all']));
  for (const target of targets) await assert.rejects(fs.access(path.join(target, samples.at(-1))), { code: 'ENOENT' });
  succeeds(f.run(['doctor', '--all']));
  succeeds(f.run(['uninstall', '--all']));
  for (const target of targets) await assert.rejects(fs.access(target), { code: 'ENOENT' });
});

test('update --all does not create installs or state, and only refreshes existing platforms', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['update', '--all']));
  assert.deepEqual(await fs.readdir(f.home), []);
  succeeds(f.run(['install', '--claude']));
  await fs.writeFile(path.join(f.runtime, 'SKILL.md'), entry + 'upgraded');
  succeeds(f.run(['update', '--all']));
  assert.equal(await fs.readFile(path.join(f.target('claude'), 'SKILL.md'), 'utf8'), entry + 'upgraded');
  assert.deepEqual((await fs.readdir(f.home)).sort(), ['.claude', '.math-skill']);
});

test('dry runs preview changes without writing targets, state or migration backups', async (t) => {
  const f = await fixture(t);
  const result = f.run(['install', '--all', '--dry-run']);
  succeeds(result);
  assert.match(result.stdout, /dry-run/);
  assert.ok(result.stdout.includes(f.target()));
  assert.deepEqual(await fs.readdir(f.home), []);
  const target = await legacy(f);
  for (const action of ['update', 'uninstall', 'install']) {
    const preview = f.run([action, '--codex', '--dry-run']);
    succeeds(preview);
    assert.match(preview.stdout, /Back up v3/);
    assert.ok(preview.stdout.includes(target));
    assert.deepEqual(await fs.readdir(f.home), ['.codex']);
    assert.equal(await fs.readFile(path.join(target, 'SKILL.md'), 'utf8'), entry + 'local changes');
  }
});

test('v3 updates in place under the old Codex path and backs up all original files once', async (t) => {
  const f = await fixture(t);
  const target = await legacy(f);
  const diagnosis = f.run(['doctor']);
  succeeds(diagnosis);
  assert.match(diagnosis.stdout, /3\.3\.7.*no recorded digest/);
  const result = f.run(['update', '--all']);
  succeeds(result);
  assert.match(result.stdout, /Backup:/);
  assert.equal(await fs.readFile(path.join(target, 'SKILL.md'), 'utf8'), entry);
  assert.equal(JSON.parse(await fs.readFile(path.join(target, marker), 'utf8')).version, '4.0.0');
  succeeds(f.run(['install', '--codex']));
  succeeds(f.run(['doctor']));
  await assert.rejects(fs.access(f.target()), { code: 'ENOENT' });
  const backups = path.join(f.home, '.math-skill', 'backups');
  const dirs = await fs.readdir(backups);
  assert.equal(dirs.length, 1);
  assert.equal(await fs.readFile(path.join(backups, dirs[0], 'SKILL.md'), 'utf8'), entry + 'local changes');
  assert.equal(await fs.readFile(path.join(backups, dirs[0], 'lenses', 'custom.md'), 'utf8'), 'user data');
});

test('v3 uninstall preserves a complete backup', async (t) => {
  const f = await fixture(t);
  const target = await legacy(f, 'claude');
  succeeds(f.run(['uninstall', '--all']));
  await assert.rejects(fs.access(target), { code: 'ENOENT' });
  const backups = path.join(f.home, '.math-skill', 'backups');
  const [backup] = await fs.readdir(backups);
  assert.equal(await fs.readFile(path.join(backups, backup, 'lenses', 'custom.md'), 'utf8'), 'user data');
});

test('a failed v3 backup aborts both migration and uninstall before touching the target', async (t) => {
  const f = await fixture(t);
  const target = await legacy(f);
  for (const action of ['update', 'uninstall']) {
    const result = f.run([action, '--codex'], { MATH_SKILL_TEST_BACKUP_FAILURE: target });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /simulated v3 backup failure/);
    assert.equal(await fs.readFile(path.join(target, 'lenses', 'custom.md'), 'utf8'), 'user data');
    assert.deepEqual(await fs.readdir(path.dirname(target)), [skillName]);
  }
});

test('same-name manual entries, damaged markers and duplicate Codex roots stay untouched', async (t) => {
  const f = await fixture(t);
  const target = f.target('codex');
  await fs.mkdir(target, { recursive: true });
  await fs.writeFile(path.join(target, 'SKILL.md'), entry);
  const actions = ['install', 'update', 'doctor', 'uninstall'];
  for (const action of actions) protectedEntry(f.run([action, '--codex']), /manual/i);
  assert.deepEqual(await fs.readdir(f.home), ['.codex']);
  await fs.writeFile(path.join(target, marker), '{');
  protectedEntry(f.run(['uninstall', '--codex']), /preserved/i);
  await legacy(f, 'agents');
  for (const action of actions) protectedEntry(f.run([action, '--codex']), /duplicate entries/);
  assert.equal(await fs.readFile(path.join(target, 'SKILL.md'), 'utf8'), entry);
  assert.equal(await fs.readFile(path.join(f.target(), 'SKILL.md'), 'utf8'), entry + 'local changes');
});

test('manual entries with a different directory name are never moved or duplicated', async (t) => {
  const f = await fixture(t);
  const manual = path.join(path.dirname(f.target()), 'my-math');
  await fs.mkdir(manual, { recursive: true });
  await fs.writeFile(path.join(manual, 'SKILL.md'), entry);
  protectedEntry(f.run(['install', '--codex']), /non-standard/i);
  protectedEntry(f.run(['uninstall', '--codex']), /non-standard/i);
  assert.deepEqual(await fs.readdir(path.dirname(f.target())), ['my-math']);
});

test('edited, added and missing v4 files prevent replacement and uninstall', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--codex']));
  const extra = path.join(f.target(), 'user-note.md');
  await fs.writeFile(extra, 'keep me');
  for (const action of ['doctor', 'update', 'install', 'uninstall']) protectedEntry(f.run([action, '--codex']), /Modified/);
  assert.equal(await fs.readFile(extra, 'utf8'), 'keep me');
  await fs.unlink(extra);
  const edited = path.join(f.target(), 'references', 'principles.md');
  await fs.writeFile(edited, 'new content');
  protectedEntry(f.run(['update', '--all']), /Modified/);
  assert.equal(await fs.readFile(edited, 'utf8'), 'new content');
  await fs.unlink(edited);
  protectedEntry(f.run(['uninstall', '--codex']), /Missing/);
  await fs.access(path.join(f.target(), 'SKILL.md'));
});

test('unknown options fail before creating installation or state directories', async (t) => {
  const f = await fixture(t);
  const result = f.run(['install', '--codex', '--typo']);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown option/);
  assert.deepEqual(await fs.readdir(f.home), []);
});

test('command help does not install anything', async (t) => {
  const f = await fixture(t);
  const result = f.run(['install', '--codex', '--help']);
  succeeds(result);
  assert.match(result.stdout, /Usage:/);
  assert.deepEqual(await fs.readdir(f.home), []);
});

test('doctor fails for a partial installation', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--codex']));
  await fs.rm(path.join(f.target(), 'references'), { recursive: true });
  const result = f.run(['doctor', '--codex']);
  assert.notEqual(result.status, 0);
  assert.match(result.stdout + result.stderr, /missing|Missing|incomplete/i);
});

test('doctor fails when the root entry is missing', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--codex']));
  await fs.unlink(path.join(f.target(), 'SKILL.md'));
  const result = f.run(['doctor', '--codex']);
  assert.notEqual(result.status, 0);
});

test('a failed old-version backup leaves the old installation intact', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--codex']));

  const result = f.run(['update', '--codex'], { MATH_SKILL_TEST_RENAME_FAILURE: f.target() });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /simulated backup permission failure/);
  assert.equal(await fs.readFile(path.join(f.target(), 'SKILL.md'), 'utf8'), entry);
});

test('update preserves a dangling symlink without touching its referent', async (t) => {
  const f = await fixture(t);
  const referent = path.join(f.dir, 'missing-referent');
  await fs.mkdir(path.dirname(f.target()), { recursive: true });
  try {
    await fs.symlink(referent, f.target(), 'dir');
  } catch (error) {
    if (error.code === 'EPERM') return t.skip('Creating symlinks requires OS permission');
    throw error;
  }
  protectedEntry(f.run(['update', '--codex']), /Linked/);
  assert.equal((await fs.lstat(f.target())).isSymbolicLink(), true);
  await assert.rejects(fs.access(referent), { code: 'ENOENT' });
});

test('incomplete package fails without changing old install and cleans staging data', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--codex']));
  const before = await fs.readFile(path.join(f.target(), '.math-skill-install.json'), 'utf8');
  await fs.rm(path.join(f.runtime, 'SKILL.en.md'));
  const result = f.run(['update', '--codex']);
  assert.notEqual(result.status, 0);
  assert.equal(await fs.readFile(path.join(f.target(), '.math-skill-install.json'), 'utf8'), before);
  assert.deepEqual(await fs.readdir(path.join(f.home, '.math-skill', 'tmp')), []);
});

test('custom relative DSH_HOME resolves against the caller cwd', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--dsh'], { DSH_HOME: 'custom dsh' }));
  assert.equal(await fs.readFile(path.join(f.dir, 'custom dsh', 'skills', skillName, 'SKILL.md'), 'utf8'), entry);
});

test('post-swap validation failure restores the complete previous installation', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--codex']));
  await fs.writeFile(path.join(f.runtime, 'SKILL.md'), entry + 'changes');
  const result = f.run(['update', '--codex'], { MATH_SKILL_TEST_CORRUPT_TARGET: f.target() });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Missing required file/);
  assert.equal(await fs.readFile(path.join(f.target(), 'SKILL.md'), 'utf8'), entry);
  assert.equal(await fs.readFile(path.join(f.target(), 'SKILL.en.md'), 'utf8'), entry + 'English fixture\n');
  succeeds(f.run(['doctor', '--codex']));
});

test('cross-device staging completes with a clean temporary directory', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--codex']));
  succeeds(f.run(['update', '--codex'], { MATH_SKILL_TEST_EXDEV_TARGET: f.target() }));
  succeeds(f.run(['doctor', '--codex']));
  assert.deepEqual(await fs.readdir(path.join(f.home, '.math-skill', 'tmp')), []);
  assert.deepEqual(await fs.readdir(path.dirname(f.target())), [skillName]);
});

test('linked installs are diagnosed and preserved without deleting the source', async (t) => {
  const f = await fixture(t);
  await fs.mkdir(path.dirname(f.target()), { recursive: true });
  try {
    await fs.symlink(f.runtime, f.target(), 'dir');
  } catch (error) {
    if (error.code === 'EPERM') return t.skip('Creating symlinks requires OS permission');
    throw error;
  }
  protectedEntry(f.run(['doctor', '--codex']), /Linked/);
  protectedEntry(f.run(['uninstall', '--codex']), /Linked/);
  assert.equal(await fs.readFile(path.join(f.runtime, 'SKILL.md'), 'utf8'), entry);
  assert.ok((await fs.lstat(f.target())).isSymbolicLink());
});

test('installer rejects a target containing the running package', async (t) => {
  const f = await fixture(t, path.join('skills', skillName, 'package'));
  const result = f.run(['install', '--dsh'], { DSH_HOME: f.dir });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unsafe install target/);
  assert.equal(await fs.readFile(path.join(f.runtime, 'SKILL.md'), 'utf8'), entry);
  assert.deepEqual(await fs.readdir(f.home), []);
});

test('interrupted cross-device staging restores the previous installation', async (t) => {
  const f = await fixture(t);
  succeeds(f.run(['install', '--codex']));
  await fs.writeFile(path.join(f.runtime, 'SKILL.md'), entry + 'changes');
  const result = f.run(['update', '--codex'], {
    MATH_SKILL_TEST_EXDEV_TARGET: f.target(), MATH_SKILL_TEST_COPY_FAILURE: f.target(),
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /simulated interrupted cross-device copy/);
  assert.equal(await fs.readFile(path.join(f.target(), 'SKILL.md'), 'utf8'), entry);
  await assert.rejects(fs.access(path.join(f.target(), 'partial-copy.txt')), { code: 'ENOENT' });
  succeeds(f.run(['doctor', '--codex']));
});

test('runtime symlinks cannot make an installation depend on an external source', async (t) => {
  const f = await fixture(t);
  const source = path.join(f.dir, 'external.md');
  await fs.writeFile(source, 'outside the package');
  try {
    await fs.symlink(source, path.join(f.runtime, 'references', 'external.md'));
  } catch (error) {
    if (error.code === 'EPERM') return t.skip('Creating symlinks requires OS permission');
    throw error;
  }
  const result = f.run(['install', '--codex']);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /regular files and directories only/);
  await assert.rejects(fs.access(f.target()), { code: 'ENOENT' });
  assert.equal(await fs.readFile(source, 'utf8'), 'outside the package');
});

test('source runtime rejects nested skill entries and missing references before any writes', async (t) => {
  const f = await fixture(t);
  const nested = path.join(f.runtime, 'references', 'SKILL.md');
  await fs.writeFile(nested, entry);
  const result = f.run(['install', '--all']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Nested SKILL/);
  await fs.unlink(nested);
  await fs.unlink(path.join(f.runtime, 'references', 'principles.md'));
  const missing = f.run(['install', '--all']);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /principles\.md/);
  assert.deepEqual(await fs.readdir(f.home), []);
});
