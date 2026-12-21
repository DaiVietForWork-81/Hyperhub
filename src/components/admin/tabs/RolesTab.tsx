import React from 'react';
import { Trash2, Edit3, Search, RefreshCw, ChevronUp, ChevronDown, Sparkles, Plus, Sliders } from 'lucide-react';

import { ROLE_COLOR_SWATCHES, PERMISSION_PRESETS, TIER_META, PERM_LABELS_VI, AdminListState } from '../shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const RolesTab: React.FC<{ ctx: any }> = ({ ctx }) => (
            <div className="space-y-5 hh-swap-panel">
              {/* Top Action Banner: 1-Click Auto Alignment */}
              <div className="p-4 sm:p-5 rounded-xl bg-[#0D0A14] border border-[#221a35] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-white font-semibold text-sm">
                    <Sparkles className="w-4 h-4 text-[#C4A6FF]" />
                    <span>Tự động căn chỉnh chuẩn hệ thống Role &amp; quyền hạn</span>
                  </div>
                  <p className="text-xs text-[#949494] leading-relaxed max-w-3xl">
                    Sắp xếp thứ tự phân cấp chuẩn từ trên xuống dưới (Quản trị viên → Vinh danh Orbit → Khối lớp 12..6 → Thành viên → Bot), chuẩn hóa bảng màu, khóa quyền nguy hiểm ở <code className="text-white">@everyone</code> và tự động cấp Role <code className="text-[#3FC07A]">Học sinh</code> / <code className="text-[#C4A6FF]">Tác giả</code>.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={ctx.handleAlignRoles}
                    disabled={ctx.aligningRoles}
                    className="h-9 px-4 rounded-lg bg-[#C4A6FF] hover:bg-[#D7BCFF] text-[#0D0A14] font-semibold text-xs flex items-center gap-2 disabled:opacity-50 transition cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${ctx.aligningRoles ? 'animate-spin' : ''}`} />
                    <span>{ctx.aligningRoles ? 'Đang căn chỉnh Role...' : 'Căn chỉnh Role chuẩn (1-Click)'}</span>
                  </button>
                  <button
                    onClick={() => ctx.fetchRoles(ctx.selectedGuildId, true)}
                    disabled={ctx.loadingRoles}
                    className="h-9 px-3.5 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-white flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingRoles ? 'animate-spin' : ''}`} />
                    <span>Làm mới</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Left Column: Create New Role Form */}
                <form
                  onSubmit={ctx.handleCreateRole}
                  className="xl:col-span-4 bg-[#14101F] border border-[#221a35] rounded-xl p-4 sm:p-5 space-y-4 h-fit"
                >
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#C4A6FF]" />
                    <span>Khởi tạo Role mới</span>
                  </h3>

                  <div>
                    <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Tên Role mới</label>
                    <input
                      type="text"
                      value={ctx.newRoleName}
                      onChange={(e) => ctx.setNewRoleName(e.target.value)}
                      placeholder="VD: Chiến Thần Giải Đề"
                      className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#FFB8E6]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium tabular-nums">
                      Màu sắc hiển thị ({ctx.newRoleColor})
                    </label>
                    <div className="flex items-center gap-2 mb-2.5">
                      <input
                        type="color"
                        value={ctx.newRoleColor}
                        onChange={(e) => ctx.setNewRoleColor(e.target.value)}
                        className="w-9 h-9 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={ctx.newRoleColor}
                        onChange={(e) => ctx.setNewRoleColor(e.target.value)}
                        className="flex-1 px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs font-mono tabular-nums text-white"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ROLE_COLOR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => ctx.setNewRoleColor(hex)}
                          title={hex}
                          className={`w-6 h-6 rounded-md ring-1 transition-transform cursor-pointer ${
                            ctx.newRoleColor.toUpperCase() === hex
                              ? 'scale-110 ring-white'
                              : 'ring-[#32244d] hover:scale-105'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Mẫu quyền hạn (Preset)</label>
                    <select
                      value={ctx.newRolePermPreset}
                      onChange={(e) => ctx.setNewRolePermPreset(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#FFB8E6]"
                    >
                      {PERMISSION_PRESETS.map((p) => (
                        <option key={p.value} value={p.value} className="bg-[#0D0A14]">
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d] cursor-pointer text-xs text-[#E2E2E2]">
                      <input
                        type="checkbox"
                        checked={ctx.newRoleHoist}
                        onChange={(e) => ctx.setNewRoleHoist(e.target.checked)}
                        className="accent-[#C4A6FF]"
                      />
                      <span>Tách nhóm (Hoist)</span>
                    </label>
                    <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d] cursor-pointer text-xs text-[#E2E2E2]">
                      <input
                        type="checkbox"
                        checked={ctx.newRoleMentionable}
                        onChange={(e) => ctx.setNewRoleMentionable(e.target.checked)}
                        className="accent-[#C4A6FF]"
                      />
                      <span>Cho phép @ping</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={ctx.submitting}
                    className="w-full h-9 rounded-lg bg-[#C4A6FF] hover:bg-[#D7BCFF] text-[#0D0A14] font-semibold text-xs flex items-center justify-center gap-2 disabled:opacity-50 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tạo Role mới ngay</span>
                  </button>
                </form>

                {/* Right Column: Interactive Role Hierarchy */}
                <div className="xl:col-span-8 bg-[#14101F] border border-[#221a35] rounded-xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2 tabular-nums">
                        <Sliders className="w-4 h-4 text-[#C4A6FF]" />
                        <span>Thang phân cấp Role trực tiếp ({ctx.filteredRoles.length}/{ctx.roles.length})</span>
                      </h3>
                      <p className="text-xs text-[#949494] mt-0.5">
                        Điều chỉnh vị trí ưu tiên Lên/Xuống, bật/tắt Hoist hoặc bấm Sửa để cấu hình 100% thông số Role.
                      </p>
                    </div>
                    <div className="relative w-full sm:w-60">
                      <Search className="w-3.5 h-3.5 text-[#949494] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={ctx.roleSearch}
                        onChange={(e) => ctx.setRoleSearch(e.target.value)}
                        placeholder="Tìm tên hoặc ID role..."
                        className="w-full pl-8 pr-3 py-1.5 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#FFB8E6]"
                      />
                    </div>
                  </div>

                  {/* Tier Filter Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'ALL', label: 'Tất cả tầng' },
                      { id: 'staff', label: 'Quản trị' },
                      { id: 'honor', label: 'Vinh danh & Học thuật' },
                      { id: 'grade', label: 'Khối lớp' },
                      { id: 'member', label: 'Thành viên' },
                      { id: 'divider', label: 'Thanh phân cách' },
                      { id: 'bot', label: 'Hệ thống Bot' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => ctx.setRoleTierFilter(f.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium ring-1 transition cursor-pointer ${
                          ctx.roleTierFilter === f.id
                            ? 'bg-[#221a35] text-[#C4A6FF] ring-[#32244d]'
                            : 'bg-[#0B0911] text-[#949494] ring-[#221a35] hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Role List */}
                  <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
                    {ctx.loadingRoles ? (
                      <AdminListState loading>Đang đồng bộ danh sách Role từ Discord…</AdminListState>
                    ) : ctx.filteredRoles.length === 0 ? (
                      <AdminListState>Không có Role nào khớp với bộ lọc hiện tại.</AdminListState>
                    ) : (
                      ctx.filteredRoles.map((role: any) => {
                        const tierInfo = TIER_META[role.tier] || TIER_META.other;
                        return (
                          <div
                            key={role.id}
                            className={`p-3 rounded-xl ring-1 motion-safe:transition-colors duration-150 ease-out flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              role.tier === 'divider'
                                ? 'bg-[#0B0911] ring-[#221a35]'
                                : 'bg-[#14101F] hover:bg-[#1B1828] ring-[#32244d]'
                            }`}
                          >
                            <div className="flex items-start sm:items-center gap-3 min-w-0">
                              <span className="w-8 text-center font-mono tabular-nums text-[11px] text-[#949494] shrink-0">
                                #{role.position}
                              </span>
                              <span
                                className="w-3.5 h-3.5 rounded-full ring-1 ring-white/25 shrink-0 mt-0.5 sm:mt-0"
                                style={{ backgroundColor: role.color }}
                                title={`Màu: ${role.color}`}
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className="font-semibold text-sm truncate"
                                    style={{ color: role.color !== '#000000' ? role.color : '#FFFFFF' }}
                                  >
                                    {role.name}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 text-[10px] font-medium rounded-md ${tierInfo.badgeClass}`}
                                  >
                                    {tierInfo.label}
                                  </span>
                                  <span className="px-2 py-0.5 text-[10px] rounded-md bg-[#0B0911] text-[#B4B4B4] ring-1 ring-[#32244d] tabular-nums">
                                    {role.member_count} thành viên
                                  </span>
                                  {role.managed && (
                                    <span className="px-2 py-0.5 text-[10px] rounded-md bg-[#142234] text-[#38BDF8] ring-1 ring-[#233B59]">
                                      Bot Managed
                                    </span>
                                  )}
                                </div>
                                {role.permissions_list.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {role.permissions_list.slice(0, 6).map((perm: any) => (
                                      <span
                                        key={perm}
                                        className="px-1.5 py-0.5 text-[10px] rounded bg-[#0B0911] text-[#B4B4B4] ring-1 ring-[#221F30]"
                                      >
                                        {PERM_LABELS_VI[perm] || perm}
                                      </span>
                                    ))}
                                    {role.permissions_list.length > 6 && (
                                      <span className="px-1.5 py-0.5 text-[10px] rounded bg-[#0B0911] text-[#949494] tabular-nums">
                                        +{role.permissions_list.length - 6} quyền khác
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Role Controls */}
                            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                              {!role.is_default && !role.managed && (
                                <>
                                  <button
                                    type="button"
                                    disabled={ctx.submitting}
                                    onClick={() => ctx.handleQuickPatchRole(role.id, { hoist: !role.hoist })}
                                    title="Bật/tắt hiển thị tách nhóm trên thanh bên phải Discord (Hoist)"
                                    className={`px-3 py-1.5 rounded-md text-[11px] font-semibold ring-1 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                                      role.hoist
                                        ? 'bg-[#13261C] text-[#3FC07A] ring-[#23422D]'
                                        : 'bg-[#0B0911] text-[#949494] ring-[#32244d] hover:text-white'
                                    }`}
                                  >
                                    Hoist: {role.hoist ? 'BẬT' : 'TẮT'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={ctx.submitting}
                                    onClick={() => ctx.handleQuickPatchRole(role.id, { direction: 'up' })}
                                    title="Đẩy Role lên cao hơn 1 bậc"
                                    className="p-2.5 sm:p-1.5 rounded-md bg-[#0B0911] hover:bg-[#221a35] ring-1 ring-[#32244d] text-[#B4B4B4] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                  >
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={ctx.submitting}
                                    onClick={() => ctx.handleQuickPatchRole(role.id, { direction: 'down' })}
                                    title="Hạ Role xuống thấp hơn 1 bậc"
                                    className="p-2.5 sm:p-1.5 rounded-md bg-[#0B0911] hover:bg-[#221a35] ring-1 ring-[#32244d] text-[#B4B4B4] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                  >
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              {role.editable && (
                                <button
                                  type="button"
                                  disabled={ctx.submitting}
                                  onClick={() => {
                                    ctx.setEditingRole(role);
                                    ctx.setEditRoleName(role.name);
                                    ctx.setEditRoleColor(role.color.startsWith('#') ? role.color : '#C6F24E');
                                    ctx.setEditRoleHoist(role.hoist);
                                    ctx.setEditRoleMentionable(role.mentionable);
                                    ctx.setEditRolePermPreset('');
                                  }}
                                  className="px-2.5 py-1 rounded-md bg-[#0B0911] hover:bg-[#221a35] text-[#E2E2E2] ring-1 ring-[#32244d] text-xs font-medium flex items-center gap-1 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>Sửa</span>
                                </button>
                              )}
                              {!role.is_default && !role.managed && role.editable && (
                                <button
                                  type="button"
                                  disabled={ctx.submitting}
                                  onClick={() => ctx.handleDeleteRole(role)}
                                  className="p-2.5 sm:p-1.5 rounded-md bg-[#2C1620] hover:bg-[#3D1D2B] text-[#FDA4AF] ring-1 ring-[#4C2233] transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                  title="Xóa Role"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
);

export default RolesTab;
