import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Loader2, LogOut, Settings, Trash2, Users } from 'lucide-react';
import { deleteRegistration, listRegistrations, updateRegistration } from '@/lib/api';
import { useConfig } from '@/lib/useConfig';
import { useToast } from '@/components/Toast';
import { type Registration } from '@/lib/models';
import { exportExcel, exportPdf } from '@/lib/exporters';
import AdminConfigForm from './AdminConfigForm';

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch('/api/tournament', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'session' }) })
      .then((response) => response.json())
      .then((result) => setAuthenticated(Boolean(result.data)))
      .catch(() => setAuthenticated(false));
  }, []);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/tournament', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op: 'login', p: { email, password } }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'login-failed');
      setAuthenticated(true);
      toast('success', 'Đăng nhập thành công');
    } catch {
      toast('error', 'Email hoặc mật khẩu không đúng');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await fetch('/api/tournament', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'logout' }) });
    setAuthenticated(false);
  };

  if (authenticated === null) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-gold-500" /></div>;
  if (!authenticated) return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold">Đăng nhập quản trị</h1>
        <p className="mt-1 text-sm text-navy-500">Chỉ dành cho Ban Tổ chức</p>
        <form onSubmit={login} className="mt-6 space-y-4">
          <div><label className="label">Email</label><input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div><label className="label">Mật khẩu</label><input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Đang đăng nhập...' : 'Đăng nhập'}</button>
        </form>
        <Link to="/" className="mt-4 block text-center text-sm text-navy-400">← Về trang chủ</Link>
      </div>
    </div>
  );

  return <Dashboard onLogout={logout} />;
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [regs, setRegs] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'registrations' | 'config'>('registrations');
  const { config, refresh } = useConfig();
  const toast = useToast();

  const load = () => {
    setLoading(true);
    listRegistrations().then(setRegs).catch(() => setRegs([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const byBoard = useMemo(() => regs.reduce<Record<string, number>>((result, row) => {
    result[row.board_group] = (result[row.board_group] || 0) + 1;
    return result;
  }, {}), [regs]);

  const remove = async (row: Registration) => {
    if (!window.confirm(`Xóa đăng ký ${row.full_name}?`)) return;
    try {
      await deleteRegistration(row.id);
      toast('success', 'Đã xóa đăng ký');
      load();
    } catch {
      toast('error', 'Không thể xóa đăng ký');
    }
  };

  const approve = async (row: Registration) => {
    try {
      await updateRegistration(row.id, { status: 'approved' });
      toast('success', 'Đã duyệt đăng ký');
      load();
    } catch {
      toast('error', 'Không thể cập nhật');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-sm text-navy-500">Khu vực quản trị</p><h1 className="text-3xl font-extrabold">Bảng điều khiển</h1></div>
        <button className="btn-secondary text-sm" onClick={onLogout}><LogOut size={16} /> Đăng xuất</button>
      </div>
      <div className="mt-8 flex gap-2 border-b border-navy-100">
        <button className={`px-4 py-3 text-sm font-bold ${tab === 'registrations' ? 'border-b-2 border-gold-500 text-navy-950' : 'text-navy-400'}`} onClick={() => setTab('registrations')}><Users size={16} className="mr-1 inline" />Đăng ký</button>
        <button className={`px-4 py-3 text-sm font-bold ${tab === 'config' ? 'border-b-2 border-gold-500 text-navy-950' : 'text-navy-400'}`} onClick={() => setTab('config')}><Settings size={16} className="mr-1 inline" />Cấu hình</button>
      </div>
      {tab === 'config' ? (
        <div className="mt-6" key={config?.name || 'config'}>{config ? <AdminConfigForm config={config} /> : <p className="text-navy-500">Đang tải cấu hình...</p>}</div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5"><p className="text-sm text-navy-500">Tổng đăng ký</p><p className="mt-1 text-3xl font-extrabold">{regs.length}</p></div>
            <div className="card p-5"><p className="text-sm text-navy-500">Chờ duyệt</p><p className="mt-1 text-3xl font-extrabold">{regs.filter((row) => row.status === 'pending').length}</p></div>
            <div className="card p-5"><p className="text-sm text-navy-500">Bảng thi đấu</p><p className="mt-1 text-3xl font-extrabold">{Object.keys(byBoard).length}</p></div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn-secondary text-sm" onClick={() => exportExcel(regs)}><Download size={16} /> Xuất Excel</button>
            <button className="btn-secondary text-sm" onClick={() => exportPdf(regs, config)}><Download size={16} /> Xuất PDF</button>
            <button className="btn-secondary text-sm" onClick={() => refresh()}>Tải cấu hình</button>
          </div>
          {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin" /></div> : (
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-navy-950 text-left text-white"><th className="px-4 py-3">Mã</th><th className="px-4 py-3">Họ và tên</th><th className="px-4 py-3">Trường</th><th className="px-4 py-3">Trạng thái</th><th className="px-4 py-3 text-right">Thao tác</th></tr></thead>
                <tbody className="divide-y divide-navy-100">
                  {regs.map((row) => <tr key={row.id}>
                    <td className="px-4 py-3 font-mono font-bold">{row.code}</td><td className="px-4 py-3">{row.full_name}</td><td className="px-4 py-3">{row.school}</td><td className="px-4 py-3">{row.status}</td>
                    <td className="px-4 py-3 text-right"><button className="mr-2 text-emerald-600" onClick={() => approve(row)}>Duyệt</button><button className="text-red-600" title="Xóa" onClick={() => remove(row)}><Trash2 size={16} /></button></td>
                  </tr>)}
                  {regs.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-navy-400">Chưa có đăng ký nào.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
