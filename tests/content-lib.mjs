// Cross-platform content checks. These validate structure, not theorem truth.
import { readFileSync, readdirSync, existsSync, realpathSync } from 'node:fs';
import path from 'node:path';

const SKILL = 'skills/math-research-activator';
const inside = (root, file) => { const rel = path.relative(root, file); return rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel); };

export function walkMarkdown(root, dir) {
  const files = [];
  for (const entry of readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isSymbolicLink()) throw new Error(`content symlink is not supported: ${rel}`);
    if (entry.isDirectory()) files.push(...walkMarkdown(root, rel));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(rel);
  }
  return files;
}

export function checkPairs(files) {
  const inventory = new Set(files);
  return files.flatMap((file) => {
    const pair = file.endsWith('.en.md') ? file.replace(/\.en\.md$/, '.md') : file.replace(/\.md$/, '.en.md');
    return inventory.has(pair) ? [] : [`${file}: missing bilingual counterpart ${pair}`];
  });
}

// Ignore fenced examples: they can intentionally show uninstalled/local paths.
// Inline links (including reference-style definitions) are documentation links;
// inline code is checked only when it is a single concrete relative .md/path.
export function extractLocalReferences(text, { readme = false } = {}) {
  const refs = [];
  const definitions = new Set(), usages = [];
  const labelKey = (label) => label.trim().replace(/\s+/g, ' ').toLowerCase();
  let fence = null, historical = false;
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    if (readme && /^## (?:变更日志|Changelog)/i.test(line)) historical = true;
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const add = (ref, kind) => refs.push({ ref: ref.replace(/^<|>$/g, ''), line: index + 1, kind });
    const prose = line.replace(/(`+).*?\1/g, '');
    for (const match of prose.matchAll(/\]\(\s*(<[^>\n]+>|[^\s)]+)(?:\s+["'][^\n]*?["'])?\s*\)/g)) add(match[1], 'link');
    const definition = prose.match(/^\s{0,3}\[([^\]]+)\]:\s*(<[^>\n]+>|\S+)/);
    if (definition) {
      definitions.add(labelKey(definition[1]));
      add(definition[2], 'link');
    } else {
      for (const match of prose.matchAll(/(?<!\\)\[([^\]\n]+)\]\[([^\]\n]*)\]/g)) {
        usages.push({ ref: match[2] || match[1], line: index + 1, kind: 'undefined-label' });
      }
    }
    for (const match of line.matchAll(/(?<!`)`([^`\n]+)`(?!`)/g)) {
      const ref = match[1];
      if (historical || /^(?:~\/|\.(?:dsh|agents|claude|cursor|codex)\/|\.(?:en\.)?md$)/.test(ref)) continue;
      if (/[\s*|($<>]/.test(ref) || !/(?:\.md(?:#[^\s]*)?|\/)$/i.test(ref)) continue;
      if (/^(?:.*\/)?math_book\/$/.test(ref)) continue; // optional, unpublished source PDFs
      add(ref, 'code');
    }
  }
  refs.push(...usages.filter(({ ref }) => !definitions.has(labelKey(ref))));
  return refs;
}

export function checkReferences(root, file, text) {
  const errors = [];
  for (const { ref, line, kind } of extractLocalReferences(text, { readme: /^README(?:\.en-US)?\.md$/.test(file) })) {
    if (kind === 'undefined-label') { errors.push(`${file}:${line}: undefined reference label [${ref}]`); continue; }
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(ref)) continue;
    let pathname;
    try { pathname = decodeURIComponent(ref.split('#')[0].split('?')[0]); }
    catch { errors.push(`${file}:${line}: invalid encoded path ${ref}`); continue; }
    if (!pathname) continue;
    const target = path.resolve(root, path.dirname(file), pathname);
    if (!inside(root, target)) { errors.push(`${file}:${line}: reference escapes repository: ${ref}`); continue; }
    if (!existsSync(target)) errors.push(`${file}:${line}: missing reference ${ref}`);
    else if (!inside(realpathSync(root), realpathSync(target))) errors.push(`${file}:${line}: reference escapes repository via symlink: ${ref}`);
  }
  return errors;
}

// Old resource names can occur in prose with no path for checkReferences to see.
// Keep this specific to retired modules. GPU performance and game theory are valid topics.
const retiredResource = /(?:博弈|思想)透镜|`[a-z-]+`\s*(?:透镜|lens(?:es)?\b)|\bgame lens\b|\bGPU\s*(?:清单|门槛|checklist\b|gate\b)/i;

export function checkRuntimeNavigation(documents) {
  const errors = [];
  const links = new Map();
  const english = (file) => file.endsWith('.en.md');
  const main = 'SKILL.md';
  for (const [file, text] of documents) {
    const targets = new Set();
    links.set(file, targets);
    for (const [i, line] of text.split(/\r?\n/).entries()) {
      const stale = line.match(retiredResource);
      if (stale) errors.push(`${file}:${i + 1}: retired resource: ${stale[0]}`);
    }
    for (const { ref, kind } of extractLocalReferences(text)) {
      if (kind === 'undefined-label') continue;
      const link = ref.split(/[?#]/)[0];
      let target;
      try { target = path.posix.join(path.posix.dirname(file), decodeURIComponent(link)); }
      catch { continue; } // checkReferences reports malformed URL escapes.
      if (documents.has(target)) targets.add(target);
    }
  }
  // Hosts discover SKILL.md. Expose a real English reference there, without
  // routing English users through a second copy of the skill instructions.
  if (!links.get(main)?.has('references/principles.en.md')) {
    errors.push(`${main}: missing direct route to English principles`);
  }
  for (const entry of [main, 'SKILL.en.md']) {
    const index = 'knowledge-base/cryptography/' + (english(entry) ? 'index.en.md' : 'index.md');
    for (const file of documents.keys()) {
      if (file !== index && english(file) === english(entry) &&
          /^(?:knowledge-base\/cryptography|references\/books)\//.test(file) && !links.get(index)?.has(file)) {
        errors.push(`${index}: missing link to ${file}`);
      }
    }
    const seen = new Set([entry]);
    for (const file of seen) {
      for (const target of links.get(file) || []) {
        if (english(target) === english(entry)) seen.add(target);
      }
    }
    for (const file of documents.keys()) {
      if (english(file) === english(entry) && !seen.has(file)) errors.push(`${file}: unreachable from ${entry} in its own language`);
    }
  }
  return errors;
}

export function checkFrontmatter(file, text, expectedName) {
  const errors = [];
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return [`${file}: missing initial YAML frontmatter or closing delimiter`];
  for (const key of ['name', 'description']) {
    const fields = [...match[1].matchAll(new RegExp(`^${key}:[ \\t]*([^\\r\\n]*)`, 'gm'))];
    if (fields.length !== 1 || !fields[0][1].trim()) errors.push(`${file}: frontmatter requires one nonempty ${key}`);
    else {
      const value = fields[0][1].trim();
      if (key === 'name' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
        errors.push(`${file}: frontmatter name must be a plain kebab-case string`);
      }
      if (key === 'name' && expectedName && value !== expectedName) errors.push(`${file}: frontmatter name must be ${expectedName}`);
      if (/^[|>][-+]?$/.test(value)) {
        const rest = match[1].slice(fields[0].index + fields[0][0].length);
        const block = rest.split(/\r?\n/).slice(1);
        const end = block.findIndex((line) => /^\S/.test(line));
        if (!block.slice(0, end < 0 ? undefined : end).some((line) => /^[ \t]+\S/.test(line))) errors.push(`${file}: empty frontmatter block ${key}`);
      } else if (key === 'description') {
        const quoted = /^(?:"[^"\\]*(?:\\.[^"\\]*)*"|'(?:[^']|'')*')$/.test(value);
        let decoded = value;
        if (quoted) {
          try { decoded = value[0] === '"' ? JSON.parse(value) : value.slice(1, -1).replace(/''/g, "'"); }
          catch { decoded = ''; }
        }
        const numeric = /^[-+]?(?:(?:\d[\d_]*(?:\.[\d_]*)?|\.[\d_]+)(?:e[-+]?\d+)?|0[xob][\da-f_]+|\.(?:inf|nan))$/i.test(value);
        if ((quoted && !decoded.trim()) || (!quoted && (numeric || /^[#\[\]{},&*!|>'"%@`]/.test(value) || /:\s|\s#/.test(value) || /^(?:null|true|false|~)$/i.test(value)))) {
          errors.push(`${file}: description must be a string; use a YAML block scalar for complex text`);
        }
      }
    }
  }
  return errors;
}

function checkSpecialistNote(file, text) {
  const required = file.endsWith('.en.md')
    ? ['Minimal Definition', 'Core Formulas', 'Applicable Problems', 'Cryptographic Construction and Cross-Domain Boundary',
      'Implementation Considerations', 'Risks and Failure Conditions']
    : ['最小定义', '核心公式', '适用问题', '密码学构造与跨域边界', '实现注意事项', '风险与失效条件'];
  const headings = [...text.matchAll(/^## (.+)\r?$/gm)];
  return required.flatMap((heading) => {
    const found = headings.findIndex((m) => m[1].trim() === heading);
    if (found < 0) return [`${file}: missing required section ${heading}`];
    const start = headings[found].index + headings[found][0].length;
    const end = headings[found + 1]?.index ?? text.length;
    return text.slice(start, end).trim() ? [] : [`${file}: empty required section ${heading}`];
  });
}

export function validateContent(root) {
  const errors = [];
  const skillRoot = path.join(root, SKILL);
  const runtime = walkMarkdown(root, SKILL).map((file) => file.slice(SKILL.length + 1));
  const expectedBases = [
    'SKILL', 'references/principles',
    ...['query-aware-compression', 'equivariance-check', 'security-reduction', 'sampling-shift']
      .map((name) => 'references/worked-examples/' + name),
    ...['applied-cryptography', 'foundations-of-cryptography', 'introduction-to-modern-cryptography']
      .map((name) => 'references/books/' + name),
    ...['index', 'prf-prg-owf', 'attack-game-framework', 'cca-cpa-ae-hierarchy', 'reduction-proof-template']
      .map((name) => 'knowledge-base/cryptography/' + name),
  ];
  errors.push(...checkPairs(runtime));
  for (const base of expectedBases) {
    if (!runtime.includes(base + '.md')) errors.push('Missing runtime resource: ' + base + '.md');
  }
  const runtimeDocs = new Map();
  for (const file of runtime) {
    if (!expectedBases.includes(file.replace(/(?:\.en)?\.md$/, ''))) errors.push('Unexpected runtime file: ' + file);
    const text = readFileSync(path.join(skillRoot, file), 'utf8');
    runtimeDocs.set(file, text);
    if (!text.trim()) errors.push('Empty runtime file: ' + file);
    errors.push(...checkReferences(skillRoot, file, text));
    if (file.startsWith('knowledge-base/cryptography/') && !/\/index(?:\.en)?\.md$/.test(file)) {
      errors.push(...checkSpecialistNote(file, text));
    }
    if (/^SKILL(?:\.en)?\.md$/.test(file)) errors.push(...checkFrontmatter(file, text, path.basename(skillRoot)));
  }
  errors.push(...checkRuntimeNavigation(runtimeDocs));

  const readmes = ['README.md', 'README.en-US.md'];
  for (const file of [...readmes, ...walkMarkdown(root, 'tests/eval'), ...walkMarkdown(root, 'tests/ideas')]) {
    errors.push(...checkReferences(root, file, readFileSync(path.join(root, file), 'utf8')));
  }
  return { errors, counts: { runtimeMarkdown: runtime.length }, files: [...readmes, ...runtime.map((file) => SKILL + '/' + file)] };
}

export function checkPack(result, expectedFiles) {
  if (!Array.isArray(result) || result.length !== 1 || !Array.isArray(result[0]?.files)) return ['npm pack returned an invalid file manifest'];
  const paths = new Set(result[0].files.map((entry) => entry.path));
  const errors = [];
  for (const file of expectedFiles) if (!paths.has(file)) errors.push(`npm package missing ${file}`);
  const allowed = new Set(expectedFiles);
  for (const file of paths) {
    if (!allowed.has(file)) errors.push('npm package contains an unexpected file: ' + String(file));
    if (typeof file !== 'string' || /^(?:math_book|tests|\.git|\.npm-cache)\//.test(file) || /\.pdf$/i.test(file)) errors.push(`npm package contains excluded path ${String(file)}`);
  }
  return errors;
}
