// Satu kolom formulir berlabel. `as` dapat 'input' (bawaan), 'textarea', atau 'select' (isi lewat children).
export default function Field({ label, nilai, onUbah, as: Tag = 'input', tipe = 'text', bantuan, children, ...sisa }) {
  const atribut = Tag === 'input' ? { type: tipe } : {};
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <Tag className="form-control" value={nilai} onChange={(e) => onUbah(e.target.value)} {...atribut} {...sisa}>
        {children}
      </Tag>
      {bantuan && <div className="text-muted" style={{ fontSize: '0.82rem', marginTop: 4 }}>{bantuan}</div>}
    </div>
  );
}
