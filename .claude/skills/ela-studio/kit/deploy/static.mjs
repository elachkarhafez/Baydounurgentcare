#!/usr/bin/env node
/* Deploy a site folder to Vercel as plain static files: no Git, no build step.
   Usage: node .claude/skills/ela-studio/kit/deploy/static.mjs <folder> [project]
     <folder>   the site folder in this repo, e.g. jdelites
     [project]  the Vercel project name (defaults to the folder name)
   What it does:
     1. Lists the deployable files in <folder>: everything except render/, src/,
        dot-files and anything listed in <folder>/.vercelignore.
     2. Uploads each file to Vercel's file store by its SHA1 (files Vercel already has are skipped by Vercel).
     3. Creates the project if it doesn't exist, and sets it to Framework "Other" with no
        build, install, output or dev command and no root directory. Nothing is linked to Git.
     4. Creates one production deployment from those files and waits until it's READY.
   Auth: the session's network secret for api.vercel.com (the proxy adds the real token), or VERCEL_TOKEN if set.
   Deploy each site once, when it's finished. Don't run this after every edit. */
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const TEAM = 'team_AYB0SFZ1qQkp6TebSji5xEKA';
const API = 'https://api.vercel.com';
const TOKEN = process.env.VERCEL_TOKEN || 'proxy-injects-the-real-token';

const folder = process.argv[2];
const project = process.argv[3] || folder;
if (!folder || !existsSync(folder) || !statSync(folder).isDirectory()) {
  console.error('usage: static.mjs <folder> [project]');
  process.exit(2);
}
if (!existsSync(join(folder, 'index.html'))) {
  console.error(`${folder}/index.html not found: build the site first`);
  process.exit(2);
}

const ignore = new Set(['render', 'src']);
if (existsSync(join(folder, '.vercelignore'))) {
  for (const line of readFileSync(join(folder, '.vercelignore'), 'utf8').split('\n')) {
    const t = line.trim().replace(/^\/+|\/+$/g, '');
    if (t && !t.startsWith('#')) ignore.add(t);
  }
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const rel = relative(folder, p).split(sep).join('/');
    if (name.startsWith('.') && name !== '.well-known') continue;
    if (ignore.has(rel) || ignore.has(name)) continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push({ path: p, file: rel });
  }
  return out;
}

const tmp = mkdtempSync(join(tmpdir(), 'vdeploy-'));
function curl(method, url, { body, file, headers = {} } = {}) {
  const args = ['-sS', '-X', method, url, '-H', `Authorization: Bearer ${TOKEN}`, '-w', '\n%{http_code}'];
  for (const [k, v] of Object.entries(headers)) args.push('-H', `${k}: ${v}`);
  if (body !== undefined) {
    const f = join(tmp, 'body.json');
    writeFileSync(f, JSON.stringify(body));
    args.push('-H', 'Content-Type: application/json', '--data-binary', `@${f}`);
  }
  if (file) args.push('-H', 'Content-Type: application/octet-stream', '--data-binary', `@${file}`);
  const raw = execFileSync('curl', args, { encoding: 'utf8', maxBuffer: 64 << 20 });
  const i = raw.lastIndexOf('\n');
  const status = +raw.slice(i + 1);
  let json = null;
  try { json = JSON.parse(raw.slice(0, i)); } catch { json = raw.slice(0, i); }
  return { status, json };
}
const q = s => `${s}${s.includes('?') ? '&' : '?'}teamId=${TEAM}`;
function fail(what, r) {
  console.error(`${what} failed (${r.status}):`, typeof r.json === 'string' ? r.json.slice(0, 400) : JSON.stringify(r.json).slice(0, 600));
  if (r.status === 401 || r.status === 403) console.error('No Vercel credential reached api.vercel.com. Ask the user for one with request_credential (host api.vercel.com).');
  if (r.status === 402 || r.status === 429) console.error('Vercel rate limit: wait for the window it names and run this once more. Do not loop.');
  process.exit(1);
}

const files = walk(folder).map(f => {
  const buf = readFileSync(f.path);
  return { ...f, sha: createHash('sha1').update(buf).digest('hex'), size: buf.length };
});
const total = files.reduce((a, f) => a + f.size, 0);
console.log(`${files.length} files, ${(total / 1048576).toFixed(1)} MB from ${folder}/ (skipping ${[...ignore].join(', ')})`);

for (const f of files) {
  const r = curl('POST', q(`${API}/v2/files`), { file: f.path, headers: { 'x-vercel-digest': f.sha, 'x-vercel-size': String(f.size) } });
  if (r.status >= 300) fail(`upload ${f.file}`, r);
}
console.log('files uploaded');

const settings = { framework: null, buildCommand: null, installCommand: null, outputDirectory: null, devCommand: null, rootDirectory: null };
let p = curl('GET', q(`${API}/v9/projects/${encodeURIComponent(project)}`));
if (p.status === 404) {
  p = curl('POST', q(`${API}/v11/projects`), { body: { name: project, ...settings } });
  if (p.status >= 300) fail('create project', p);
  console.log(`created project ${project}`);
} else if (p.status >= 300) fail('read project', p);
if (p.json && p.json.link) console.warn(`warning: project ${project} is linked to Git (${p.json.link.type} ${p.json.link.repo || ''}). Disconnect it in Vercel settings so it never auto-builds.`);
const u = curl('PATCH', q(`${API}/v9/projects/${encodeURIComponent(project)}`), { body: { ...settings, ssoProtection: null } });
if (u.status >= 300) fail('update project settings', u);

const d = curl('POST', q(`${API}/v13/deployments?skipAutoDetectionConfirmation=1`), {
  body: { name: project, project, target: 'production', files: files.map(f => ({ file: f.file, sha: f.sha, size: f.size })), projectSettings: settings }
});
if (d.status >= 300) fail('create deployment', d);
const id = d.json.id;
console.log(`deployment ${id} created, waiting...`);
let state = d.json.readyState, tries = 0;
while (!['READY', 'ERROR', 'CANCELED'].includes(state) && tries++ < 60) {
  execFileSync('sleep', ['3']);
  const s = curl('GET', q(`${API}/v13/deployments/${id}`));
  if (s.status < 300) state = s.json.readyState;
}
console.log(`state: ${state}`);
if (state !== 'READY') process.exit(1);
console.log(`live: https://${project}.vercel.app`);
