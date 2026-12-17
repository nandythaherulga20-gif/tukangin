import { useState, useEffect, useCallback } from 'react';
import api from '../api/client';

// Mengambil data GET dan menyediakan `muatUlang`. `url` null = jangan ambil.
export function useApi(url, bawaan = null) {
  const [data, setData] = useState(bawaan);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState('');

  const muat = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    try {
      const res = await api.get(url);
      setData(res.data.data ?? res.data);
      setError('');
    } catch (e) {
      setError(e.response?.data?.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => { muat(); }, [muat]);
  return { data, loading, error, muatUlang: muat };
}
