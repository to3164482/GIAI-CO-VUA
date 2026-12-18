import { type Registration, type TournamentConfig } from '@/lib/models';

const HEADERS = ['Mã', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'Trường', 'Lớp', 'Tỉnh/Thành phố', 'Bảng', 'Nội dung', 'SĐT phụ huynh'];

function download(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function rowsOf(regs: Registration[]) {
  return regs.map((r) => [
    r.code, r.full_name, r.dob, r.gender, r.school, r.grade,
    r.province, r.board_group, r.section, r.parent_phone,
  ]);
}

export function exportExcel(regs: Registration[]) {
  // SpreadsheetML 2003: opens directly in Excel, no external dependency.
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rowsXml = rowsOf(regs)
    .map((r) => `<Row>${r.map((c) => `<Cell><Data ss:Type="String">${esc(c)}</Data></Cell>`).join('')}</Row>`)
    .join('\n');
  const headerXml = `<Row>${HEADERS.map((h) => `<Cell ss:StyleID="h"><Data ss:Type="String">${esc(h)}</Data></Cell>`).join('')}</Row>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style></Styles>
<Worksheet ss:Name="Đăng ký"><Table>${headerXml}\n${rowsXml}</Table></Worksheet>
</Workbook>`;
  download(xml, `dang-ky-cv2026-${Date.now()}.xls`, 'application/vnd.ms-excel');
}

export function exportDrawSheet(regs: Registration[], config: TournamentConfig | null | undefined) {
  // Draw sheet grouped by board: code, name, school - one sheet for seeding.
  const boards = [...new Set(regs.map((r) => r.board_group))].sort();
  const lines: string[] = ['DANH SÁCH BỐC THẦM THI ĐẤU'];
  if (config) lines.push(config.name);
  lines.push(`Ngày xuất: ${new Date().toLocaleString('vi-VN')}`, '');
  for (const b of boards) {
    lines.push(`=== BẢNG ${b} ===`);
    lines.push('STT,Mã,Họ và tên,Trường,Nội dung');
    regs
      .filter((r) => r.board_group === b)
      .forEach((r, i) => {
        lines.push(`${i + 1},${r.code},${r.full_name},${r.school},${r.section}`);
      });
    lines.push('');
  }
  download(lines.join('\n'), `boc-tham-cv2026-${Date.now()}.csv`, 'text/csv;charset=utf-8');
}

export function exportPdf(regs: Registration[], config: TournamentConfig | null | undefined) {
  const w = window.open('', '_blank', 'width=900,height=700');
  if (!w) return;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const body = regs
    .map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.code)}</td><td>${esc(r.full_name)}</td><td>${esc(r.school)}</td><td>${esc(r.board_group)}</td><td>${esc(r.section)}</td><td>${esc(r.parent_phone)}</td></tr>`)
    .join('');
  w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Danh sách đăng ký</title>
  <style>
    body { font-family: 'Be Vietnam Pro', Arial, sans-serif; padding: 24px; color: #152740; }
    h1 { font-size: 18px; margin: 0 0 4px; }
    p.meta { font-size: 12px; color: #5c88ba; margin: 0 0 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #bccde4; padding: 5px 7px; text-align: left; }
    th { background: #0A1F44; color: #fff; }
    tr:nth-child(even) td { background: #f0f4fa; }
  </style></head><body>
  <h1>${esc(config?.name ?? 'GIẢI CỜ VUA HỌC SINH 2026')} - DANH SÁCH ĐĂNG KÝ</h1>
  <p class="meta">Tổng số: ${regs.length} kỳ thủ · Xuất lúc ${new Date().toLocaleString('vi-VN')}</p>
  <table><thead><tr><th>#</th><th>Mã</th><th>Họ và tên</th><th>Trường</th><th>Bảng</th><th>Nội dung</th><th>SĐT phụ huynh</th></tr></thead>
  <tbody>${body}</tbody></table>
  </body></html>`);
  w.document.close();
  w.focus();
  w.print();
}
