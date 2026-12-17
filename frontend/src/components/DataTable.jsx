// Tabel generik. kolom: [{ judul, render: (baris) => node }]
export default function DataTable({ kolom, baris, kosong = 'Belum ada data.', kunci = 'id' }) {
  if (!baris || baris.length === 0) return <div className="card text-muted">{kosong}</div>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{kolom.map((k) => <th key={k.judul}>{k.judul}</th>)}</tr></thead>
        <tbody>
          {baris.map((b, i) => (
            <tr key={b[kunci] ?? i}>{kolom.map((k) => <td key={k.judul}>{k.render(b)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
