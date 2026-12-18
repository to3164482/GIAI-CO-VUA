import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import { formatDate, REG_STATUS_LABEL, REG_STATUS_STYLE, type Registration } from '@/lib/models';
import { lookupRegistration } from '@/lib/api';
import { useToast } from '@/components/Toast';

export default function LookupPage() {
  const [params] = useSearchParams();
  const toast = useToast();
  const [code, setCode] = useState(params.get('code') ?? '');
  const [phone, setPhone] = useState('');
  const [reg, setReg] = useState<Registration | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const lookup = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!code.trim() || !phone.trim()) { toast('error', 'Vui lòng nhập mã đăng ký và số điện thoại phụ huynh'); return; }
    setLoading(true); setNotFound(false);
    try { const data = await lookupRegistration(code.trim(), phone.trim()); setReg(data); setNotFound(!data); }
    catch { setReg(null); setNotFound(true); }
    finally { setLoading(false); }
  };
  return <div className="mx-auto max-w-2xl px-4 py-12">
    <h1 className="text-3xl font-extrabold text-navy-950">Tra cứu đăng ký</h1>
    <p className="mt-2 text-navy-500">Nhập mã đăng ký và số điện thoại phụ huynh để xem thông tin đăng ký. Thông tin cá nhân chỉ hiển thị cho đúng cặp mã + số điện thoại.</p>
    <form onSubmit={lookup} className="card mt-8 p-6 space-y-4">
      <div><label className="label" htmlFor="code">Mã đăng ký *</label><input id="code" className="input font-mono" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="Mã đăng ký" /></div>
      <div><label className="label" htmlFor="phone">Số điện thoại phụ huynh *</label><input id="phone" type="tel" className="input" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="0912 345 678" /></div>
      {notFound && <p className="text-sm font-semibold text-red-600">Không tìm thấy đăng ký phù hợp. Vui lòng kiểm tra lại mã và số điện thoại.</p>}
      <button type="submit" className="btn-primary w-full" disabled={loading}>{loading ? <Loader2 size={18} className="animate-spin"/> : <Search size={18}/>} Tra cứu</button>
    </form>
    {reg && <div className="card mt-6 p-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold text-navy-900 text-xl">{reg.full_name}</p><p className="text-sm text-navy-500">Mã: <span className="font-mono font-bold text-navy-900">{reg.code}</span></p></div><span className={`badge ${REG_STATUS_STYLE[reg.status]}`}>{REG_STATUS_LABEL[reg.status]}</span></div>
      <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
        <Row label="Ngày sinh" value={formatDate(reg.dob)}/><Row label="Giới tính" value={reg.gender}/><Row label="Trường học" value={reg.school}/><Row label="Lớp" value={reg.grade}/><Row label="Tỉnh/Thành phố" value={reg.province}/><Row label="Câu lạc bộ" value={reg.club || '(không)'}/><Row label="Nội dung thi đấu" value={reg.section}/><Row label="Bảng thi đấu" value={reg.board_group}/><Row label="Ngày đăng ký" value={formatDate(reg.created_at)}/>
        {reg.admin_notes && <Row label="Ghi chú của BTC" value={reg.admin_notes}/>}
      </dl>
      <p className="mt-4 text-xs text-navy-400">Vì lý do bảo mật, trang này không hiển thị đầy đủ thông tin liên hệ và địa chỉ.</p>
    </div>}
  </div>;
}
function Row({label,value}:{label:string;value:string}) { return <div><dt className="text-navy-500">{label}</dt><dd className="font-semibold text-navy-900">{value}</dd></div>; }


