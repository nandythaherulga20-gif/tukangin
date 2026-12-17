// Memastikan config/env.js menolak konfigurasi berbahaya dengan pesan yang jelas.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const AKAR = path.join(__dirname, '..', '..');
const DASAR = { PATH: process.env.PATH, NODE_ENV: 'development', DB_USER: 'u', DB_NAME: 'tukang_bangunan', JWT_SECRET: 'x'.repeat(64) };

function muat(env) {
  return spawnSync(process.execPath, ['-e', "require('./config/env')"], { cwd: AKAR, env: { ...DASAR, ...env }, encoding: 'utf8' });
}

test('konfigurasi lengkap dimuat tanpa galat', () => {
  assert.equal(muat({}).status, 0);
});

test('JWT_SECRET contoh dari .env.example ditolak', () => {
  const r = muat({ JWT_SECRET: 'ganti_dengan_string_acak_minimal_32_karakter_xxxxxxxx' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /JWT_SECRET masih berisi contoh/);
});

test('produksi menolak user root dan secret pendek', () => {
  const r = muat({ NODE_ENV: 'production', DB_USER: 'root', DB_PASS: 'x', JWT_SECRET: 'pendek' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /root/);
  assert.match(r.stderr, /kurang dari 32/);
});

test('PORT dan JWT_EXPIRES_IN yang salah dilaporkan sekaligus', () => {
  const r = muat({ PORT: 'abc', JWT_EXPIRES_IN: 'lama' });
  assert.match(r.stderr, /PORT harus/);
  assert.match(r.stderr, /JWT_EXPIRES_IN tidak valid/);
});

test('mode test menolak database yang bukan *_test', () => {
  const r = muat({ NODE_ENV: 'test', DB_NAME_TEST: 'tukang_bangunan' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /berakhiran _test/);
});
