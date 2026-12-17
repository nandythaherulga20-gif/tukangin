// Menampilkan pesan sukses dan/atau galat dari useNotice.
export default function Notice({ msg, err, style }) {
  return (
    <>
      {msg && <div className="alert alert-success" style={style}>{msg}</div>}
      {err && <div className="alert alert-error" style={style}>{err}</div>}
    </>
  );
}
