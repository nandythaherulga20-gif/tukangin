const test = require('node:test');
const assert = require('node:assert/strict');
const v = require('../../utils/validate');
const { parseKategoriIds } = require('../../utils/kategoriIds');
const { durasiKeMs } = require('../../config/env');

test('parsePositiveInt hanya menerima bilangan bulat positif', () => {
  assert.equal(v.parsePositiveInt('12'), 12);
  for (const x of ['0', '-1', '1.5', 'abc', '1; DROP TABLE x', '', null, undefined]) assert.equal(v.parsePositiveInt(x), null);
});

test('validasi telepon dan email', () => {
  assert.ok(v.isValidPhone('0812-3456-7890'));
  assert.ok(!v.isValidPhone('123'));
  assert.ok(v.isValidEmail('a@b.co'));
  assert.ok(!v.isValidEmail('a@b'));
});

test('tanggal kalender nyata dan tidak di masa lalu', () => {
  assert.ok(v.isValidCalendarDate('2028-02-29'));
  assert.ok(!v.isValidCalendarDate('2027-02-29'));
  assert.ok(!v.isNotPastDate('2020-01-01'));
});

test('escapeLike menetralkan karakter wildcard', () => {
  assert.equal(v.escapeLike('50%_off\\'), '50\\%\\_off\\\\');
});

test('parseKategoriIds menerima array, JSON, dan teks koma', () => {
  assert.deepEqual(parseKategoriIds([1, '2', 2]), [1, 2]);
  assert.deepEqual(parseKategoriIds('[3,4]'), [3, 4]);
  assert.deepEqual(parseKategoriIds('5, 6'), [5, 6]);
  assert.deepEqual(parseKategoriIds('[bukan json'), []);
});

test('durasiKeMs membaca satuan s/m/h/d dan menolak yang lain', () => {
  assert.equal(durasiKeMs('30m'), 1800000);
  assert.equal(durasiKeMs('12h'), 43200000);
  assert.equal(durasiKeMs('1 d'), 86400000);
  assert.equal(durasiKeMs('dua jam'), null);
});
