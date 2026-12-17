import { useState, useCallback } from 'react';

// Pesan sukses/galat untuk satu halaman. `gagal` mengambil pesan dari respons API bila ada.
export function useNotice() {
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const bersih = useCallback(() => { setMsg(''); setErr(''); }, []);
  const ok = useCallback((m) => { setErr(''); setMsg(m); }, []);
  const gagal = useCallback((e, cadangan = 'Terjadi kesalahan') => { setMsg(''); setErr(e?.response?.data?.message || cadangan); }, []);
  return { msg, err, bersih, ok, gagal };
}
