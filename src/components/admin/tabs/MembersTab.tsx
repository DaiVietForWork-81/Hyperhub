import React from 'react';
import { ShieldAlert, UserX, Ban, UserMinus, VolumeX, Volume2, Search, RefreshCw, X, Users, Crown } from 'lucide-react';

import { AdminListState } from '../shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MembersTab: React.FC<{ ctx: any }> = ({ ctx }) => (
            <div className="space-y-5 hh-swap-panel">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Left 7 Cols: Live Member Directory + 1-Click Role Assignment */}
                <div className="xl:col-span-7 bg-[#14101F] border border-[#221a35] rounded-xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2 tabular-nums">
                        <Users className="w-4 h-4 text-[#38BDF8]" />
                        <span>Danh bạ thành viên &amp; phân quyền ({ctx.filteredMembers.length})</span>
                      </h3>
                      <p className="text-xs text-[#949494] mt-0.5">
                        Bấm <strong className="text-[#C4A6FF]">Cấp / Gỡ Role</strong> để bật/tắt trực tiếp 100% Role cho thành viên.
                      </p>
                    </div>
                    <button
                      onClick={() => ctx.fetchMembers(ctx.memberSearch, ctx.selectedGuildId, true)}
                      disabled={ctx.loadingMembers}
                      className="h-9 sm:h-8 px-3 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-white flex items-center gap-1.5 self-start cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingMembers ? 'animate-spin' : ''}`} />
                      <span>Làm mới</span>
                    </button>
                  </div>

                  {/* Search & Role Filter */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#949494] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={ctx.memberSearch}
                        onChange={(e) => ctx.setMemberSearch(e.target.value)}
                        placeholder="Tìm theo tên, @username hoặc Discord ID..."
                        className="w-full pl-8 pr-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#38BDF8]"
                      />
                    </div>
                    <select
                      value={ctx.memberRoleFilter}
                      onChange={(e) => ctx.setMemberRoleFilter(e.target.value)}
                      aria-label="Lọc thành viên theo Role"
                      className="px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#38BDF8]"
                    >
                      <option value="ALL" className="bg-[#0D0A14]">
                        Lọc theo Role: Tất cả thành viên ({ctx.members.length})
                      </option>
                      {ctx.assignableRoles.map((r: any) => (
                        <option key={r.id} value={r.id} className="bg-[#0D0A14]">
                          {r.name} ({r.member_count})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Member Cards */}
                  <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
                    {ctx.loadingMembers ? (
                      <AdminListState loading>Đang tải danh sách thành viên…</AdminListState>
                    ) : ctx.filteredMembers.length === 0 ? (
                      <AdminListState>Không tìm thấy thành viên nào phù hợp.</AdminListState>
                    ) : (
                      ctx.filteredMembers.map((m: any) => {
                        const isSelected = ctx.targetUserId === m.user_id;
                        return (
                          <div
                            key={m.user_id}
                            className={`p-3.5 rounded-xl ring-1 transition ${
                              isSelected
                                ? 'bg-[#221a35] ring-[#32244d]'
                                : 'bg-[#14101F] hover:bg-[#1B1828] ring-[#32244d]'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={
                                    m.avatar_url ||
                                    'https://cdn.discordapp.com/embed/avatars/0.png'
                                  }
                                  alt={m.display_name}
                                  className="w-10 h-10 rounded-full object-cover ring-1 ring-[#32244d] shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className="font-semibold text-sm truncate"
                                      style={{ color: m.top_color || '#FFFFFF' }}
                                    >
                                      {m.display_name}
                                    </span>
                                    <span className="text-xs text-[#949494]">@{m.username}</span>
                                    {m.is_owner && (
                                      <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-[#281F12] text-[#FCD34D] ring-1 ring-[#45341B]">
                                        Chủ sở hữu
                                      </span>
                                    )}
                                    {m.is_bot && (
                                      <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-[#142234] text-[#38BDF8] ring-1 ring-[#233B59]">
                                        BOT
                                      </span>
                                    )}
                                    {m.timed_out_until && (
                                      <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-[#2C1620] text-[#FDA4AF] ring-1 ring-[#4C2233]">
                                        Đang tạm khóa
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] font-mono tabular-nums text-[#8E8A9F] mt-0.5">
                                    ID: {m.user_id}
                                  </div>
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {(m.roles || []).map((r: any) => (
                                      <span
                                        key={r.id}
                                        className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-[#0B0911] ring-1 ring-[#32244d] flex items-center gap-1"
                                        style={{ color: r.color !== '#000000' ? r.color : '#E2E8F0' }}
                                      >
                                        <span
                                          className="w-2 h-2 rounded-full"
                                          style={{ backgroundColor: r.color }}
                                        />
                                        {r.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => ctx.setSelectedMemberForRoles(m)}
                                  className="px-3 py-1.5 rounded-lg bg-[#221a35] hover:bg-[#32244d] text-[#C4A6FF] ring-1 ring-[#32244d] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                                >
                                  <Crown className="w-3.5 h-3.5" />
                                  <span>Cấp / Gỡ Role</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => ctx.setTargetUserId(m.user_id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#0B0911] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-[#E2E2E2] transition cursor-pointer"
                                >
                                  Chọn xử lý
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right 5 Cols: Moderation Command Box + Bans List */}
                <div className="xl:col-span-5 space-y-5">
                  <div className="bg-[#0D0A14] ring-1 ring-[#221a35] rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-semibold text-[#FDA4AF] flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-[#E5566F]" />
                      <span>Trạm kỷ luật trực tiếp (Mute / Kick / Ban)</span>
                    </h3>

                    {ctx.selectedTargetMember && (
                      <div className="p-3 rounded-xl bg-[#2C1620] ring-1 ring-[#4C2233] flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={
                              ctx.selectedTargetMember.avatar_url ||
                              'https://cdn.discordapp.com/embed/avatars/0.png'
                            }
                            alt={ctx.selectedTargetMember.display_name}
                            className="w-9 h-9 rounded-full ring-1 ring-[#4C2233] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {ctx.selectedTargetMember.display_name}{' '}
                              <span className="text-[#B4B4B4] font-normal">@{ctx.selectedTargetMember.username}</span>
                            </div>
                            <div className="text-[11px] text-[#FDA4AF] truncate tabular-nums">
                              {(ctx.selectedTargetMember.roles || []).length > 0
                                ? `${(ctx.selectedTargetMember.roles || []).length} Role hiện tại`
                                : 'Chưa có Role phân nhóm'}
                              {ctx.selectedTargetMember.timed_out_until ? ' · Đang tạm khóa' : ''}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => ctx.setTargetUserId('')}
                          className="p-1 rounded-lg hover:bg-[#3D1D2B] text-[#FDA4AF] cursor-pointer"
                          title="Bỏ chọn thành viên"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Discord User ID mục tiêu</label>
                      <input
                        type="text"
                        value={ctx.targetUserId}
                        onChange={(e) => ctx.setTargetUserId(e.target.value)}
                        placeholder="Chọn thành viên bên trái hoặc dán Discord ID..."
                        className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs font-mono tabular-nums text-white focus:outline-none focus:ring-[#E5566F]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Lý do xử lý (Ghi vào Audit Log)</label>
                      <input
                        type="text"
                        value={ctx.modReason}
                        onChange={(e) => ctx.setModReason(e.target.value)}
                        placeholder="VD: Vi phạm nội quy server / Spam..."
                        className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#E5566F]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Thời lượng Mute</label>
                        <select
                          value={ctx.muteDuration}
                          onChange={(e) => ctx.setMuteDuration(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                        >
                          <option value={300} className="bg-[#0D0A14]">5 phút</option>
                          <option value={900} className="bg-[#0D0A14]">15 phút</option>
                          <option value={3600} className="bg-[#0D0A14]">1 giờ</option>
                          <option value={21600} className="bg-[#0D0A14]">6 giờ</option>
                          <option value={86400} className="bg-[#0D0A14]">24 giờ (1 ngày)</option>
                          <option value={604800} className="bg-[#0D0A14]">7 ngày (1 tuần)</option>
                          <option value={2419200} className="bg-[#0D0A14]">28 ngày (Tối đa)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Xóa tin nhắn khi Ban</label>
                        <select
                          value={ctx.deleteMsgDays}
                          onChange={(e) => ctx.setDeleteMsgDays(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                        >
                          <option value={0} className="bg-[#0D0A14]">Không xóa tin nhắn</option>
                          <option value={1} className="bg-[#0D0A14]">Xóa 24 giờ gần nhất</option>
                          <option value={3} className="bg-[#0D0A14]">Xóa 3 ngày gần nhất</option>
                          <option value={7} className="bg-[#0D0A14]">Xóa 7 ngày gần nhất</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={ctx.submitting}
                        onClick={() =>
                          ctx.handleModAction('timeout', { action: 'mute', duration_seconds: ctx.muteDuration })
                        }
                        className="h-9 px-3 rounded-lg bg-[#281F12] hover:bg-[#382B19] text-[#FCD34D] ring-1 ring-[#45341B] text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <VolumeX className="w-4 h-4" />
                        <span>Mute (Timeout)</span>
                      </button>
                      <button
                        type="button"
                        disabled={ctx.submitting}
                        onClick={() => ctx.handleModAction('timeout', { action: 'unmute', duration_seconds: 0 })}
                        className="h-9 px-3 rounded-lg bg-[#13261C] hover:bg-[#1B3527] text-[#3FC07A] ring-1 ring-[#23422D] text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Gỡ Mute (Unmute)</span>
                      </button>
                      <button
                        type="button"
                        disabled={ctx.submitting}
                        onClick={() => ctx.handleModAction('kick')}
                        className="h-9 px-3 rounded-lg bg-[#2C1C14] hover:bg-[#3B261B] text-[#FDBA74] ring-1 ring-[#4D3122] text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <UserMinus className="w-4 h-4" />
                        <span>Kick khỏi Server</span>
                      </button>
                      <button
                        type="button"
                        disabled={ctx.submitting}
                        onClick={() => ctx.handleModAction('ban', { delete_message_days: ctx.deleteMsgDays })}
                        className="h-9 px-3 rounded-lg bg-[#9F1239] hover:bg-[#881337] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Ban className="w-4 h-4" />
                        <span>Ban vĩnh viễn</span>
                      </button>
                    </div>
                  </div>

                  {/* Banned Users List */}
                  <div className="bg-[#0D0A14] ring-1 ring-[#221a35] rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2 tabular-nums">
                        <UserX className="w-4 h-4 text-[#E5566F]" />
                        <span>Danh sách tài khoản bị cấm ({ctx.bans.length})</span>
                      </h3>
                      <button
                        onClick={ctx.fetchBans}
                        disabled={ctx.loadingBans}
                        className="text-xs text-[#C4A6FF] hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingBans ? 'animate-spin' : ''}`} />
                        <span>Tải lại</span>
                      </button>
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {ctx.bans.length === 0 ? (
                        <AdminListState loading={ctx.loadingBans}>
                          {ctx.loadingBans ? 'Đang tải danh sách tài khoản bị cấm…' : 'Hiện không có tài khoản nào trong danh sách cấm.'}
                        </AdminListState>
                      ) : (
                        ctx.bans.map((b: any) => (
                          <div
                            key={b.user_id}
                            className="p-2.5 rounded-lg bg-[#14101F] ring-1 ring-[#32244d] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">
                                {b.display_name} (@{b.username})
                              </div>
                              <div className="text-[11px] text-[#949494] truncate">{b.reason}</div>
                            </div>
                            <button
                              onClick={() => ctx.handleModAction('unban', {}, b.user_id)}
                              className="px-2.5 py-1 rounded-md bg-[#13261C] hover:bg-[#1B3527] text-[#3FC07A] ring-1 ring-[#23422D] text-[11px] font-semibold shrink-0 cursor-pointer"
                            >
                              Gỡ Ban
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
);

export default MembersTab;
