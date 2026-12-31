import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const toolkit = dirname(fileURLToPath(import.meta.url));
const root = resolve(toolkit, '..');
const manifest = JSON.parse(readFileSync(join(toolkit, 'sources.json'), 'utf8'));
const skills = join(root, '.agents', 'skills');
const args = process.argv.slice(2);
if (args.some(arg => !['--verify', '--npm-only', '--skills-only'].includes(arg)) || args.length > 1) {
  throw new Error('Usage: node .design-toolkit/bootstrap.mjs [--verify|--npm-only|--skills-only]');
}
const mode = args[0] ?? '';
const srcDir = source => join(toolkit, 'upstream', source.name);

function run(command, params, cwd, capture = false) {
  const result = spawnSync(command, params, {
    cwd,
    encoding: 'utf8',
    stdio: capture ? 'pipe' : 'inherit',
    shell: process.platform === 'win32' && command === 'npm.cmd'
  });
  if (result.error || result.status !== 0) {
    throw new Error(command + ' failed (' + String(result.status) + '): ' + (result.error?.message ?? result.stderr ?? 'see output'));
  }
  return (result.stdout ?? '').trim();
}
function sourceRevision(source) {
  if (!existsSync(join(srcDir(source), '.git'))) throw new Error('Uninitialized source: ' + source.name);
  const actual = run('git', ['rev-parse', 'HEAD'], srcDir(source), true);
  if (actual !== source.revision) throw new Error('Unexpected source revision for ' + source.name + ': ' + actual);
  if (run('git', ['status', '--porcelain', '--untracked-files=all'], srcDir(source), true)) {
    throw new Error('Source has local changes; refusing to copy: ' + source.name);
  }
}
function verifySkill(source, name) {
  const dest = join(skills, name);
  const marker = join(dest, '.sas-toolkit-source.json');
  if (!existsSync(marker) || !existsSync(join(dest, 'SKILL.md')) || !existsSync(join(dest, 'LICENSE'))) {
    throw new Error('Missing managed skill or license: ' + name);
  }
  const value = JSON.parse(readFileSync(marker, 'utf8'));
  if (value.repo !== source.repo || value.revision !== source.revision) {
    throw new Error('Skill revision mismatch: ' + name);
  }
}
function installSkills() {
  const paths = manifest.sources.map(source => '.design-toolkit/upstream/' + source.name);
  run('git', ['submodule', 'update', '--init', '--depth', '1', '--', ...paths], root);
  mkdirSync(skills, { recursive: true });
  for (const source of manifest.sources) {
    sourceRevision(source);
    for (const name of source.skills) {
      const destination = join(skills, name);
      if (existsSync(destination)) {
        verifySkill(source, name);
        console.log('Already installed:', name);
        continue; // never overwrite existing or user-modified skills automatically
      }
      const origin = join(srcDir(source), 'skills', name);
      if (!existsSync(join(origin, 'SKILL.md'))) throw new Error('Upstream skill missing: ' + name);
      const stage = join(skills, '.sas-stage-' + name + '-' + process.pid);
      if (existsSync(stage)) throw new Error('Staging directory already exists: ' + stage);
      try {
        cpSync(origin, stage, { recursive: true, errorOnExist: true, force: false });
        if (!existsSync(join(stage, 'LICENSE'))) cpSync(join(srcDir(source), 'LICENSE'), join(stage, 'LICENSE'));
        writeFileSync(join(stage, '.sas-toolkit-source.json'), JSON.stringify({
          repo: source.repo, revision: source.revision, license: source.license
        }, null, 2) + '\n');
        renameSync(stage, destination);
      } finally {
        if (existsSync(stage)) rmSync(stage, { recursive: true, force: true });
      }
      verifySkill(source, name);
      console.log('Installed:', name, source.revision);
    }
  }
}
function verifyNpm() {
  const pkg = JSON.parse(readFileSync(join(toolkit, 'package.json'), 'utf8'));
  for (const [name, version] of Object.entries(pkg.dependencies)) {
    const installed = JSON.parse(readFileSync(join(toolkit, 'node_modules', name, 'package.json'), 'utf8'));
    if (installed.version !== version) throw new Error('Dependency mismatch: ' + name);
  }
  console.log('All isolated npm packages match pinned versions.');
}
if (mode === '--verify') {
  for (const source of manifest.sources) {
    sourceRevision(source);
    for (const name of source.skills) verifySkill(source, name);
  }
  verifyNpm();
} else {
  if (mode !== '--npm-only') installSkills();
  if (mode !== '--skills-only') {
    run(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], toolkit);
    verifyNpm();
  }
}
console.log('SAS Design Toolkit: requested setup complete. Restart the coding agent to discover skills.');
console.log('21st MCP requires a separate user sign-in; no OAuth or credentials were changed.');
