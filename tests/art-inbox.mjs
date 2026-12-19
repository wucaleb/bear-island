import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rootDir = path.resolve(new URL('..', import.meta.url).pathname);
const scriptPath = path.join(rootDir, 'tools', 'art-inbox.sh');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-island-art-inbox-'));
const repo = path.join(tmp, 'repo');
const inbox = path.join(tmp, 'Downloads', 'bear-island-inbox');
const interiors = path.join(repo, 'assets', 'interiors');
const incoming = path.join(repo, 'assets', 'incoming');
fs.mkdirSync(interiors, { recursive: true });
fs.writeFileSync(path.join(interiors, 'clothing-shop.webp'), 'OLD');
const outsideFile = path.join(tmp, 'Downloads', 'other-download.webp');

// 以 python zipfile 產生測試 zip（含惡意 zip）
function makeZip(zipPath, entries) {
  execFileSync('python3', ['-c', `
import sys, zipfile, json
with zipfile.ZipFile(sys.argv[1], 'w') as z:
    for name, data in json.loads(sys.argv[2]):
        z.writestr(name, data)
`, zipPath, JSON.stringify(entries)]);
}

function run(args = []) {
  return execFileSync('bash', [scriptPath, '--inbox', inbox, '--repo', repo, ...args], { encoding: 'utf8' });
}

try {
  // 投遞箱不存在時自動建立
  let out = run();
  assert.ok(fs.existsSync(inbox), 'inbox should be created');
  assert.match(out, /沒有待處理/);

  fs.mkdirSync(path.dirname(outsideFile), { recursive: true });
  fs.writeFileSync(outsideFile, 'OUTSIDE');
  fs.writeFileSync(path.join(inbox, 'clothing-shop.webp'), 'NEW');
  fs.writeFileSync(path.join(inbox, 'bears-sheet-v2.webp'), 'SHEET');
  fs.writeFileSync(path.join(inbox, 'mystery.webp'), 'MYSTERY');
  fs.writeFileSync(path.join(inbox, 'run-me.sh'), 'echo hacked');
  makeZip(path.join(inbox, 'muse-pack.zip'), [['props/lamp.webp', 'LAMP'], ['readme.txt', 'hi']]);
  makeZip(path.join(inbox, 'evil.zip'), [['ok.webp', 'OK'], ['../../escape.webp', 'BAD']]);

  // dry-run 不動任何檔案
  out = run(['--dry-run']);
  assert.match(out, /\[dry-run\]/);
  assert.equal(fs.readFileSync(path.join(interiors, 'clothing-shop.webp'), 'utf8'), 'OLD');
  assert.ok(fs.existsSync(path.join(inbox, 'clothing-shop.webp')));
  assert.ok(!fs.existsSync(incoming), 'dry-run must not create incoming');
  assert.ok(!fs.existsSync(path.join(inbox, 'backup')), 'dry-run must not create backup');

  out = run();
  // 已知室內圖覆蓋並備份
  assert.equal(fs.readFileSync(path.join(interiors, 'clothing-shop.webp'), 'utf8'), 'NEW');
  assert.ok(!fs.existsSync(path.join(inbox, 'clothing-shop.webp')));
  const backups = fs.readdirSync(path.join(inbox, 'backup'));
  assert.equal(backups.length, 1);
  const backupFiles = fs.readdirSync(path.join(inbox, 'backup', backups[0]));
  assert.equal(fs.readFileSync(path.join(inbox, 'backup', backups[0], backupFiles[0]), 'utf8'), 'OLD');
  assert.match(out, /提示：assets\/interiors\/ 有新圖（clothing-shop\.webp）/);
  // 素材表進 incoming
  assert.equal(fs.readFileSync(path.join(incoming, 'bears-sheet-v2.webp'), 'utf8'), 'SHEET');
  // zip 解壓到 incoming/<名稱>/，原檔移到 processed/
  assert.equal(fs.readFileSync(path.join(incoming, 'muse-pack', 'props', 'lamp.webp'), 'utf8'), 'LAMP');
  assert.ok(!fs.existsSync(path.join(inbox, 'muse-pack.zip')));
  assert.ok(fs.readdirSync(path.join(inbox, 'processed')).length === 1);
  // 未知檔案留原地
  assert.ok(fs.existsSync(path.join(inbox, 'mystery.webp')));
  assert.ok(fs.existsSync(path.join(inbox, 'run-me.sh')));
  assert.match(out, /略過 mystery\.webp/);
  assert.match(out, /略過 run-me\.sh/);
  // 穿越 zip 整包拒絕
  assert.ok(fs.existsSync(path.join(inbox, 'evil.zip')));
  assert.match(out, /拒絕 evil\.zip：含路徑穿越/);
  assert.ok(!fs.existsSync(path.join(incoming, 'evil')));
  assert.ok(!fs.existsSync(path.join(tmp, 'escape.webp')));
  assert.ok(!fs.existsSync(path.join(repo, 'escape.webp')));
  assert.ok(!fs.existsSync(path.join(repo, 'assets', 'escape.webp')));
  // 投遞箱外的下載檔不受影響
  assert.equal(fs.readFileSync(outsideFile, 'utf8'), 'OUTSIDE');
  // log 記錄去向
  assert.match(out, /歸位 bears-sheet-v2\.webp → assets\/incoming\/bears-sheet-v2\.webp/);

  console.log('art-inbox tests passed');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
