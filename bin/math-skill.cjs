#!/usr/bin/env node
'use strict';

const fsp = require('node:fs/promises');
const { createHash } = require('node:crypto');
const os = require('node:os');
const path = require('node:path');

const PACKAGE_ROOT = path.resolve(__dirname, '..');
const PACKAGE_JSON = require(path.join(PACKAGE_ROOT, 'package.json'));

const SKILL_NAME = 'math-research-activator';
const INSTALL_MARKER = '.math-skill-install.json';

const RUNTIME = path.join(PACKAGE_ROOT, 'skills', SKILL_NAME);
const HOME = os.homedir();
const STATE = path.join(HOME, '.math-skill');
const BACKUPS = path.join(STATE, 'backups');

// Use the first root for a new install. An existing managed install stays put.
const PLATFORMS = {
  codex: [path.join(HOME, '.agents'), path.join(HOME, '.codex')],
  claude: [path.join(HOME, '.claude')],
  dsh: [path.resolve(process.env.DSH_HOME || path.join(HOME, '.dsh'))],
};

function printUsage() {
  console.log(`
Math Skill ${PACKAGE_JSON.version}

Usage:
  math-skill <install|update|doctor|uninstall> [--codex|--claude|--dsh|--all] [--dry-run]

  install    Install or refresh a managed copy
  update     Refresh existing managed copies only
  doctor     Check ownership, duplicate entries and file integrity
  uninstall  Remove an unchanged managed copy
  --dry-run  Preview actions without writing files

Manual, modified, linked and duplicate copies are left in place.
Legacy v3 copies are backed up under ~/.math-skill/backups before changes.

  npx -y math-skill@latest install --all
  npx -y math-skill@latest update --all --dry-run
`);
}

async function exists(filePath) {
  try {
    await fsp.lstat(filePath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
    throw error;
  }
}

async function isDir(p) {
  try {
    return (await fsp.stat(p)).isDirectory();
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
    throw error;
  }
}

async function readSkillName(skillFile) {
  try {
    const content = await fsp.readFile(skillFile, 'utf8');
    const frontmatter = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
    if (!frontmatter) return null;
    const nameMatch = frontmatter[1].match(/^name:\s*['"]?([^'"\r\n]+)['"]?\s*$/m);
    return nameMatch ? nameMatch[1].trim() : null;
  } catch {
    return null;
  }
}

async function selectPlatforms(args) {
  const names = Object.keys(PLATFORMS);
  if (args.includes('--all')) return names;
  const selected = names.filter((name) => args.includes(`--${name}`));
  if (selected.length > 0) return selected;
  const detected = [];
  for (const [name, roots] of Object.entries(PLATFORMS)) {
    for (const root of roots) {
      if (await isDir(root)) {
        detected.push(name);
        break;
      }
    }
  }
  if (detected.length > 0) return detected;
  throw new Error(
    'No Codex, Claude Code, or DeepSeek Harness detected. Use --codex, --claude, --dsh, or --all.'
  );
}

async function findSkillFiles(rootDir, maxDepth = 5) {
  const results = [];
  async function walk(currentDir, depth) {
    if (depth > maxDepth || !(await exists(currentDir))) return;
    const entries = await fsp.readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === '.git' || entry.name === 'node_modules') continue;
        await walk(fullPath, depth + 1);
      } else if (entry.isFile() && entry.name === 'SKILL.md') {
        results.push(fullPath);
      } else if (entry.isSymbolicLink() && await isDir(fullPath)) {
        // Linked skill roots are valid installs; inspect their direct entry
        // without recursively following links or creating traversal cycles.
        const linkedEntry = path.join(fullPath, 'SKILL.md');
        if (await exists(linkedEntry)) results.push(linkedEntry);
      }
    }
  }
  await walk(rootDir, 0);
  return results;
}

// Also consider the reserved location when its SKILL.md is missing or corrupt.
async function locate(platform) {
  const roots = PLATFORMS[platform].map((root) => path.join(root, 'skills'));
  const matches = new Set();
  for (const root of roots) {
    const target = path.join(root, SKILL_NAME);
    if (await exists(target)) matches.add(target);
    for (const file of await findSkillFiles(root)) {
      if (await readSkillName(file) === SKILL_NAME) matches.add(path.dirname(file));
    }
  }
  return { matches: [...matches], preferred: path.join(roots[0], SKILL_NAME) };
}

const digest = (data) => createHash('sha256').update(data).digest('hex');

// Include paths and empty directories so a user addition is protected too.
// Normalize separators and sort by relative path for cross-platform stability.
async function snapshot(dir, { source = false, legacy = false } = {}) {
  const entries = new Map();
  async function scan(filename, relative) {
    const stat = await fsp.lstat(filename);
    if (stat.isDirectory()) {
      entries.set(relative, null);
      for (const name of await fsp.readdir(filename)) {
        if (!relative && name === INSTALL_MARKER && !source) continue;
        await scan(path.join(filename, name), relative ? `${relative}/${name}` : name);
      }
    } else if (stat.isFile()) {
      entries.set(relative, digest(await fsp.readFile(filename)));
    } else {
      throw new Error(`Expected regular files and directories only: ${filename}`);
    }
  }
  await scan(dir, '');
  if (source) {
    if (entries.has(INSTALL_MARKER) || entries.has('LICENSE')) throw new Error('Runtime contains a reserved file');
    await scan(path.join(PACKAGE_ROOT, 'LICENSE'), 'LICENSE');
  }
  const files = [...entries.keys()].filter((name) => entries.get(name));
  const required = ['SKILL.md', 'SKILL.en.md', 'LICENSE'];
  if (!legacy) {
    required.push('references/principles.md', 'knowledge-base/cryptography/index.md');
    for (const folder of ['references/books/', 'references/worked-examples/']) {
      if (!files.some((file) => file.startsWith(folder))) throw new Error(`Missing or empty directory: ${folder}`);
    }
  }
  for (const file of required) {
    if (!entries.get(file)) throw new Error(`Missing required file: ${file}`);
  }
  for (const file of ['SKILL.md', 'SKILL.en.md']) {
    if (await readSkillName(path.join(dir, file)) !== SKILL_NAME) throw new Error(`Unexpected skill name: ${file}`);
  }
  if (files.some((file) => file.endsWith('/SKILL.md'))) throw new Error('Nested SKILL.md entry');
  return digest(JSON.stringify([...entries].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)));
}

async function inspect(target) {
  if (!(await fsp.lstat(target)).isDirectory()) throw new Error('Linked or non-directory entry');
  const marker = path.join(target, INSTALL_MARKER);
  if (!await exists(marker) || !(await fsp.lstat(marker)).isFile()) throw new Error('Manual or unmarked installation');
  let info;
  try {
    info = JSON.parse(await fsp.readFile(marker, 'utf8'));
  } catch {
    throw new Error('Unreadable installation marker');
  }
  if (info?.package !== PACKAGE_JSON.name || info.skillName !== SKILL_NAME ||
      typeof info.version !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(info.version)) {
    throw new Error('Unknown installation marker');
  }
  const legacy = /^3\.\d+\.\d+/.test(info.version) && info.digest === undefined;
  const actual = await snapshot(target, { legacy });
  if (!legacy && actual !== info.digest) throw new Error('Modified files or invalid installation digest');
  return { version: info.version, legacy, digest: actual };
}

async function stage(tempDir, checksum) {
  const copyOptions = {
    recursive: true, force: false, errorOnExist: true,
    filter: async (file) => {
      const stat = await fsp.lstat(file);
      if (!stat.isFile() && !stat.isDirectory()) throw new Error(`Unexpected runtime link: ${file}`);
      return true;
    },
  };
  await fsp.cp(RUNTIME, tempDir, copyOptions);
  await fsp.cp(path.join(PACKAGE_ROOT, 'LICENSE'), path.join(tempDir, 'LICENSE'), copyOptions);
  const marker = {
    package: PACKAGE_JSON.name, version: PACKAGE_JSON.version, skillName: SKILL_NAME,
    installedAt: new Date().toISOString(), digest: checksum,
  };
  await fsp.writeFile(path.join(tempDir, INSTALL_MARKER), JSON.stringify(marker, null, 2) + '\n', { flag: 'wx' });
  await inspect(tempDir);
}

async function assertSafeTarget(target) {
  // Check the physical parent even if a platform root is a symlink.
  async function resolveParent(directory) {
    try {
      return await fsp.realpath(directory);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      return path.join(await resolveParent(path.dirname(directory)), path.basename(directory));
    }
  }
  const physicalTarget = path.join(await resolveParent(path.dirname(path.resolve(target))), path.basename(target));
  const packageRoot = await fsp.realpath(PACKAGE_ROOT);
  const relative = path.relative(physicalTarget, packageRoot);
  if (!relative || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative))) {
    throw new Error(`Unsafe install target contains the running package: ${target}`);
  }
}

// Keep the rollback copy on the target filesystem. Custom DSH_HOME can be
// on another device, so only staging a new copy needs an EXDEV fallback.
async function place(tempDir, target) {
  try {
    await fsp.rename(tempDir, target);
  } catch (error) {
    if (error.code !== 'EXDEV') throw error;
    await fsp.mkdir(target);
    try {
      await fsp.cp(tempDir, target, { recursive: true, force: false, errorOnExist: true });
    } catch (copyError) {
      await fsp.rm(target, { recursive: true, force: true });
      throw copyError;
    }
  }
}

async function backupLegacy(platform, target, expected) {
  // v3 did not track local edits. Keep *all* files, not just known resources.
  await fsp.mkdir(BACKUPS, { recursive: true });
  const backup = await fsp.mkdtemp(path.join(BACKUPS, `${platform}-v3-`));
  try {
    await fsp.cp(target, backup, { recursive: true, force: false, errorOnExist: true });
    if ((await inspect(backup)).digest !== expected.digest) throw new Error('Backup verification failed');
  } catch (error) {
    // The original is still in place. Don't leave a partial backup that
    // might be mistaken for a verified copy during a later recovery.
    await fsp.rm(backup, { recursive: true, force: true });
    throw error;
  }
  console.log(`  Backup: ${backup}`);
}

async function applyChange(platform, target, previous, checksum) {
  const parent = path.dirname(target);
  let tempDir, rollbackDir;
  const remove = (dir) => fsp.rm(dir, { recursive: true, force: true });
  try {
    if (checksum) {
      const tmp = path.join(STATE, 'tmp');
      await fsp.mkdir(tmp, { recursive: true });
      tempDir = await fsp.mkdtemp(path.join(tmp, `${platform}-`));
      await stage(tempDir, checksum);
    }
    if (previous?.legacy) await backupLegacy(platform, target, previous);
    await fsp.mkdir(parent, { recursive: true });
    if (previous) {
      rollbackDir = await fsp.mkdtemp(path.join(parent, '.math-skill-rollback-'));
      await fsp.rename(target, path.join(rollbackDir, 'original'));
    } else if (await exists(target)) {
      throw new Error(`New installation appeared at ${target}, retry the command`);
    }
    let placed = false;
    try {
      if (previous) {
        const check = await inspect(path.join(rollbackDir, 'original'));
        if (check.digest !== previous.digest || check.version !== previous.version) {
          throw new Error('Installation changed while preparing the update');
        }
      }
      if (checksum) {
        await place(tempDir, target);
        placed = true;
        if ((await inspect(target)).digest !== checksum) throw new Error('Installed content differs from package');
      }
    } catch (error) {
      if (placed) await remove(target);
      if (previous) await fsp.rename(path.join(rollbackDir, 'original'), target);
      throw error;
    }
    if (previous) await remove(path.join(rollbackDir, 'original'));
  } finally {
    if (tempDir) await remove(tempDir);
    // Never recursively clean a rollback folder after a failed restoration.
    if (rollbackDir) await fsp.rmdir(rollbackDir).catch((error) => {
      console.warn(`! Check rollback directory ${rollbackDir}: ${error.message}`);
    });
  }
}

async function runPlatform(platform, command, dryRun) {
  const { matches, preferred } = await locate(platform);
  const target = matches[0] || preferred;
  if (!matches.length && command !== 'install') {
    console.log(`- ${platform}: Math Skill not installed, skipped`);
    return;
  }
  if (command !== 'doctor') await assertSafeTarget(target);
  let previous;
  try {
    if (matches.length > 1) throw new Error(`${matches.length} duplicate entries detected`);
    if (matches.length) {
      if (path.basename(target) !== SKILL_NAME) throw new Error('Non-standard installation path');
      previous = await inspect(target);
    }
  } catch (error) {
    console.log(`! ${platform}: ${error.message}. Preserved:\n  ${matches.join('\n  ')}`);
    process.exitCode = 2;
    return;
  }
  if (command === 'doctor') {
    const state = previous.legacy ? 'legacy v3, no recorded digest' : 'integrity checked';
    console.log(`✓ ${platform}: single managed entry, version ${previous.version} (${state})\n  ${target}`);
    return;
  }
  const checksum = command === 'uninstall' ? null : await snapshot(RUNTIME, { source: true });
  const action = checksum ? `${previous ? 'update' : 'install'} Math Skill ${PACKAGE_JSON.version}` : 'uninstall Math Skill';
  if (dryRun) {
    console.log(`[dry-run] ${platform}: ${action}\n  ${target}`);
    if (previous?.legacy) console.log(`  Back up v3 first under ${BACKUPS}`);
    return;
  }
  await applyChange(platform, target, previous, checksum);
  console.log(`✓ ${platform}: ${action}\n  ${target}`);
}

async function main() {
  const [, , command = 'help', ...args] = process.argv;
  if (command === 'help' || command === '--help' || command === '-h') {
    printUsage();
    return;
  }
  const allowedCommands = ['install', 'update', 'doctor', 'uninstall'];
  if (!allowedCommands.includes(command)) throw new Error(`Unknown command: ${command}`);
  const allowedOptions = ['--all', '--dry-run', '--help', '-h', ...Object.keys(PLATFORMS).map((name) => `--${name}`)];
  for (const arg of args) {
    if (!allowedOptions.includes(arg)) throw new Error(`Unknown option: ${arg}`);
  }
  if (args.includes('--help') || args.includes('-h')) {
    printUsage();
    return;
  }
  const platforms = await selectPlatforms(args);
  for (const platform of platforms) {
    await runPlatform(platform, command, args.includes('--dry-run'));
  }
}

main().catch((error) => {
  console.error(`\u2717 ${error.message}`);
  process.exitCode = 1;
});
