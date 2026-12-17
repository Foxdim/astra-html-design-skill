'use strict';

// Use three separate tool folders so a v4 build cannot pick up the v3 compiler.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const examples = path.resolve(__dirname, '../examples/frameworks');
if (!process.argv[2]) throw new Error('Pass the tools folder. See USAGE.md.');
const tools = path.resolve(process.argv[2]);

function dependency(folder, name, version) {
  const dir = path.join(tools, folder, 'node_modules', name);
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  if (pkg.name !== name || pkg.version !== version) throw new Error(`Expected ${name}@${version} in ${dir}`);
  return dir;
}

const v3 = dependency('v3', 'tailwindcss', '3.4.17');
const v4 = dependency('v4', 'tailwindcss', '4.3.5');
const cli = dependency('v4', '@tailwindcss/cli', '4.3.5');
const bs = dependency('bs', 'bootstrap', '5.3.8');

for (const major of [3, 4]) {
  const source = path.join(examples, `tailwind-${major}`);
  const cwd = fs.mkdtempSync(path.join(tools, `v${major}`, 'build-'));
  try {
    const args = ['-i', 'input.css', '-o', 'output.css', '--minify'];
    const files = ['index.html', 'input.css'];
    if (major === 3) {
      files.push('tailwind.config.cjs');
      args.push('-c', 'tailwind.config.cjs');
    }
    for (const file of files) fs.copyFileSync(path.join(source, file), path.join(cwd, file));
    const bin = major === 3 ? path.join(v3, 'lib/cli.js') : path.join(cli, 'dist/index.mjs');
    execFileSync(process.execPath, [bin, ...args], { cwd, stdio: 'inherit' });
    fs.copyFileSync(path.join(cwd, 'output.css'), path.join(source, 'output.css'));
    fs.copyFileSync(path.join(major === 3 ? v3 : v4, 'LICENSE'), path.join(source, 'LICENSE'));
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

const css = fs.readFileSync(path.join(bs, 'dist/css/bootstrap.min.css'), 'utf8');
fs.writeFileSync(path.join(examples, 'bootstrap/bootstrap.min.css'), css.replace('/*# sourceMappingURL=bootstrap.min.css.map */', ''));
fs.copyFileSync(path.join(bs, 'LICENSE'), path.join(examples, 'bootstrap/LICENSE'));
console.log('Built Tailwind 3.4.17 and 4.3.5. Bundled Bootstrap 5.3.8 CSS and MIT licenses.');
