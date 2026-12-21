import React from 'react';
import { Trash2, Search, RefreshCw, Lock, LockOpen, Megaphone, Send, Hash, Sparkles, Plus } from 'lucide-react';

import { AdminListState } from '../shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ChannelsTab: React.FC<{ ctx: any }> = ({ ctx }) => (
            <div className="space-y-5 hh-swap-panel">
              {/* 1-Click Refresh Discord Interactive Panels */}
              <div className="p-4 sm:p-5 rounded-xl bg-[#0D0A14] border border-[#221a35] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#C4A6FF]" />
                    <span>Đồng bộ &amp; làm mới bảng điều khiển tương tác trên Discord</span>
                  </h3>
                  <p className="text-xs text-[#949494] mt-1">
                    Cập nhật tức thì các bảng hướng dẫn và nút bấm tương tác tại kênh <code className="text-white">#info</code>, <code className="text-white">#nộp-tài-liệu</code> và <code className="text-white">#lấy-tài-liệu</code>.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => ctx.handleRefreshDiscordPanels('all')}
                    disabled={ctx.refreshingPanels}
                    className="h-9 px-4 rounded-lg bg-[#C4A6FF] hover:bg-[#D7BCFF] text-[#0D0A14] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${ctx.refreshingPanels ? 'animate-spin' : ''}`} />
                    <span>Làm mới tất cả Panel</span>
                  </button>
                  <button
                    onClick={() => ctx.handleRefreshDiscordPanels('info')}
                    disabled={ctx.refreshingPanels}
                    className="h-9 sm:h-8 px-3 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-[#E2E2E2] cursor-pointer"
                  >
                    #info
                  </button>
                  <button
                    onClick={() => ctx.handleRefreshDiscordPanels('intake')}
                    disabled={ctx.refreshingPanels}
                    className="h-9 sm:h-8 px-3 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-[#E2E2E2] cursor-pointer"
                  >
                    #nộp-tài-liệu
                  </button>
                  <button
                    onClick={() => ctx.handleRefreshDiscordPanels('search')}
                    disabled={ctx.refreshingPanels}
                    className="h-9 sm:h-8 px-3 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-[#E2E2E2] cursor-pointer"
                  >
                    #lấy-tài-liệu
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Left 5 Cols: Create Channel + Send Announcement */}
                <div className="xl:col-span-5 space-y-5">
                  <form
                    onSubmit={ctx.handleCreateChannel}
                    className="bg-[#14101F] border border-[#221a35] rounded-xl p-4 sm:p-5 space-y-3.5"
                  >
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Hash className="w-4 h-4 text-[#38BDF8]" />
                      <span>Tạo kênh Text / Voice mới</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => ctx.setNewChannelKind('text')}
                        className={`h-9 sm:h-8 rounded-lg text-xs font-semibold ring-1 cursor-pointer ${
                          ctx.newChannelKind === 'text'
                            ? 'bg-[#142234] text-[#38BDF8] ring-[#233B59]'
                            : 'bg-[#0B0911] text-[#949494] ring-[#32244d]'
                        }`}
                      >
                        # Kênh văn bản (Text)
                      </button>
                      <button
                        type="button"
                        onClick={() => ctx.setNewChannelKind('voice')}
                        className={`h-9 sm:h-8 rounded-lg text-xs font-semibold ring-1 cursor-pointer ${
                          ctx.newChannelKind === 'voice'
                            ? 'bg-[#221a35] text-[#C4A6FF] ring-[#32244d]'
                            : 'bg-[#0B0911] text-[#949494] ring-[#32244d]'
                        }`}
                      >
                        Kênh thoại (Voice)
                      </button>
                    </div>
                    <input
                      type="text"
                      value={ctx.newChannelName}
                      onChange={(e) => ctx.setNewChannelName(e.target.value)}
                      placeholder="Tên kênh (VD: thảo-luận-toán)"
                      className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#38BDF8]"
                    />
                    <select
                      value={ctx.newChannelCategoryId}
                      onChange={(e) => ctx.setNewChannelCategoryId(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    >
                      <option value="" className="bg-[#0D0A14]">-- Danh mục (Category) tự động --</option>
                      {ctx.categories.map((cat: any) => (
                        <option key={cat.id} value={cat.id} className="bg-[#0D0A14]">
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {ctx.newChannelKind === 'text' ? (
                      <input
                        type="text"
                        value={ctx.newChannelTopic}
                        onChange={(e) => ctx.setNewChannelTopic(e.target.value)}
                        placeholder="Chủ đề kênh (Topic)..."
                        className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#38BDF8]"
                      />
                    ) : (
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={ctx.newChannelLimit}
                        onChange={(e) => ctx.setNewChannelLimit(Number(e.target.value))}
                        placeholder="Giới hạn thành viên (0 = Không giới hạn)"
                        className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white tabular-nums"
                      />
                    )}
                    <button
                      type="submit"
                      disabled={ctx.submitting}
                      className="w-full h-9 rounded-lg bg-[#38BDF8] hover:bg-[#52C7FA] text-[#0B0911] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tạo kênh mới ngay</span>
                    </button>
                  </form>

                  {/* Broadcast Embed Form */}
                  <form
                    onSubmit={ctx.handleSendAnnouncement}
                    className="bg-[#0D0A14] ring-1 ring-[#221a35] rounded-xl p-5 space-y-3.5"
                  >
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-[#F59E0B]" />
                      <span>Phát sóng thông báo / Embed lên Discord</span>
                    </h3>
                    <select
                      value={ctx.selectedChannelId}
                      onChange={(e) => ctx.setSelectedChannelId(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    >
                      <option value="" className="bg-[#0D0A14]">-- Chọn kênh nhận thông báo --</option>
                      {ctx.channels
                        .filter((c: any) => c.kind !== 'voice')
                        .map((c: any) => (
                          <option key={c.channel_id} value={c.channel_id} className="bg-[#0D0A14]">
                            {c.name} ({c.category})
                          </option>
                        ))}
                    </select>
                    <input
                      type="text"
                      value={ctx.announceTitle}
                      onChange={(e) => ctx.setAnnounceTitle(e.target.value)}
                      placeholder="Tiêu đề thông báo..."
                      className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    />
                    <textarea
                      rows={4}
                      value={ctx.announceMsg}
                      onChange={(e) => ctx.setAnnounceMsg(e.target.value)}
                      placeholder="Nội dung thông báo (hỗ trợ Markdown Discord)..."
                      className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {['#C6F24E', '#F59E0B', '#10B981', '#EF4444', '#06B6D4'].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => ctx.setAnnounceColor(c)}
                            className={`w-6 h-6 rounded-md ring-1 cursor-pointer ${
                              ctx.announceColor === c ? 'ring-white scale-110' : 'ring-[#32244d]'
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <button
                        type="submit"
                        disabled={ctx.submitting}
                        className="h-9 px-4 rounded-lg bg-[#F59E0B] hover:bg-[#FBBF24] text-[#0B0911] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Gửi thông báo</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right 7 Cols: Channel List with Lock/Open & Delete */}
                <div className="xl:col-span-7 bg-[#0D0A14] ring-1 ring-[#221a35] rounded-xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2 tabular-nums">
                      <Hash className="w-4 h-4 text-[#C4A6FF]" />
                      <span>Danh sách kênh trong máy chủ ({ctx.filteredChannels.length}/{ctx.channels.length})</span>
                    </h3>
                    <button
                      onClick={() => ctx.fetchChannels(ctx.selectedGuildId, true)}
                      disabled={ctx.loadingChannels}
                      className="h-9 sm:h-8 px-3 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-white flex items-center gap-1 self-start cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingChannels ? 'animate-spin' : ''}`} />
                      <span>Làm mới</span>
                    </button>
                  </div>

                  {/* Channel Search & Kind Filter */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-[#949494] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={ctx.channelSearch}
                        onChange={(e) => ctx.setChannelSearch(e.target.value)}
                        placeholder="Tìm tên kênh, danh mục hoặc chủ đề..."
                        className="w-full pl-8 pr-3 py-1.5 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#FFB8E6]"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {[
                        { id: 'ALL' as const, label: 'Tất cả' },
                        { id: 'PUBLIC' as const, label: 'Công khai' },
                        { id: 'PRIVATE' as const, label: 'Riêng tư' },
                        { id: 'TEXT' as const, label: '# Text' },
                        { id: 'VOICE' as const, label: 'Voice' },
                      ].map((cf) => (
                        <button
                          key={cf.id}
                          type="button"
                          onClick={() => ctx.setChannelKindFilter(cf.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium ring-1 transition cursor-pointer ${
                            ctx.channelKindFilter === cf.id
                              ? 'bg-[#221a35] text-[#C4A6FF] ring-[#32244d]'
                              : 'bg-[#0B0911] text-[#949494] ring-[#221a35] hover:text-white'
                          }`}
                        >
                          {cf.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
                    {ctx.filteredChannels.length === 0 && (
                      <AdminListState loading={ctx.loadingChannels}>
                        {ctx.loadingChannels ? 'Đang tải danh sách kênh…' : 'Không tìm thấy kênh phù hợp.'}
                      </AdminListState>
                    )}
                    {ctx.filteredChannels.map((ch: any) => (
                      <div
                        key={ch.channel_id}
                        className="p-3 rounded-xl bg-[#14101F] hover:bg-[#1B1828] ring-1 ring-[#32244d] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-xs sm:text-sm text-white">{ch.name}</span>
                            <span className="px-2 py-0.5 text-[10px] rounded bg-[#0B0911] text-[#B4B4B4] ring-1 ring-[#32244d]">
                              {ch.category}
                            </span>
                            {ch.is_private ? (
                              <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-[#281F12] text-[#FCD34D] ring-1 ring-[#45341B]">
                                Riêng tư (Staff)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#13261C] text-[#3FC07A] ring-1 ring-[#23422D]">
                                Công khai
                              </span>
                            )}
                          </div>
                          {ch.topic && (
                            <div className="text-[11px] text-[#949494] truncate mt-0.5">{ch.topic}</div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => ctx.handleToggleChannelLock(ch)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ring-1 transition cursor-pointer ${
                              ch.is_private
                                ? 'bg-[#13261C] text-[#3FC07A] ring-[#23422D] hover:bg-[#1B3527]'
                                : 'bg-[#281F12] text-[#FCD34D] ring-[#45341B] hover:bg-[#382B19]'
                            }`}
                          >
                            {ch.is_private ? (
                              <>
                                <LockOpen className="w-3.5 h-3.5" />
                                <span>Mở khóa</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>Khóa riêng tư</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => ctx.handleDeleteChannel(ch)}
                            className="p-1.5 rounded-lg bg-[#2C1620] hover:bg-[#3D1D2B] text-[#FDA4AF] ring-1 ring-[#4C2233] transition cursor-pointer"
                            title="Xóa kênh"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
);

export default ChannelsTab;
