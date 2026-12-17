import { useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import Field from '../../components/Field';

const OPSI = [[5, '★★★★★ (5 - Sangat Baik)'], [4, '★★★★☆ (4 - Baik)'], [3, '★★★☆☆ (3 - Cukup)'], [2, '★★☆☆☆ (2 - Kurang)'], [1, '★☆☆☆☆ (1 - Buruk)']];

export default function ReviewModal({ pesanan, onTutup, onSukses, onGagal }) {
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState('');
  const [kirim, setKirim] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setKirim(true);
    try {
      await api.post('/ulasan', { pesanan_id: pesanan.id, rating: Number(rating), komentar });
      onSukses();
    } catch (err) {
      onGagal(err);
    } finally {
      setKirim(false);
    }
  };

  return (
    <Modal judul="Beri Rating & Ulasan" onTutup={onTutup}>
      <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: 16 }}>
        Untuk <strong>{pesanan.tukang_nama}</strong> (Pesanan #{pesanan.id})
      </p>
      <form onSubmit={submit}>
        <Field as="select" label="Rating (1 - 5 Bintang)" nilai={rating} onUbah={setRating}>
          {OPSI.map(([n, t]) => <option key={n} value={n}>{t}</option>)}
        </Field>
        <Field as="textarea" rows="3" label="Ulasan / Komentar" nilai={komentar} onUbah={setKomentar} required placeholder="Bagaimana hasil pekerjaan tukang ini?" />
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={onTutup}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={kirim}>{kirim ? 'Menyimpan...' : 'Kirim Ulasan'}</button>
        </div>
      </form>
    </Modal>
  );
}
