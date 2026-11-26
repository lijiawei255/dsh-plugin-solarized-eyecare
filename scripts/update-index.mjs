#!/usr/bin/env node
/**
 * Regenerates docs/index.json — the static plugin index that the DSH Plugin
 * Manager reads from the "Custom plugin indexes" / Discover flow.
 *
 * The index is a plain JSON document: format 1, one plugin, one version whose
 * `source.commit` is the exact Git commit in this repository, so an install is
 * reproducible. The plugin is distributed from GitHub only; nothing is
 * published to npm.
 *
 * What it reads:
 *   - package.json            name, version, engines.dsh, repository
 *   - LICENSE                 copyright holder (for `author`)
 *   - locale/en.json          meta.title / meta.description
 *   - locale/zh.json          meta.title / meta.description
 *   - git rev-parse HEAD      the commit recorded in versions[0].source.commit
 *
 * It also copies icon.svg to docs/icons/<package-basename>.svg because the
 * index's `icon` path is resolved relative to docs/index.json.
 *
 * Usage:
 *   node scripts/update-index.mjs                  # commit = current HEAD
 *   node scripts/update-index.mjs --commit <sha>   # explicit commit (for tests)
 *
 * The script is idempotent: for the same version and commit it keeps the
 * existing publishTimestamp, so re-running it without changing anything
 * produces byte-identical output.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const indexPath = join(root, 'docs', 'index.json');

function readJson(relativePath) {
  return JSON.parse(readFileSync(join(root, relativePath), 'utf8'));
}

function readArgument(name) {
  const position = process.argv.indexOf(`--${name}`);
  if (position === -1) return undefined;
  const value = process.argv[position + 1];
  if (!value || value.startsWith('--')) {
    console.error(`error: --${name} needs a value`);
    process.exit(1);
  }
  return value;
}

// repository.url is "git+https://github.com/owner/repo.git"; the index wants a
// plain browser URL ("https://github.com/owner/repo").
function repositoryUrl(url) {
  return url.replace(/^git\+/, '').replace(/\.git$/, '');
}

const pkg = readJson('package.json');
const locales = {
  en: readJson('locale/en.json').meta,
  zh: readJson('locale/zh.json').meta,
};

const license = readFileSync(join(root, 'LICENSE'), 'utf8');
const copyright = license.match(/Copyright \(c\) (\d{4}) (.+)/);
if (!copyright) {
  console.error('error: LICENSE has no "Copyright (c) <year> <holder>" line');
  process.exit(1);
}
const author = copyright[2].trim();

const commit = readArgument('commit') ?? execFileSync('git', ['rev-parse', 'HEAD'], {
  cwd: root,
  encoding: 'utf8',
}).trim();
if (!/^[0-9a-f]{40}$/.test(commit)) {
  console.error(`error: commit must be a full 40-character SHA, got ${JSON.stringify(commit)}`);
  process.exit(1);
}

const repoUrl = repositoryUrl(pkg.repository.url);
const basename = pkg.name.split('/').pop();

// Keep the original timestamp when regenerating the same version at the same
// commit; only a new version or a new commit gets a fresh one.
let publishTimestamp = Math.floor(Date.now() / 1000);
try {
  const previous = JSON.parse(readFileSync(indexPath, 'utf8'));
  const previousVersion = previous.plugins
    ?.find((plugin) => plugin.name === pkg.name)
    ?.versions?.find((version) => version.version === pkg.version && version.source?.commit === commit);
  if (Number.isInteger(previousVersion?.publishTimestamp)) {
    publishTimestamp = previousVersion.publishTimestamp;
  }
} catch {
  // No previous index (or it is unreadable): a fresh timestamp is correct.
}

const index = {
  format: 1,
  title: {
    en: 'Solarized eye-care plugin index',
    zh: 'Solarized 护眼主题插件索引',
  },
  plugins: [
    {
      name: pkg.name,
      title: {
        en: locales.en.title,
        zh: locales.zh.title,
      },
      description: {
        en: locales.en.description,
        zh: locales.zh.description,
      },
      icon: `icons/${basename}.svg`,
      author,
      homepage: repoUrl,
      repository: { url: repoUrl },
      versions: [
        {
          version: pkg.version,
          publishTimestamp,
          source: {
            type: 'git',
            url: `${repoUrl}.git`,
            commit,
          },
          engines: { dsh: pkg.engines.dsh },
        },
      ],
    },
  ],
};

mkdirSync(join(root, 'docs', 'icons'), { recursive: true });
copyFileSync(join(root, 'icon.svg'), join(root, 'docs', 'icons', `${basename}.svg`));
writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`);

console.log(`Wrote docs/index.json for ${pkg.name}@${pkg.version} at commit ${commit}.`);
console.log(`Copied icon.svg -> docs/icons/${basename}.svg.`);
