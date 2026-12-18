import { useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import {
  Trophy, Users, Mail, Medal, Award, ChevronDown, FileText,
  MonitorPlay, MapPinned, Layers3, Timer, HeartHandshake, MessageCircle,
  HelpCircle, ScrollText, Backpack, UserCheck,
} from 'lucide-react';
import { readRosterCountFn } from '@/lib/tournament.functions';
import { resolveBanner } from '@/lib/media';
import { useConfig } from '@/lib/useConfig';

export const Route = createFileRoute('/')({
  loader: async () => ({
    // The badge falls back to a welcome line when the count cannot be read.
    registered: await readRosterCountFn().catch(() => null),
  }),
  head: () => ({
    meta: [
      { title: "Giải Cờ vua Học sinh 2026–2027 · Báo Thiếu niên Tiền phong và Nhi đồng" },
      { name: "description", content: "Trang đăng ký chính thức Giải Cờ vua Học sinh năm học 2026–2027 dành cho học sinh toàn quốc. Đăng ký trực tuyến, tra cứu nhanh." },
      { property: "og:title", content: "Giải Cờ vua Học sinh 2026–2027 · Báo Thiếu niên Tiền phong và Nhi đồng" },
      { property: "og:description", content: "Trang đăng ký chính thức Giải Cờ vua Học sinh năm học 2026–2027 dành cho học sinh toàn quốc. Đăng ký trực tuyến, tra cứu nhanh." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
  errorComponent: () => (
    <p className="mx-auto max-w-2xl px-4 py-20 text-center text-navy-500">
      Không thể tải trang. Vui lòng thử lại sau.
    </p>
  ),
  notFoundComponent: () => (
    <p className="mx-auto max-w-2xl px-4 py-20 text-center text-navy-500">Không tìm thấy trang.</p>
  ),
});

function HomePage() {
  const { config } = useConfig();
  const { registered } = Route.useLoaderData();
  const [rulesOpen, setRulesOpen] = useState(false);


  if (!config) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-gold-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950">
        <img
          src={resolveBanner(config.banner_url)}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-linear-to-b from-navy-950/70 via-navy-950/60 to-navy-950" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-24 flex flex-col items-center text-center">
          <span className="animate-fade-in inline-flex items-center gap-2 rounded-full border border-gold-500/50 bg-navy-900/60 px-4 py-1.5 text-sm font-semibold text-gold-400 backdrop-blur-sm">
            <Trophy size={16} />
            CHÍNH THỨC MỞ ĐĂNG KÝ
          </span>
          <h1 className="animate-fade-up mt-6 max-w-5xl text-3xl md:text-5xl font-extrabold text-white leading-tight">
            <span style={{ textAlign: 'center', fontSize: '48px' }}>
              GIẢI CỜ VUA HỌC SINH<br />
            </span><br />
            <span className="text-gold-400">
              BÁO THIẾU NIÊN TIỀN PHONG<br /><br />&nbsp;VÀ NHI ĐỒNG
            </span>
          </h1>
          <p className="animate-fade-up mt-4 text-lg md:text-2xl font-bold text-white">
            NĂM HỌC 2026–2027
          </p>
          <p className="animate-fade-up mt-3 max-w-2xl text-navy-100 md:text-lg leading-relaxed">
            Sân chơi trí tuệ – Khẳng định bản lĩnh – Chinh phục vinh quang!
          </p>
          <div className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/dang-ky" className="btn-primary text-lg px-8 py-4">
              ĐĂNG KÝ THAM GIA NGAY
            </Link>
            <Link to="/tra-cuu" className="btn-secondary bg-transparent! text-white! border-navy-400! hover:border-gold-400!">
              Tra cứu đăng ký
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <p className="inline-flex items-center gap-2 rounded-full bg-gold-500/10 border border-gold-500/30 px-5 py-2 text-gold-300 font-semibold">
              <Users size={18} />
              {registered !== null ? <><span className="tabular-nums text-lg">{registered + (config.virtual_registered ?? 0)}</span> kỳ thủ đã đăng ký</> : 'Chào đón các kỳ thủ nhí trên toàn quốc'}
            </p>
          </div>
        </div>
      </section>

      <CompetitionInfoSection />

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-3xl bg-navy-950 px-6 py-10 text-center shadow-xl md:px-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-400">Cơ cấu giải thưởng hấp dẫn</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-extrabold text-white">164 giải thưởng · Tổng giá trị lên đến 100.000.000 đồng</h2>
          <p className="mx-auto mt-4 max-w-2xl text-navy-200 leading-relaxed">
            Hệ thống giải thưởng được phân chia theo nhóm khối lớp và giới tính, tạo động lực để mỗi kỳ thủ nhí tự tin thể hiện tài năng.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <PrizeHighlight icon={<Trophy size={32} />} title="Cúp danh dự" />
            <PrizeHighlight icon={<Medal size={32} />} title="Huy chương" />
            <PrizeHighlight icon={<Award size={32} />} title="Giấy chứng nhận & quà tặng" />
          </div>
        </div>
      </section>

      {/* Rules */}
      <section id="dieu-le" className="bg-white border-y border-navy-100">
        <div className="mx-auto max-w-4xl px-4 py-16">
          <h2 className="section-title text-center">Điều lệ giải đấu</h2>
          <div className="card mt-8 overflow-hidden">
            <button
              className="w-full flex items-center justify-between px-6 py-4 font-semibold text-navy-900 hover:bg-navy-50 transition-colors"
              onClick={() => setRulesOpen((o) => !o)}
            >
              <span className="flex items-center gap-2">
                <FileText size={20} className="text-gold-600" />
                Xem toàn bộ điều lệ và quy định thi đấu
              </span>
              <ChevronDown size={20} className={`transition-transform ${rulesOpen ? 'rotate-180' : ''}`} />
            </button>
            {rulesOpen && (
              <div className="px-6 pb-6 border-t border-navy-100 pt-5 animate-fade-in">
                <pre className="whitespace-pre-wrap font-sans text-sm text-navy-700 leading-relaxed">
                  {config.rules}
                </pre>
              </div>
            )}
          </div>
        </div>
      </section>

      <FaqSection />

      {/* Contact */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="card overflow-hidden">
          <div className="bg-navy-950 px-6 py-8 text-center">
            <MessageCircle size={30} className="mx-auto text-gold-400" />
            <h2 className="mt-3 text-2xl md:text-3xl font-bold text-white">ĐĂNG KÝ THAM GIA NGAY!</h2>
            <p className="text-navy-300 mt-2 text-sm leading-relaxed">Quý phụ huynh vui lòng nhắn tin trực tiếp cho Fanpage để được tư vấn thông tin đăng ký và hướng dẫn các bước tham gia giải đấu.</p>
          </div>
          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-navy-100">
            <ContactItem
              icon={<Users size={22} className="text-gold-600" />}
              title="Ban Tổ chức"
              value={config.contact_name}
            />
            <ContactItem
              icon={<Mail size={22} className="text-gold-600" />}
              title="Email"
              value={config.contact_email}
              href={`mailto:${config.contact_email}`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function CompetitionInfoSection() {
  const groups = [
    'Nhóm 1: Khối Mẫu giáo – Lớp 1',
    'Nhóm 2: Lớp 2 – Lớp 3',
    'Nhóm 3: Lớp 4 – Lớp 5',
    'Nhóm 4: Lớp 6 – Lớp 7',
    'Nhóm 5: Lớp 8 – Lớp 9',
  ];

  return (
    <section id="thong-tin" className="mx-auto max-w-6xl px-4 py-14 md:py-16">
      <h2 className="section-title text-center">THÔNG TIN CHI TIẾT GIẢI ĐẤU</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-navy-500 leading-relaxed">
        Một mùa giải mới mang đến cơ hội để các kỳ thủ nhí trên khắp cả nước thỏa sức đam mê,
        thử thách bản thân và chinh phục những mục tiêu mới trên bàn cờ 64 ô.
      </p>
      <div className="mt-9 grid gap-5 md:grid-cols-2">
        <InfoPanel icon={<MonitorPlay />} title="Hình thức thi đấu">
          <p>Vòng loại trực tuyến được tổ chức trên nền tảng do ban tổ chức cung cấp, tạo điều kiện thuận lợi cho kỳ thủ từ nhiều tỉnh, thành trên cả nước.</p>
          <p className="mt-3">Kỳ thủ có thành tích xuất sắc sẽ có cơ hội bước tiếp vào vòng thi đấu trực tiếp tại Hà Nội, TP. Hồ Chí Minh, Đà Nẵng và các thành phố lớn.</p>
        </InfoPanel>
        <InfoPanel icon={<MapPinned />} title="Địa điểm và thời gian thi đấu">
          <p>Thời gian và địa điểm vòng trực tiếp sẽ được Ban Tổ chức thông báo sau khi hoàn tất vòng loại trực tuyến và xác định danh sách kỳ thủ đủ điều kiện.</p>
          <p className="mt-3">Tùy nhu cầu đăng ký và điều kiện tổ chức, Ban Tổ chức có thể mở thêm các cụm thi đấu tại địa phương.</p>
        </InfoPanel>
        <InfoPanel icon={<Layers3 />} title="Các bảng thi đấu">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <h3 className="font-bold text-emerald-800">Bảng Phong trào</h3>
              <p className="mt-2 text-sm leading-relaxed text-emerald-900/75">Dành cho kỳ thủ chưa từng đạt huy chương cá nhân hoặc đồng đội tại giải cấp quốc gia do Cục Thể dục Thể thao tổ chức.</p>
            </div>
            <div className="rounded-xl border border-gold-200 bg-gold-50 p-4">
              <h3 className="font-bold text-gold-800">Bảng Nâng cao</h3>
              <p className="mt-2 text-sm leading-relaxed text-gold-950/75">Dành cho tất cả kỳ thủ đáp ứng điều kiện đăng ký của giải.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {groups.map((group) => <span key={group} className="rounded-lg bg-navy-50 px-3 py-2 text-sm font-medium text-navy-700">{group}</span>)}
          </div>
        </InfoPanel>
        <InfoPanel icon={<Timer />} title="Thể thức thi đấu">
          <p>Áp dụng Luật Cờ vua hiện hành.</p>
          <p className="mt-3">Nội dung thi đấu <strong>cờ nhanh</strong>, thời gian mỗi bên <strong>15 phút</strong>, cộng <strong>10 giây cho mỗi nước đi</strong>, tính từ nước đi đầu tiên.</p>
        </InfoPanel>
        <InfoPanel icon={<HeartHandshake />} title="Lưu ý dành cho phụ huynh và kỳ thủ" wide>
          <p>Đối với vòng thi đấu trực tiếp, kỳ thủ cần có mặt trước giờ thi đấu 30 phút để hoàn tất các thủ tục cần thiết.</p>
          <p className="mt-3">Phụ huynh hoặc người giám hộ chịu trách nhiệm đồng hành, đảm bảo việc đi lại, sinh hoạt và an toàn cho kỳ thủ trong suốt thời gian tham gia giải.</p>
        </InfoPanel>
      </div>
    </section>
  );
}

function InfoPanel({ icon, title, children, wide = false }: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <article className={`card p-6 ${wide ? 'md:col-span-2' : ''}`}>
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-gold-50 p-3 text-gold-600">{icon}</span>
        <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      </div>
      <div className="mt-4 text-sm leading-relaxed text-navy-600">{children}</div>
    </article>
  );
}

function PrizeHighlight({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="rounded-2xl border border-gold-500/25 bg-white/10 px-4 py-5 text-gold-300">
      <div className="flex justify-center">{icon}</div>
      <p className="mt-3 font-bold text-white">{title}</p>
    </div>
  );
}

const FAQ_ITEMS: { category: string; icon: React.ReactNode; items: { q: string; a: string }[] }[] = [
  {
    category: 'Thể lệ & quy định',
    icon: <ScrollText size={20} className="text-gold-600" />,
    items: [
      {
        q: 'Ai có thể tham gia giải đấu?',
        a: 'Mọi học sinh từ khối Mẫu giáo đến Lớp 9 trên toàn quốc đều có thể đăng ký. Kỳ thủ chia theo 5 nhóm khối lớp (Nhóm 1 đến Nhóm 5) và thi đấu ở một trong hai bảng: Bảng Phong trào (dành cho kỳ thủ chưa từng đạt huy chương cá nhân hoặc đồng đội tại giải cấp quốc gia do Cục Thể dục Thể thao tổ chức) hoặc Bảng Nâng cao (dành cho tất cả kỳ thủ đủ điều kiện).',
      },
      {
        q: 'Thể thức thi đấu như thế nào?',
        a: 'Vòng loại trực tuyến thi đấu trên nền tảng Lichess theo thể thức cờ nhanh: mỗi bên 15 phút, cộng 10 giây cho mỗi nước đi, tính từ nước đi đầu tiên. Giải áp dụng Luật Cờ vua hiện hành. Kỳ thủ có thành tích xuất sắc sẽ bước tiếp vào vòng thi đấu trực tiếp.',
      },
      {
        q: 'Một phụ huynh có thể đăng ký cho nhiều con cùng lúc không?',
        a: 'Có. Mỗi lần đăng ký cho phép thêm tối đa 5 kỳ thủ trong cùng một phiếu, dùng chung thông tin người giám hộ, và mỗi em nhận một mã đăng ký riêng để tra cứu.',
      },
      {
        q: 'Sau khi đăng ký, tôi hủy hoặc thay đổi thông tin được không?',
        a: 'Sau khi gửi phiếu đăng ký, thông tin kỳ thủ không thể tự thay đổi. Nếu cần sửa sai sót quan trọng (ví dụ nhầm năm sinh, sai bảng thi đấu), phụ huynh vui lòng liên hệ Ban Tổ chức qua email hoặc Fanpage kèm mã đăng ký để được hỗ trợ.',
      },
    ],
  },
  {
    category: 'Dụng cụ & trang thiết bị',
    icon: <Backpack size={20} className="text-gold-600" />,
    items: [
      {
        q: 'Vòng loại trực tuyến trên Lichess cần chuẩn bị gì?',
        a: 'Kỳ thủ cần một tài khoản Lichess riêng, máy tính hoặc điện thoại có kết nối Internet ổn định, và tham gia đúng giờ theo đường dẫn giải đấu Ban Tổ chức gửi kèm. Nên sạc đầy pin hoặc cắm nguồn trong suốt trận đấu để tránh mất kết nối.',
      },
      {
        q: 'Vòng thi đấu trực tiếp có được dùng dụng cụ riêng không?',
        a: 'Ban Tổ chức chuẩn bị đầy đủ bàn cờ, quân cờ và đồng hồ tiêu chuẩn tại tất cả các bàn thi đấu. Kỳ thủ không được sử dụng dụng cụ cá nhân; nếu có nhu cầu đặc biệt (ví dụ dụng cụ hỗ trợ), vui lòng báo trước Ban Tổ chức để được xem xét.',
      },
      {
        q: 'Có được dùng điện thoại hoặc thiết bị điện tử trong khu thi đấu không?',
        a: 'Không. Tại vòng trực tiếp, điện thoại và thiết bị điện tử phải tắt hoàn toàn hoặc để ngoài khu thi đấu theo hướng dẫn của Trọng tài. Kỳ thủ vi phạm có thể bị xử lý thua ván đấu theo Luật Cờ vua hiện hành.',
      },
    ],
  },
  {
    category: 'Check-in & thủ tục',
    icon: <UserCheck size={20} className="text-gold-600" />,
    items: [
      {
        q: 'Kỳ thủ cần có mặt lúc mấy giờ để check-in?',
        a: 'Với vòng thi đấu trực tiếp, kỳ thủ cần có mặt trước giờ thi đấu 30 phút để hoàn tất thủ tục check-in: đối chiếu mã đăng ký, xác nhận danh tính và nhận bảng phân công bàn đấu. Kỳ thủ đến trễ quá thời gian quy định có thể bị xử lý theo thể lệ.',
      },
      {
        q: 'Check-in cần mang theo giấy tờ gì?',
        a: 'Phụ huynh hoặc người giám hộ cần đưa mã đăng ký (bản in hoặc ảnh chụp màn hình từ trang tra cứu) và giấy tờ tùy thân của kỳ thủ (thẻ học sinh hoặc giấy khai sinh) để đối chiếu thông tin năm sinh và trường học đã đăng ký.',
      },
      {
        q: 'Ai được phép vào khu thi đấu cùng kỳ thủ?',
        a: 'Phụ huynh hoặc người giám hộ chịu trách nhiệm đồng hành, đảm bảo việc đi lại, sinh hoạt và an toàn cho kỳ thủ trong suốt thời gian tham gia giải. Khi thi đấu bắt đầu, phụ huynh vui lòng ở ngoài khu vực bàn đấu và theo dõi qua màn hình hoặc khu vực chờ do Ban Tổ chức sắp xếp.',
      },
    ],
  },
];

function FaqSection() {
  const [openKey, setOpenKey] = useState<string | null>(null);

  return (
    <section id="faq" className="bg-white border-y border-navy-100">
      <div className="mx-auto max-w-4xl px-4 py-16">
        <h2 className="section-title text-center flex items-center justify-center gap-3">
          <HelpCircle size={26} className="text-gold-600" />
          Câu hỏi thường gặp
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-navy-500 leading-relaxed">
          Tổng hợp các thắc mắc phổ biến về thể lệ thi đấu, dụng cụ cần chuẩn bị và thủ tục check-in trước ngày thi.
        </p>
        <div className="mt-8 space-y-6">
          {FAQ_ITEMS.map((group) => (
            <div key={group.category}>
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900">
                {group.icon}
                {group.category}
              </h3>
              <div className="mt-3 space-y-3">
                {group.items.map((item, i) => {
                  const key = `${group.category}-${i}`;
                  const open = openKey === key;
                  return (
                    <div key={key} className="card overflow-hidden">
                      <button
                        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-navy-900 hover:bg-navy-50 transition-colors"
                        onClick={() => setOpenKey(open ? null : key)}
                        aria-expanded={open}
                      >
                        <span>{item.q}</span>
                        <ChevronDown size={18} className={`shrink-0 text-navy-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <div className="px-5 pb-5 border-t border-navy-100 pt-4 animate-fade-in">
                          <p className="text-sm leading-relaxed text-navy-600">{item.a}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactItem({ icon, title, value, href }: {
  icon: React.ReactNode; title: string; value: string; href?: string;
}) {
  return (
    <div className="p-6 text-center">
      <div className="flex justify-center">{icon}</div>
      <h4 className="mt-2 text-sm font-semibold text-navy-500">{title}</h4>
      {href ? (
        <a href={href} className="mt-1 block font-bold text-navy-900 hover:text-gold-600 transition-colors">
          {value}
        </a>
      ) : (
        <p className="mt-1 font-bold text-navy-900">{value}</p>
      )}
    </div>
  );
}

