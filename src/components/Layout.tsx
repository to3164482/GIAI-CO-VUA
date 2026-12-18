import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Menu, X } from 'lucide-react';

const NAV = [
  { to: '/', label: 'Trang chủ' },
  { to: '/dang-ky', label: 'Đăng ký' },
  { to: '/tra-cuu', label: 'Tra cứu' },
  { to: '/danh-sach', label: 'Danh sách kỳ thủ' },
];

export function Header({ tournamentName }: { tournamentName: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-navy-800 bg-navy-950 text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-3">
          <img src="/4.png" alt="Logo" className="h-10 w-10 rounded-full bg-white p-1" />
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wide text-gold-400 md:text-base">
              {tournamentName || 'Giải Cờ Vua Học Sinh'}
            </p>
            <p className="hidden text-xs text-navy-300 sm:block">2026–2027</p>
          </div>
        </Link>
        <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Mở menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-navy-900 hover:text-gold-400">
              {item.label}
            </Link>
          ))}
          <Link to="/admin" className="ml-2 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-gold-400">
            <Crown size={16} /> Trang quản trị
          </Link>
        </nav>
      </div>
      {open && (
        <nav className="border-t border-navy-800 px-4 pb-3 md:hidden">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-navy-900">
              {item.label}
            </Link>
          ))}
          <Link
            to="/admin"
            onClick={() => setOpen(false)}
            className="px-3 py-2.5 rounded-lg text-sm font-semibold text-gold-400 inline-flex items-center gap-1.5"
          >
            <Crown size={16} />
            Trang quản trị
          </Link>
        </nav>
      )}
    </header>
  );
}

export function Footer({ contactName, contactEmail }: {
  contactName: string; contactEmail: string;
}) {
  return (
    <footer className="bg-navy-950 text-navy-200 mt-auto">
      <div className="mx-auto max-w-6xl px-4 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <img src="/4.png" alt="" className="h-10 w-10" />
            <span className="text-white font-bold">GIẢI CỜ VUA HỌC SINH 2026</span>
          </div>
          <p className="text-sm leading-relaxed text-navy-300">
            Sân chơi trí tuệ dành cho học sinh toàn quốc. Phát hiện và bồi dưỡng
            các tài năng cờ vua tương lai của Việt Nam.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Liên kết nhanh</h4>
          <ul className="space-y-2 text-sm">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="hover:text-gold-400 transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Thông tin liên hệ</h4>
          <ul className="space-y-2 text-sm">
            <li>{contactName}</li>
            <li>
              Email: <span className="text-gold-400 text-xs">{contactEmail}</span>
              <br /><br />
              <span className="text-xs"><span className="text-white">Facebook</span>: Giải cờ vua học sinh Báo Thiếu niên Tiền phong và Nhi đồng 2026 - 2027</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-800 py-4 text-center text-xs text-navy-400">
        © 2026 Ban Tổ chức Giải Cờ vua Học sinh.
      </div>
    </footer>
  );
}
