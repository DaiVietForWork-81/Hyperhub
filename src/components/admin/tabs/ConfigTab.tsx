import React from 'react';
import { RefreshCw, Save, Send, ExternalLink, HardDrive, Cloud, Sparkles } from 'lucide-react';
import { DEFAULT_TUNNEL_URL, LOCAL_API_URL, notifyBotViaWebhookHandshake } from '../../../utils/apiConfig';
import { getStoredDiscordUser } from '../../../utils/discordAuth';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ConfigTab: React.FC<{ ctx: any }> = ({ ctx }) => (
            <div className="space-y-5 hh-swap-panel">
              {/* 🚀 TRUNG TÂM NÂNG CẤP HỆ THỐNG & ĐỒNG BỘ 3 REPO (SYSTEM UPGRADE & 3-REPO OTA SYNC) */}
              <div className="bg-[#0D0A14] border border-[#32244d] rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#C4A6FF]" />
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        Trung Tâm Nâng Cấp Hệ Thống &amp; Đồng Bộ 3 Kho Mã Nguồn (OTA Upgrade Center)
                      </h3>
                      <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold rounded bg-[#13261C] text-[#3FC07A] ring-1 ring-[#23422D] tabular-nums">
                        Phiên bản: {ctx.updateStatus?.local_hash || 'main'}
                      </span>
                      <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold rounded bg-[#142234] text-[#38BDF8] ring-1 ring-[#233B59] tabular-nums">
                        3 Repos Connected
                      </span>
                    </div>
                    <p className="text-xs text-[#949494] mt-1">
                      Quản lý phiên bản, kiểm tra commit mới nhất và kích hoạt nâng cấp đồng bộ trên cả 3 kho GitHub (Monorepo <code className="text-white">hyproject</code>, Web <code className="text-white">Hyperhub</code>, Bot <code className="text-white">hyperhub-bot</code>) cùng Vercel Production.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={ctx.handleCheckSystemUpdate}
                      disabled={ctx.checkingUpdate}
                      className="h-9 px-3.5 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${ctx.checkingUpdate ? 'animate-spin text-[#C4A6FF]' : ''}`} />
                      <span>{ctx.checkingUpdate ? 'Đang kiểm tra 3 Repo...' : 'Kiểm tra Bản Cập Nhật'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={ctx.handleApplySystemUpgrade}
                      disabled={ctx.applyingUpdate}
                      className="h-9 px-4 rounded-lg bg-[#C4A6FF] hover:bg-[#D7BCFF] text-[#0D0A14] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{ctx.applyingUpdate ? 'Đang nâng cấp OTA...' : 'Kích Hoạt Nâng Cấp OTA (3 Repo)'}</span>
                    </button>
                  </div>
                </div>

                {/* Lưới trạng thái 3 Kho GitHub (hyproject, Hyperhub, hyperhub-bot) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(
                    ctx.updateStatus?.repos || [
                      {
                        id: 'hyproject',
                        label: 'Monorepo (Chung Web + Bot)',
                        slug: 'DaiVietForWork-81/hyproject',
                        url: 'https://github.com/DaiVietForWork-81/hyproject',
                        online: true,
                        hash: ctx.updateStatus?.local_hash || 'main',
                        message: 'Đồng bộ hợp nhất Web + Discord Bot + 7 Lớp Bảo Mật',
                      },
                      {
                        id: 'Hyperhub',
                        label: 'Web Riêng (Vercel Production)',
                        slug: 'DaiVietForWork-81/Hyperhub',
                        url: 'https://github.com/DaiVietForWork-81/Hyperhub',
                        online: true,
                        hash: ctx.updateStatus?.local_hash || 'main',
                        message: 'Triển khai tự động trên orbit-psi-black.vercel.app',
                      },
                      {
                        id: 'hyperhub-bot',
                        label: 'Bot Riêng (Discord Bot Engine)',
                        slug: 'DaiVietForWork-81/hyperhub-bot',
                        url: 'https://github.com/DaiVietForWork-81/hyperhub-bot',
                        online: true,
                        hash: ctx.updateStatus?.local_hash || 'main',
                        message: 'Cầu nối trực tiếp Bot ↔ Web & Kho Đề Vô Hạn #1556682296235393034',
                      },
                    ]
                  ).map((repo: any) => (
                    <div
                      key={repo.id}
                      className="p-4 rounded-xl bg-[#14101F] border border-[#221a35] flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#C4A6FF]">{repo.label}</span>
                          <span className="px-2 py-0.5 rounded bg-[#13261C] text-[#3FC07A] ring-1 ring-[#23422D] text-[10px] font-mono tabular-nums">
                            #{repo.hash}
                          </span>
                        </div>
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-mono text-[#38BDF8] hover:underline flex items-center gap-1 mt-1"
                        >
                          <span>{repo.slug}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <div className="text-[11px] text-[#B4B4B4] mt-1.5 line-clamp-2">
                          {repo.message}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Nhật ký Commit / Changelog mới nhất */}
                {ctx.updateStatus?.commits && ctx.updateStatus.commits.length > 0 && (
                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d] space-y-1">
                    <div className="text-[11px] font-semibold text-[#949494]">
                      Nhật ký Commit &amp; Bản dựng mới nhất:
                    </div>
                    {ctx.updateStatus.commits.slice(0, 5).map((cm: any, idx: number) => (
                      <div key={idx} className="text-xs font-mono text-[#E2E2E2] truncate">
                        {cm}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Local Runtime & Hot-Reload */}
                <div className="bg-[#0D0A14] ring-1 ring-[#221a35] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Cloud className="w-4 h-4 text-[#3FC07A]" />
                      <span>Điều phối Hot-Reload Cogs &amp; Đồng bộ Discord #database</span>
                    </h3>
                    <span className="px-2.5 py-0.5 text-[11px] font-mono tabular-nums rounded-md bg-[#13261C] text-[#3FC07A] ring-1 ring-[#23422D]">
                      Local Runtime Active
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d] text-xs text-[#E2E2E2]">
                    <div className="text-[11px] text-[#949494] mb-0.5">Chế độ vận hành hiện tại:</div>
                    <div className="font-semibold">
                      Đồng bộ trực tiếp Bot SQLite ↔ Discord #database (mỗi 30s khi có thay đổi)
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => ctx.fetchConfig(true)}
                      disabled={ctx.loadingConfig}
                      className="h-9 px-3.5 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingConfig ? 'animate-spin' : ''}`} />
                      <span>Kiểm tra trạng thái Bot</span>
                    </button>
                    <button
                      onClick={ctx.handleFullSystemSync}
                      disabled={ctx.syncingSystem}
                      className="h-9 px-3.5 rounded-lg bg-[#3FC07A] hover:bg-[#4CD088] text-[#0B0911] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Cloud className="w-4 h-4" />
                      <span>{ctx.syncingSystem ? 'Đang đồng bộ...' : '1-Click Đồng bộ Bot ↔ Web'}</span>
                    </button>
                    <button
                      onClick={ctx.handleHotReload}
                      disabled={ctx.reloadingBot}
                      className="h-9 px-3.5 rounded-lg bg-[#C4A6FF] hover:bg-[#D7BCFF] text-[#0D0A14] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{ctx.reloadingBot ? 'Đang Reload Cogs...' : 'Hot-Reload toàn bộ Cogs'}</span>
                    </button>
                  </div>
                </div>

                {/* API Gateway Switcher */}
                <div className="bg-[#0D0A14] ring-1 ring-[#221a35] rounded-xl p-5 space-y-4">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <ExternalLink className="w-4 h-4 text-[#38BDF8]" />
                    <span>Cấu hình cổng kết nối API Gateway</span>
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ctx.customUrlInput}
                      onChange={(e) => ctx.setCustomUrlInput(e.target.value)}
                      placeholder="Để trống để dùng Vercel Cloud Bridge mặc định"
                      className="flex-1 min-w-0 px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs font-mono tabular-nums text-white"
                    />
                    <button
                      onClick={() => ctx.handleSaveApiEndpoint(ctx.customUrlInput)}
                      disabled={ctx.testingUrl}
                      className="h-9 px-4 shrink-0 rounded-lg bg-[#38BDF8] hover:bg-[#52C7FA] disabled:opacity-50 text-[#0B0911] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{ctx.testingUrl ? 'Đang kiểm tra…' : 'Lưu'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={ctx.testingUrl}
                      onClick={() => ctx.handleSaveApiEndpoint(DEFAULT_TUNNEL_URL)}
                      className="px-3 py-1.5 rounded-lg bg-[#14101F] hover:bg-[#221a35] disabled:opacity-50 ring-1 ring-[#32244d] text-xs font-medium text-[#E2E2E2] cursor-pointer"
                    >
                      Vercel Cloud Bridge (Mặc định)
                    </button>
                    <button
                      type="button"
                      disabled={ctx.testingUrl}
                      onClick={() => ctx.handleSaveApiEndpoint(LOCAL_API_URL)}
                      className="px-3 py-1.5 rounded-lg bg-[#14101F] hover:bg-[#221a35] disabled:opacity-50 ring-1 ring-[#32244d] text-xs font-medium text-[#E2E2E2] cursor-pointer"
                    >
                      Localhost (127.0.0.1:8080)
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const stored = getStoredDiscordUser();
                        const res = await notifyBotViaWebhookHandshake({
                          event: 'manual_sync',
                          view: 'dashboard',
                          tab: 'admin',
                          username: stored?.global_name || stored?.username || 'Admin Orbit',
                          userId: stored?.id,
                          force: true,
                        });
                        if (res.ok) {
                          ctx.showFeedback(
                            'success',
                            'Đã kết nối trực tiếp Bot ↔ Web qua Cầu nối Bảo mật 7 Lớp (Không dùng Discord Webhook)!'
                          );
                          ctx.fetchConfig();
                        } else {
                          ctx.showFeedback('error', 'Không thể kết nối cầu nối Bot ↔ Web, vui lòng kiểm tra mạng.');
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#221a35] hover:bg-[#32244d] ring-1 ring-[#32244d] text-[#C4A6FF] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Kiểm tra Cầu nối Trực tiếp Bot ↔ Web</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 7-Layer Defense-in-Depth Security Shield & Infinite Discord Vault Card */}
              <div className="bg-[#0D0A14] ring-1 ring-[#32244d] rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C6F24E]" />
                    <h3 className="text-sm font-bold text-white">
                      Khiên Bảo Mật 7 Lớp (7-Layer Defense-in-Depth) &amp; Kho Đề Vô Hạn Discord
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[11px] font-mono rounded-md bg-[#13261C] text-[#3FC07A] ring-1 ring-[#23422D] tabular-nums">
                      Kênh Lưu Trữ: #1556682296235393034 (∞ Vô hạn)
                    </span>
                    <span className="px-2.5 py-0.5 text-[11px] font-mono rounded-md bg-[#221a35] text-[#C4A6FF] ring-1 ring-[#32244d] tabular-nums">
                      Webhook Discord: ĐÃ TẮT (Direct RPC)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                    <div className="font-semibold text-[#C4A6FF]">Lớp 1 · Origin &amp; HSTS Guard</div>
                    <div className="text-[11px] text-[#949494] mt-0.5">
                      Strict CORS Allowlist, HSTS 2 năm, X-Frame SAMEORIGIN, nosniff.
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                    <div className="font-semibold text-[#C4A6FF]">Lớp 2 · Rate-Limit &amp; Anti-BruteForce</div>
                    <div className="text-[11px] text-[#949494] mt-0.5">
                      Giới hạn tần suất theo IP (Read/Write/Admin/Upload) + tự khóa IP 10 phút nếu sai xác thực.
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                    <div className="font-semibold text-[#C4A6FF]">Lớp 3 · Discord OAuth2 + RBAC</div>
                    <div className="text-[11px] text-[#949494] mt-0.5">
                      Xác thực Bearer Token trực tiếp với Discord API + kiểm tra Role Quản trị viên.
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                    <div className="font-semibold text-[#C4A6FF]">Lớp 4 · HMAC-SHA256 Signed RPC</div>
                    <div className="text-[11px] text-[#949494] mt-0.5">
                      Mọi lệnh Web ↔ Bot đều ký số HMAC-SHA256 kèm chống phát lại (Anti-Replay ±300s).
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                    <div className="font-semibold text-[#3FC07A]">Lớp 5 · Magic-Byte &amp; SHA-256 Gate</div>
                    <div className="text-[11px] text-[#949494] mt-0.5">
                      Quét chữ ký byte tệp (%PDF, PK/DOCX), chặn mã độc EXE/ELF/PHP/Script &amp; đối chiếu SHA-256.
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                    <div className="font-semibold text-[#3FC07A]">Lớp 6 · Deep Payload Sanitizer</div>
                    <div className="text-[11px] text-[#949494] mt-0.5">
                      Lọc đệ quy chống Prototype Pollution (__proto__), XSS Script Injection &amp; Null-Byte.
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d] sm:col-span-2">
                    <div className="font-semibold text-[#38BDF8]">
                      Lớp 7 · Cầu Nối Trực Tiếp Bot ↔ Web &amp; Kho Đề Vô Hạn (#1556682296235393034)
                    </div>
                    <div className="text-[11px] text-[#949494] mt-0.5">
                      Tắt hoàn toàn Webhook thông báo ngoài; toàn bộ tệp đề thi được đẩy thẳng vào kênh lưu trữ{' '}
                      <code className="text-white">#1556682296235393034</code> cho dung lượng vô hạn (∞), chỉ mục lưu tại Bot SQLite &amp; sync định kỳ 30s lên Discord.
                    </div>
                  </div>
                </div>
              </div>

              {/* Runtime Info */}
              {ctx.configData && (
                <div className="bg-[#0D0A14] ring-1 ring-[#221a35] rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-[#C4A6FF]" />
                      <span>Thông số vận hành Bot &amp; Cogs đang hoạt động</span>
                    </h3>
                    <button
                      onClick={() => ctx.fetchConfig(true)}
                      disabled={ctx.loadingConfig}
                      className="text-xs text-[#C4A6FF] hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingConfig ? 'animate-spin' : ''}`} />
                      <span>Làm mới</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                      <div className="text-[11px] text-[#949494]">Bot User</div>
                      <div className="text-sm font-semibold text-white mt-0.5">
                        {String(ctx.configData.bot?.user || 'Orbit#6143')}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                      <div className="text-[11px] text-[#949494]">Độ trễ Gateway</div>
                      <div className="text-sm font-semibold text-[#3FC07A] mt-0.5 tabular-nums">
                        {String(ctx.configData.bot?.ping_ms ?? 0)} ms
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                      <div className="text-[11px] text-[#949494]">Số Cogs đã nạp</div>
                      <div className="text-sm font-semibold text-[#C4A6FF] mt-0.5 tabular-nums">
                        {String(ctx.configData.runtime?.cogs_loaded ?? 0)} Cogs
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#32244d]">
                      <div className="text-[11px] text-[#949494]">Dung lượng SQLite Local</div>
                      <div className="text-sm font-semibold text-[#38BDF8] mt-0.5 tabular-nums">
                        {ctx.formatBytes(Number(ctx.configData.runtime?.db_size_bytes || 0))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
);

export default ConfigTab;
