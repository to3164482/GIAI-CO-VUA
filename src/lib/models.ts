export type RegistrationStatus = 'pending' | 'approved' | 'cancelled';

export interface BoardGroup {
  code: string;
  label: string;
  min_grade: number;
  max_grade: number;
}

export interface TournamentConfig {
  name: string;
  max_players: number;
  virtual_registered: number;
  registration_open: boolean;
  closing_date: string;
  groups: BoardGroup[];
  rules: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  [key: string]: unknown;
}

export interface Registration {
  id: string;
  code: string;
  full_name: string;
  gender: string;
  dob: string;
  grade: string;
  province: string;
  school: string;
  club: string;
  section: string;
  board_group: string;
  parent_name: string;
  parent_phone: string;
  status: RegistrationStatus;
  admin_notes: string;
  created_at: number;
  [key: string]: unknown;
}

export interface RosterRow {
  code: string;
  full_name: string;
  school: string;
  section: string;
  board_group: string;
  created_at: number;
}

export const REG_STATUS_LABEL: Record<RegistrationStatus, string> = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  cancelled: 'Đã hủy',
};

export const REG_STATUS_STYLE: Record<RegistrationStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

export function formatDate(value: string | number): string {
  if (!value) return '';
  const date = typeof value === 'number' ? new Date(value) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('vi-VN');
}
