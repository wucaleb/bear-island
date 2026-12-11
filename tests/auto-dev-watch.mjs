import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rootDir = path.resolve(new URL('..', import.meta.url).pathname);
const scriptPath = path.join(rootDir, 'tools', 'auto-dev-watch.sh');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-island-watch-test-'));
const stateHome = path.join(tmpDir, 'state');
const fixturePath = path.join(tmpDir, 'fixture.json');
const fakeBinDir = path.join(tmpDir, 'bin');
fs.mkdirSync(fakeBinDir, { recursive: true });

const fakeAgentLog = path.join(tmpDir, 'agentapi.log');
const fakeAgentPath = path.join(fakeBinDir, 'agentapi');
fs.writeFileSync(
  fakeAgentPath,
  `#!/usr/bin/env bash\necho "$@" >> "${fakeAgentLog}"\n`,
  { mode: 0o755 }
);
const fakeGhPath = path.join(fakeBinDir, 'bear-island-gh');
fs.writeFileSync(fakeGhPath, '#!/usr/bin/env bash\nexit 0\n', { mode: 0o755 });

const fixture = {
  issues: [
    {
      number: 10,
      title: 'Untrusted third-party auto-dev issue',
      state: 'open',
      user: { login: 'someone-else' },
      labels: [{ name: 'auto-dev' }],
      html_url: 'https://github.com/wucaleb/bear-island/issues/10'
    },
    {
      number: 11,
      title: 'Research issue without auto-dev label',
      state: 'open',
      user: { login: 'wucaleb' },
      labels: [],
      html_url: 'https://github.com/wucaleb/bear-island/issues/11'
    },
    {
      number: 12,
      title: 'Already has open PR',
      state: 'open',
      user: { login: 'wucaleb' },
      labels: [{ name: 'auto-dev' }],
      html_url: 'https://github.com/wucaleb/bear-island/issues/12'
    },
    {
      number: 14,
      title: 'Higher eligible auto-dev issue',
      state: 'open',
      user: { login: 'wucaleb' },
      labels: [{ name: 'auto-dev' }],
      html_url: 'https://github.com/wucaleb/bear-island/issues/14'
    },
    {
      number: 13,
      title: 'Lowest eligible auto-dev issue',
      state: 'open',
      user: { login: 'wucaleb' },
      labels: [{ name: 'auto-dev' }],
      html_url: 'https://github.com/wucaleb/bear-island/issues/13'
    }
  ],
  pulls: [
    {
      number: 99,
      title: 'fix: handle #12',
      body: 'Closes #12',
      head: { ref: 'fix/issue-12' }
    }
  ]
};
fs.writeFileSync(fixturePath, JSON.stringify(fixture, null, 2));

const baseEnv = {
  ...process.env,
  XDG_STATE_HOME: stateHome,
  AGENTAPI_BIN: fakeAgentPath,
  BEAR_ISLAND_GH_BIN: fakeGhPath
};

// 1. Dry-run selects lowest eligible wucaleb + auto-dev issue (#13) and leaves state file uncreated
const dryOut = execFileSync(
  scriptPath,
  ['--dry-run', '--verbose', '--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(dryOut, /\[skip\] #10: author=someone-else/);
assert.match(dryOut, /\[skip\] #11: missing label 'auto-dev'/);
assert.match(dryOut, /\[skip\] #12: already linked to an open PR/);
assert.match(dryOut, /\[dry-run\] Would dispatch Issue #13: Lowest eligible auto-dev issue/);
assert.equal(fs.existsSync(path.join(stateHome, 'bear-island-auto-dev', 'processed.json')), false, 'Dry-run must not write processed.json');
assert.equal(fs.existsSync(fakeAgentLog), false, 'Dry-run must not call agentapi');

// 2. Real dispatch with fake agentapi picks #13 once, then records it in processed.json
const run1 = execFileSync(
  scriptPath,
  ['--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(run1, /Dispatching Issue #13 via agentapi/);
const dispatchedPrompt = fs.readFileSync(fakeAgentLog, 'utf8');
assert.match(dispatchedPrompt, /bear-island-gh auto-merge/, 'Dispatch prompt must instruct using bear-island-gh auto-merge');
assert.doesNotMatch(dispatchedPrompt, /gh pr merge --auto/, 'Dispatch prompt must no longer rely on gh pr merge --auto');
assert.match(dispatchedPrompt, /leave the PR open/i, 'Dispatch prompt must instruct leaving PR open if auto-merge fails');
assert.doesNotMatch(dispatchedPrompt, /never auto-merge PRs/i, 'Dispatch prompt must not forbid auto-merge');
const stateJson = JSON.parse(fs.readFileSync(path.join(stateHome, 'bear-island-auto-dev', 'processed.json'), 'utf8'));
assert.ok(stateJson.dispatched['13'], 'Issue #13 should be persisted in processed.json');
assert.equal(stateJson.dispatched['14'], undefined, 'Only 1 issue (#13) should be dispatched per run');

// 3. Re-running skips #13 (already dispatched) and picks next eligible #14 in dry-run
const dryOut2 = execFileSync(
  scriptPath,
  ['--dry-run', '--verbose', '--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(dryOut2, /\[skip\] #13: already dispatched in local state/);
assert.match(dryOut2, /\[dry-run\] Would dispatch Issue #14: Higher eligible auto-dev issue/);

// 4. Resetting #13 allows it to become eligible again
execFileSync(scriptPath, ['--reset', '13'], { env: baseEnv, encoding: 'utf8' });
const dryOut3 = execFileSync(
  scriptPath,
  ['--dry-run', '--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(dryOut3, /\[dry-run\] Would dispatch Issue #13/);

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log('Auto-dev watcher filtering, dry-run, deduplication, and reset tests passed!');
