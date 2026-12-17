const test = require('node:test');
const assert = require('node:assert/strict');
const { periksaPassword, pesanPassword } = require('../../utils/passwordPolicy');

test('kata sandi kuat diterima', () => {
  assert.deepEqual(periksaPassword('Rumah2026kuat'), []);
  assert.equal(pesanPassword('Kopi!Pagi-77x'), null);
});

test('terlalu pendek, tanpa huruf, atau tanpa angka ditolak', () => {
  assert.ok(periksaPassword('Ab1').some((m) => m.includes('minimal 8')));
  assert.ok(periksaPassword('12345678').some((m) => m.includes('huruf')));
  assert.ok(periksaPassword('abcdefghij').some((m) => m.includes('angka')));
});

test('kata sandi umum ditolak walau ditambah angka atau simbol', () => {
  for (const pw of ['Password123', 'password2026!', 'Admin12345', 'qwerty123', 'Tukangin2026']) {
    assert.ok(periksaPassword(pw).some((m) => m.includes('umum')), `harusnya ditolak: ${pw}`);
  }
});

test('tidak boleh memuat bagian email atau nama', () => {
  assert.ok(periksaPassword('budisantoso9A1', { email: 'budisantoso@x.id' }).length > 0);
  assert.ok(periksaPassword('Siti-Aminah-77', { nama: 'Siti Aminah' }).length > 0);
});

test('batas panjang maksimum', () => {
  assert.ok(periksaPassword(`a1${'x'.repeat(200)}`).some((m) => m.includes('maksimal')));
});
