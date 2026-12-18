import { useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { readRoster, readRosterCount } from '@/lib/api';
import { type RosterRow } from '@/lib/models';

const PAGE_SIZE = 50;

export default function RosterPage() {
  const [rows, setRows] = useState<RosterRow[]>([]);
  const [count, setCount] = useState(0);
  const [q, setQ] = useState('');
  const [board, setBoard] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([readRoster(board, PAGE_SIZE * (page + 1), 0), readRosterCount()])
      .then(([data, total]) => { if (alive) { setRows(data); setCount(total); } })
      .catch(() => { if (alive) setError('Không thể tải danh sách kỳ thủ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [board, page]);

  const filtered = rows.filter((row) =>
    `${row.full_name} ${row.school}`.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const boards = [...new Set(rows.map((row) => row.board_group))].filter(Boolean).sort();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold">Danh sách kỳ thủ</h1><p className="mt-2 text-navy-500">Tổng số {count} kỳ thủ đã đăng ký</p></div>
        <div className="flex flex-wrap gap-3">
          <div className="relative"><Search size={17} className="absolute left-3 top-3 text-navy-400" /><input className="input pl-9" placeholder="Tìm tên hoặc trường..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className="input w-36" value={board} onChange={(e) => { setBoard(e.target.value); setPage(0); }}><option value="">Tất cả bảng</option>{boards.map((group) => <option key={group} value={group}>{group}</option>)}</select>
        </div>
      </div>
      {error && <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      <div className="card mt-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-navy-950 text-left text-white"><th className="px-4 py-3">#</th><th className="px-4 py-3">Họ và tên</th><th className="px-4 py-3">Trường</th><th className="px-4 py-3">Bảng</th><th className="px-4 py-3">Nội dung</th></tr></thead>
            <tbody className="divide-y divide-navy-100">
              {filtered.map((row, index) => <tr key={`${row.code}-${index}`} className="hover:bg-navy-50"><td className="px-4 py-3 text-navy-400">{index + 1}</td><td className="px-4 py-3 font-semibold">{row.full_name}</td><td className="px-4 py-3 text-navy-600">{row.school}</td><td className="px-4 py-3"><span className="badge bg-navy-100 text-navy-700">{row.board_group}</span></td><td className="px-4 py-3 text-navy-600">{row.section}</td></tr>)}
              {!loading && filtered.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-navy-400">Chưa có kỳ thủ nào phù hợp.</td></tr>}
            </tbody>
          </table>
        </div>
        {rows.length >= PAGE_SIZE * (page + 1) && <div className="border-t border-navy-100 px-4 py-3 text-center"><button className="btn-secondary text-sm" disabled={loading} onClick={() => setPage((value) => value + 1)}>{loading ? <Loader2 size={16} className="animate-spin" /> : null}{loading ? 'Đang tải...' : 'Hiển thị thêm'}</button></div>}
      </div>
    </div>
  );
}
