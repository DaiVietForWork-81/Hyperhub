import React from 'react';

export const SUBJECT_OPTIONS = [
  { value: 'MATHEMATICS', label: 'Toán học' },
  { value: 'PHYSICS', label: 'Vật lý' },
  { value: 'CHEMISTRY', label: 'Hóa học' },
  { value: 'BIOLOGY', label: 'Sinh học' },
  { value: 'INFORMATICS', label: 'Tin học' },
  { value: 'ENGLISH', label: 'Tiếng Anh' },
  { value: 'LITERATURE', label: 'Ngữ văn' },
  { value: 'HISTORY', label: 'Lịch sử' },
  { value: 'GEOGRAPHY', label: 'Địa lý' },
  { value: 'NATURAL_SCIENCE', label: 'Khoa học tự nhiên (Cấp 2)' },
  { value: 'HISTORY_GEOGRAPHY', label: 'Lịch sử & Địa lý (Cấp 2)' },
  { value: 'CIVIC_EDUCATION', label: 'Giáo dục công dân (Cấp 2)' },
  { value: 'ECONOMIC_LEGAL_EDU', label: 'Kinh tế & Pháp luật (Cấp 3)' },
  { value: 'TECHNOLOGY', label: 'Công nghệ' },
  { value: 'DEFENSE_SECURITY_EDU', label: 'GD Quốc phòng & An ninh' },
  { value: 'GENERAL', label: 'Tổng hợp / ĐGNL' },
];

export const GRADE_LEVEL_OPTIONS = [
  'Khối 12 (Ôn thi THPT)',
  'Khối 11',
  'Khối 10',
  'Khối 9 (Ôn Vào 10)',
  'Khối 8',
  'Khối 7',
  'Khối 6',
  'Khối THCS',
];

export const EXAM_TRACK_OPTIONS = [
  { value: 'Thường', label: 'Đề Thường (Đại trà / Học kỳ / Thi thử)' },
  { value: 'HSG', label: 'Đề Học Sinh Giỏi (HSG)' },
  { value: 'Chuyên', label: 'Đề Chuyên (Tuyển sinh 10 Chuyên / THPT Chuyên)' },
  { value: 'Quốc tế', label: 'Đề Quốc tế (IMO / AMC / Kangaroo / SASMO)' },
];

export const ROLE_COLOR_SWATCHES = [
  '#C6F24E',
  '#F59E0B',
  '#FF2E63',
  '#10B981',
  '#06B6D4',
  '#38BDF8',
  '#3B82F6',
  '#F472B6',
  '#EF4444',
  '#22C55E',
];

export const PERMISSION_PRESETS = [
  { value: 'none', label: 'Danh hiệu / Màu sắc (Không cấp quyền hệ thống)' },
  { value: 'member', label: 'Thành viên chuẩn (Xem kênh, nhắn tin, vào voice an toàn)' },
  { value: 'moderator', label: 'Điều hành viên (Kick, Ban, Mute, Xóa tin, Quản lý Thread)' },
  { value: 'admin', label: 'Quản trị tối cao (Full Administrator)' },
  { value: 'readonly', label: 'Chỉ xem & Đọc lịch sử (Read-Only)' },
];

export const TIER_META: Record<string, { label: string; badgeClass: string }> = {
  staff: { label: 'Quản trị & Điều hành', badgeClass: 'bg-[#2C1620] text-[#FDA4AF] ring-1 ring-[#4C2233]' },
  honor: { label: 'Vinh danh & Học thuật', badgeClass: 'bg-[#281F12] text-[#FCD34D] ring-1 ring-[#45341B]' },
  grade: { label: 'Khối lớp (6 → 12)', badgeClass: 'bg-[#12242E] text-[#67E8F9] ring-1 ring-[#1D3B4B]' },
  member: { label: 'Thành viên', badgeClass: 'bg-[#13261C] text-[#6EE7B7] ring-1 ring-[#1F3F2E]' },
  divider: { label: 'Thanh phân cách', badgeClass: 'bg-[#1A1825] text-[#A39FB8] ring-1 ring-[#282438]' },
  bot: { label: 'Hệ thống Bot', badgeClass: 'bg-[#142234] text-[#7DD3FC] ring-1 ring-[#213854]' },
  other: { label: 'Khác', badgeClass: 'bg-[#1A1825] text-[#CBD5E1] ring-1 ring-[#282438]' },
  default: { label: 'Mặc định (@everyone)', badgeClass: 'bg-[#161421] text-[#94A3B8] ring-1 ring-[#262235]' },
};

export const PERM_LABELS_VI: Record<string, string> = {
  administrator: 'Toàn quyền Admin',
  manage_guild: 'Quản lý Server',
  manage_roles: 'Quản lý Role',
  manage_channels: 'Quản lý Kênh',
  kick_members: 'Kick thành viên',
  ban_members: 'Cấm thành viên (Ban)',
  moderate_members: 'Tạm khóa (Timeout)',
  manage_messages: 'Xóa tin nhắn',
  manage_threads: 'Quản lý Thread',
  view_audit_log: 'Xem Nhật ký',
  mention_everyone: 'Ping @everyone',
  send_messages: 'Nhắn tin',
  view_channel: 'Xem kênh',
};

export function AdminListState({
  loading = false,
  children,
}: {
  loading?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      className="rounded-xl border border-dashed border-[#493B60] bg-[#0D0A14] p-5 text-center text-sm leading-5 text-[#CBC2DB]"
    >
      {loading && (
        <div aria-hidden="true" className="mb-4 space-y-2 motion-safe:animate-pulse">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-10 rounded-lg bg-[#241C34]" />
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
