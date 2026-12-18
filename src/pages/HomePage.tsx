import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, HelpCircle, ShieldCheck, Trophy, Users } from 'lucide-react';

export default function HomePage() {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const faq = [
    { q: 'Ai có thể đăng ký tham gia?', a: 'Học sinh thuộc các khối lớp được Ban Tổ chức quy định có thể đăng ký trực tuyến.' },
    { q: 'Mỗi lần đăng ký tối đa bao nhiêu kỳ thủ?', a: 'Mỗi phụ huynh hoặc đại diện có thể đăng ký tối đa 5 kỳ thủ trong một lượt.' },
    { q: 'Làm thế nào để tra cứu kết quả đăng ký?', a: 'Truy cập trang Tra cứu, nhập mã đăng ký và số điện thoại phụ huynh.' },
  ];
  return (
    <main>
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 opacity-20">
          <img src="/banner.webp" alt="" className="h-full w-full object-cover" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[1fr_420px] md:py-24">
          <div className="animate-fade-up">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-4 py-2 text-sm font-semibold text-gold-300">
              <Trophy size={17} /> Mùa giải 2026–2027
            </p>
            <h1 className="text-4xl font-black leading-tight md:text-6xl">GIẢI CỜ VUA HỌC SINH</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-navy-200">
              Sân chơi trí tuệ dành cho học sinh. Hãy đăng ký để đồng hành, rèn luyện tư duy và bứt phá bản thân.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/dang-ky" className="btn-primary">Đăng ký ngay</Link>
              <Link to="/danh-sach" className="btn-secondary border-navy-600 bg-navy-900 text-white">Xem danh sách</Link>
            </div>
          </div>
          <div className="card animate-fade-up bg-white p-6 text-navy-950">
            <p className="text-sm font-semibold text-navy-500">Số kỳ thủ đã ghi danh</p>
            <div className="mt-2 flex items-end gap-2">
              <strong className="text-5xl text-gold-600">479</strong>
              <span className="mb-2 text-navy-500">/ 1500</span>
            </div>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-navy-100">
              <div className="h-full w-[32%] rounded-full bg-gold-500" />
            </div>
            <p className="mt-3 text-sm text-navy-500">Còn lại 1021 chỗ</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: <Users />, title: 'Dành cho học sinh', text: 'Tạo cơ hội thi đấu và phát triển năng lực tư duy.' },
            { icon: <ShieldCheck />, title: 'Đăng ký minh bạch', text: 'Tra cứu thông tin bằng mã đăng ký và số điện thoại.' },
            { icon: <Calendar />, title: 'Mở đăng ký trực tuyến', text: 'Đăng ký nhanh chóng, thuận tiện và an toàn.' },
          ].map((item) => (
            <div key={item.title} className="card p-6">
              <div className="text-gold-600">{item.icon}</div>
              <h2 className="mt-4 text-lg font-bold">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-500">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="section-title text-center flex items-center justify-center gap-3"><HelpCircle size={26} className="text-gold-600" />Câu hỏi thường gặp</h2>
          <div className="mt-8 space-y-3">
            {faq.map((item, i) => {
              const key = String(i);
              const open = openKey === key;
              return (
                <div key={item.q} className="card overflow-hidden">
                  <button className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold" onClick={() => setOpenKey(open ? null : key)} aria-expanded={open}>
                    {item.q}<ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && <p className="border-t border-navy-100 px-5 py-4 text-sm leading-relaxed text-navy-600">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
