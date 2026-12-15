import { useState, useEffect } from 'react';
import api from '../api/client';

export function useKontakAdmin() {
  const [kontak, setKontak] = useState({
    phone: '0812-7100-2026',
    whatsapp: '6281271002026',
    email: 'admin@tukangin.id',
  });

  useEffect(() => {
    api.get('/kontak-admin')
      .then((res) => {
        if (res.data?.success && res.data.data) {
          setKontak(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  return kontak;
}
