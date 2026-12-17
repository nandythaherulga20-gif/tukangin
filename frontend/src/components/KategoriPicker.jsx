// Pilihan kategori keahlian berupa kotak centang. `nilai` = array id (angka) yang terpilih.
export default function KategoriPicker({ kategori, nilai, onUbah }) {
  const toggle = (id) => onUbah(nilai.includes(id) ? nilai.filter((x) => x !== id) : [...nilai, id]);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
      {kategori.map((k) => {
        const aktif = nilai.includes(Number(k.id));
        return (
          <label key={k.id} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, cursor: 'pointer',
            border: aktif ? '1.5px solid var(--navy)' : '1px solid var(--border)', background: aktif ? '#EFF6FF' : '#F8FAFC',
            fontSize: '0.9rem', fontWeight: 600,
          }}>
            <input type="checkbox" checked={aktif} onChange={() => toggle(Number(k.id))} />
            <span>{k.nama}</span>
          </label>
        );
      })}
    </div>
  );
}
