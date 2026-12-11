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

// 1. When an open PR linked to an auto-dev issue (#12 -> PR #99) exists:
//    - dry-run --verbose still shows filtering reasons and prints waiting reason (must NOT pretend to dispatch #13)
//    - real run waits on PR #99, writes wait log, and does NOT call agentapi or write processed.json
const dryBlockedOut = execFileSync(
  scriptPath,
  ['--dry-run', '--verbose', '--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(dryBlockedOut, /\[skip\] #10: author=someone-else/);
assert.match(dryBlockedOut, /\[skip\] #11: missing label 'auto-dev'/);
assert.match(dryBlockedOut, /\[skip\] #12: already linked to an open PR/);
assert.match(dryBlockedOut, /\[dry-run\] Waiting for open auto-dev PR #99/);
assert.doesNotMatch(dryBlockedOut, /Would dispatch/);
assert.equal(fs.existsSync(path.join(stateHome, 'bear-island-auto-dev', 'processed.json')), false, 'Dry-run must not write processed.json');
assert.equal(fs.existsSync(fakeAgentLog), false, 'Dry-run must not call agentapi');

const blockedRunOut = execFileSync(
  scriptPath,
  ['--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(blockedRunOut, /Waiting for open auto-dev PR #99/);
assert.doesNotMatch(blockedRunOut, /Dispatching Issue/);
assert.equal(fs.existsSync(path.join(stateHome, 'bear-island-auto-dev', 'processed.json')), false, 'Blocked run must not write processed.json');
assert.equal(fs.existsSync(fakeAgentLog), false, 'Blocked run must not call agentapi');
const watchLog = fs.readFileSync(path.join(stateHome, 'bear-island-auto-dev', 'watch.log'), 'utf8');
assert.match(watchLog, /Waiting for open auto-dev PR #99/);

// 1b. Open PR with issue-<num> head ref (even if issue is not in open issues list) also blocks dispatch
const headRefFixturePath = path.join(tmpDir, 'fixture-headref.json');
fs.writeFileSync(headRefFixturePath, JSON.stringify({
  issues: fixture.issues.filter((it) => it.number !== 12),
  pulls: [
    {
      number: 100,
      state: 'open',
      title: 'chore: pending work',
      body: 'WIP',
      head: { ref: 'issue-99' }
    }
  ]
}, null, 2));
const dryHeadRefOut = execFileSync(
  scriptPath,
  ['--dry-run', '--fixture', headRefFixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(dryHeadRefOut, /\[dry-run\] Waiting for open auto-dev PR #100/);
assert.doesNotMatch(dryHeadRefOut, /Would dispatch/);

// 2. Once auto-dev PR #99 is merged/closed (leaving only an unrelated non-auto-dev PR #98),
//    watcher resumes and selects lowest eligible issue (#13)
const resumedFixture = {
  issues: fixture.issues.map((it) => (it.number === 12 ? { ...it, state: 'closed' } : it)),
  pulls: [
    {
      number: 99,
      state: 'closed',
      merged_at: '2026-12-12T00:00:00Z',
      title: 'fix: handle #12',
      body: 'Closes #12',
      head: { ref: 'fix/issue-12' }
    },
    {
      number: 98,
      state: 'open',
      title: 'docs: clarify #11',
      body: 'Related to #11',
      head: { ref: 'docs-clarify' }
    }
  ]
};
fs.writeFileSync(fixturePath, JSON.stringify(resumedFixture, null, 2));

const dryOut = execFileSync(
  scriptPath,
  ['--dry-run', '--verbose', '--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(dryOut, /\[skip\] #10: author=someone-else/);
assert.match(dryOut, /\[skip\] #11: missing label 'auto-dev'/);
assert.match(dryOut, /\[skip\] #12: state=closed/);
assert.match(dryOut, /\[dry-run\] Would dispatch Issue #13: Lowest eligible auto-dev issue/);
assert.equal(fs.existsSync(path.join(stateHome, 'bear-island-auto-dev', 'processed.json')), false, 'Dry-run must not write processed.json');
assert.equal(fs.existsSync(fakeAgentLog), false, 'Dry-run must not call agentapi');

// 3. Real dispatch with fake agentapi picks #13 once, then records it in processed.json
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

// 4. Re-running skips #13 (already dispatched) and picks next eligible #14 in dry-run
const dryOut2 = execFileSync(
  scriptPath,
  ['--dry-run', '--verbose', '--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(dryOut2, /\[skip\] #13: already dispatched in local state/);
assert.match(dryOut2, /\[dry-run\] Would dispatch Issue #14: Higher eligible auto-dev issue/);

// 5. Resetting #13 allows it to become eligible again
execFileSync(scriptPath, ['--reset', '13'], { env: baseEnv, encoding: 'utf8' });
const dryOut3 = execFileSync(
  scriptPath,
  ['--dry-run', '--fixture', fixturePath],
  { env: baseEnv, encoding: 'utf8' }
);
assert.match(dryOut3, /\[dry-run\] Would dispatch Issue #13/);

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log('Auto-dev watcher filtering, open-PR blocking, dry-run, deduplication, and reset tests passed!');
