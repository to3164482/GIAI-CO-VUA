import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, Printer } from 'lucide-react';
import { useConfig } from '@/lib/useConfig';
import { useToast } from '@/components/Toast';
import { checkDuplicate } from '@/lib/api';

interface ChildForm {
  full_name: string;
  gender: string;
  dob: string;
  section: string;
  board_group: string;
  grade: string;
  province: string;
  school: string;
  club: string;
}

const emptyChild = (): ChildForm => ({
  full_name: '', gender: 'Nam', dob: '', section: 'Bảng Phong trào',
  board_group: 'N1', grade: 'Lớp 1', province: '', school: '', club: '',
});

export default function RegisterPage() {
  const { config } = useConfig();
  const toast = useToast();
  const [children, setChildren] = useState<ChildForm[]>([emptyChild()]);
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ code: string; name: string }[] | null>(null);

  const updateChild = (index: number, key: keyof ChildForm, value: string) => {
    setChildren((rows) => rows.map((row, i) => i === index ? { ...row, [key]: value } : row));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!config?.registration_open) {
      toast('error', 'Hiện chưa mở đăng ký');
      return;
    }
    if (!parentName.trim() || !parentPhone.trim() || !agreed) {
      toast('error', 'Vui lòng nhập đầy đủ thông tin và xác nhận');
      return;
    }
    if (children.some((child) => !child.full_name.trim() || !child.dob || !child.school.trim() || !child.province.trim())) {
      toast('error', 'Vui lòng nhập đầy đủ thông tin kỳ thủ');
      return;
    }
    setLoading(true);
    try {
      for (const child of children) {
        if (await checkDuplicate(parentPhone.trim(), child.dob)) {
          toast('error', `Kỳ thủ ${child.full_name} đã được đăng ký trước đây`);
          setLoading(false);
          return;
        }
      }
      const response = await fetch('/api/tournament', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op: 'register', p: { children, parent_name: parentName.trim(), parent_phone: parentPhone.trim(), agreed } }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'register-failed');
      setSuccess(result.data);
    } catch (error) {
      toast('error', error instanceof Error && error.message === 'closed' ? 'Hiện chưa mở đăng ký' : 'Không thể đăng ký, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  if (success) return <SuccessView registrations={success} />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-extrabold">Đăng ký tham gia giải</h1>
      <p className="mt-2 text-navy-500">Tối đa 5 kỳ thủ trong mỗi lần đăng ký.</p>
      <form onSubmit={submit} className="mt-8 space-y-6">
        <section className="card p-6">
          <h2 className="font-bold">Thông tin phụ huynh / đại diện</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className="label">Họ và tên *</label><input className="input" value={parentName} onChange={(e) => setParentName(e.target.value)} required /></div>
            <div><label className="label">Số điện thoại *</label><input className="input" type="tel" value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} required /></div>
          </div>
        </section>
        {children.map((child, index) => (
          <section className="card p-6" key={index}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">Kỳ thủ {index + 1}</h2>
              {children.length > 1 && <button type="button" className="text-sm text-red-600" onClick={() => setChildren((rows) => rows.filter((_, i) => i !== index))}>Xóa</button>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label">Họ và tên *</label><input className="input" value={child.full_name} onChange={(e) => updateChild(index, 'full_name', e.target.value)} required /></div>
              <div><label className="label">Ngày sinh *</label><input className="input" type="date" value={child.dob} onChange={(e) => updateChild(index, 'dob', e.target.value)} required /></div>
              <div><label className="label">Giới tính</label><select className="input" value={child.gender} onChange={(e) => updateChild(index, 'gender', e.target.value)}><option>Nam</option><option>Nữ</option></select></div>
              <div><label className="label">Trường *</label><input className="input" value={child.school} onChange={(e) => updateChild(index, 'school', e.target.value)} required /></div>
              <div><label className="label">Tỉnh/Thành phố *</label><input className="input" value={child.province} onChange={(e) => updateChild(index, 'province', e.target.value)} required /></div>
              <div><label className="label">Lớp</label><input className="input" value={child.grade} onChange={(e) => updateChild(index, 'grade', e.target.value)} /></div>
              <div><label className="label">Bảng thi đấu</label><select className="input" value={child.board_group} onChange={(e) => updateChild(index, 'board_group', e.target.value)}>{config?.groups?.map((g) => <option key={g.code} value={g.code}>{g.label}</option>)}</select></div>
              <div><label className="label">Nội dung</label><input className="input" value={child.section} onChange={(e) => updateChild(index, 'section', e.target.value)} /></div>
              <div><label className="label">Câu lạc bộ</label><input className="input" value={child.club} onChange={(e) => updateChild(index, 'club', e.target.value)} /></div>
            </div>
          </section>
        ))}
        {children.length < 5 && <button type="button" className="btn-secondary" onClick={() => setChildren((rows) => [...rows, emptyChild()])}>+ Thêm kỳ thủ</button>}
        <label className="flex gap-3 text-sm text-navy-600"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required /><span>Tôi xác nhận các thông tin trên là chính xác.</span></label>
        <button className="btn-primary w-full" disabled={loading || !config?.registration_open}>{loading ? <Loader2 className="animate-spin" size={18} /> : null}{loading ? 'Đang đăng ký...' : 'Hoàn tất đăng ký'}</button>
      </form>
    </div>
  );
}

function SuccessView({ registrations }: { registrations: { code: string; name: string }[] }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="card p-8 text-center print-area">
        <CheckCircle2 size={64} className="mx-auto text-emerald-500" />
        <h1 className="mt-4 text-3xl font-extrabold">Đăng ký thành công!</h1>
        <p className="mt-2 text-navy-500">Đã ghi danh {registrations.length} kỳ thủ.</p>
        <div className="mt-6 space-y-3">{registrations.map((item) => <div key={item.code} className="rounded-xl bg-navy-950 p-4 text-left text-white"><p className="text-sm text-navy-300">{item.name}</p><p className="mt-1 font-mono text-xl font-bold text-gold-400">{item.code}</p></div>)}</div>
        <div className="mt-8 flex flex-wrap justify-center gap-3 no-print">
          <button className="btn-secondary" onClick={() => window.print()}><Printer size={18} /> In phiếu xác nhận</button>
          <Link to="/tra-cuu" className="btn-primary">Tra cứu đăng ký</Link>
        </div>
      </div>
    </div>
  );
}
