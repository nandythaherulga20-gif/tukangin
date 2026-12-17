// Kebijakan kata sandi tunggal untuk pendaftaran, penggantian, dan akun buatan admin (kontrak fitur 04).
const MIN = 8;
const MAKS = 128;
// Dasar kata yang terlalu umum. Angka/simbol di ujung dibuang sebelum dibandingkan,
// sehingga "Password2026" tetap ditolak.
const KATA_UMUM = new Set([
  'password', 'passw0rd', 'qwerty', 'qwertyuiop', 'abcdef', 'abc', 'admin', 'administrator', 'welcome', 'letmein',
  'iloveyou', 'monkey', 'dragon', 'master', 'login', 'tukangin', 'tukang', 'indonesia', 'bismillah', 'rahasia',
  'sandi', 'katasandi', 'lampung', 'bandarlampung', 'sayang', 'sayangku', 'bangunan', 'rumah', 'test', 'demo',
]);

function periksaPassword(password, { email = '', nama = '' } = {}) {
  const pw = String(password ?? '');
  const masalah = [];
  if (pw.length < MIN) masalah.push(`minimal ${MIN} karakter`);
  if (pw.length > MAKS) masalah.push(`maksimal ${MAKS} karakter`);
  if (!/[A-Za-z]/.test(pw)) masalah.push('harus memuat huruf');
  if (!/\d/.test(pw)) masalah.push('harus memuat angka');
  const dasar = pw.toLowerCase().replace(/[^a-z]+$/g, '').replace(/^[^a-z]+/g, '');
  const polos = pw.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (KATA_UMUM.has(dasar) || /^(\d)\1+$/.test(polos) || '0123456789012'.includes(polos) || 'qwertyuiop'.includes(polos)) {
    masalah.push('terlalu umum atau mudah ditebak');
  }
  const bagianEmail = String(email).split('@')[0].toLowerCase();
  if (bagianEmail.length >= 4 && pw.toLowerCase().includes(bagianEmail)) masalah.push('tidak boleh memuat bagian dari email');
  const kataNama = String(nama).toLowerCase().split(/\s+/).filter((k) => k.length >= 4);
  if (kataNama.some((k) => pw.toLowerCase().includes(k))) masalah.push('tidak boleh memuat nama Anda');
  return masalah;
}

// Mengembalikan teks pesan siap kirim, atau null bila kata sandi memenuhi kebijakan.
function pesanPassword(password, konteks) {
  const masalah = periksaPassword(password, konteks);
  return masalah.length ? `Password tidak memenuhi kebijakan: ${masalah.join(', ')}` : null;
}

module.exports = { periksaPassword, pesanPassword, MIN, MAKS };
