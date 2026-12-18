import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { type TournamentConfig } from '@/lib/models';
import { updateConfig } from '@/lib/api';
import { useToast } from '@/components/Toast';

export default function AdminConfigForm({ config }: { config: TournamentConfig }) {
  const toast = useToast();
  const [form, setForm] = useState<TournamentConfig>(config);
  const [groups, setGroups] = useState(config.groups);
  const [saving, setSaving] = useState(false);
  const update = (patch: Partial<TournamentConfig>) => setForm((value) => ({ ...value, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      await updateConfig({ ...form, groups });
      toast('success', 'Đã lưu cấu hình');
    } catch {
      toast('error', 'Không thể lưu cấu hình');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h3 className="mb-4 font-bold">Thông tin chung</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Tên giải</label><input className="input" value={form.name} onChange={(e) => update({ name: e.target.value })} /></div>
          <div><label className="label">Sức chứa tối đa</label><input className="input" type="number" value={form.max_players} onChange={(e) => update({ max_players: Number(e.target.value) })} /></div>
          <div><label className="label">Số kỳ thủ khởi tạo</label><input className="input" type="number" value={form.virtual_registered} onChange={(e) => update({ virtual_registered: Number(e.target.value) })} /></div>
          <label className="flex items-center gap-3 sm:col-span-2"><input type="checkbox" checked={form.registration_open} onChange={(e) => update({ registration_open: e.target.checked })} /><span className="text-sm font-semibold">Cho phép đăng ký</span></label>
        </div>
      </section>
      <section className="card p-6">
        <h3 className="mb-4 font-bold">Nhóm khối lớp</h3>
        <div className="space-y-3">
          {groups.map((group, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[80px_1fr_90px_90px_40px] items-center">
              <input className="input text-sm font-bold" value={group.code} onChange={(e) => setGroups((items) => items.map((item, i) => i === index ? { ...item, code: e.target.value } : item))} />
              <input className="input text-sm" value={group.label} onChange={(e) => setGroups((items) => items.map((item, i) => i === index ? { ...item, label: e.target.value } : item))} />
              <input className="input text-sm" type="number" value={group.min_grade} onChange={(e) => setGroups((items) => items.map((item, i) => i === index ? { ...item, min_grade: Number(e.target.value) } : item))} />
              <input className="input text-sm" type="number" value={group.max_grade} onChange={(e) => setGroups((items) => items.map((item, i) => i === index ? { ...item, max_grade: Number(e.target.value) } : item))} />
              <button type="button" className="rounded-lg p-2 text-red-500" onClick={() => setGroups((items) => items.filter((_, i) => i !== index))}>×</button>
            </div>
          ))}
        </div>
        <button type="button" className="btn-secondary mt-3 text-sm" onClick={() => setGroups((items) => [...items, { code: `N${items.length + 1}`, label: '', min_grade: 1, max_grade: 1 }])}>+ Thêm nhóm</button>
      </section>
      <section className="card p-6">
        <h3 className="mb-4 font-bold">Điều lệ giải đấu</h3>
        <textarea className="input min-h-[220px] font-mono text-xs" value={form.rules} onChange={(e) => update({ rules: e.target.value })} />
      </section>
      <section className="card p-6">
        <h3 className="mb-4 font-bold">Thông tin liên hệ</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Tên đơn vị liên hệ</label><input className="input" value={form.contact_name} onChange={(e) => update({ contact_name: e.target.value })} /></div>
          <div><label className="label">Điện thoại</label><input className="input" value={form.contact_phone} onChange={(e) => update({ contact_phone: e.target.value })} /></div>
          <div><label className="label">Email</label><input className="input" type="email" value={form.contact_email} onChange={(e) => update({ contact_email: e.target.value })} /></div>
        </div>
      </section>
      <div className="flex justify-end"><button className="btn-primary" onClick={save} disabled={saving}>{saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}Lưu cấu hình</button></div>
    </div>
  );
}
