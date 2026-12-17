// Dialog sederhana: klik latar menutup, isi dikirim sebagai children.
export default function Modal({ judul, onTutup, children, lebar = 480 }) {
  return (
    <div className="modal-backdrop" onClick={onTutup}>
      <div className="modal-box" style={{ maxWidth: lebar, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        {judul && <h3 style={{ marginBottom: 12 }}>{judul}</h3>}
        {children}
      </div>
    </div>
  );
}
