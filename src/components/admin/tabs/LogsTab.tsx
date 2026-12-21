import React from 'react';
import { RefreshCw, ScrollText, ClipboardList } from 'lucide-react';

import { AdminListState } from '../shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const LogsTab: React.FC<{ ctx: any }> = ({ ctx }) => (
            <div className="space-y-4 hh-swap-panel">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0D0A14] border border-[#221a35] p-4 sm:p-5 rounded-xl">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => ctx.setLogSubView('console')}
                    className={`h-9 sm:h-8 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ring-1 cursor-pointer tabular-nums ${
                      ctx.logSubView === 'console'
                        ? 'bg-[#221a35] text-[#C4A6FF] ring-[#32244d]'
                        : 'bg-[#0B0911] text-[#949494] ring-[#32244d]'
                    }`}
                  >
                    <ScrollText className="w-3.5 h-3.5" />
                    <span>Bot Console Logs ({ctx.formatBytes(ctx.logSize)})</span>
                  </button>
                  <button
                    onClick={() => ctx.setLogSubView('audit')}
                    className={`h-9 sm:h-8 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ring-1 cursor-pointer tabular-nums ${
                      ctx.logSubView === 'audit'
                        ? 'bg-[#281F12] text-[#FCD34D] ring-[#45341B]'
                        : 'bg-[#0B0911] text-[#949494] ring-[#32244d]'
                    }`}
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    <span>Nhật ký kiểm toán Discord ({ctx.auditEntries.length})</span>
                  </button>
                </div>

                {ctx.logSubView === 'console' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={ctx.logFilter}
                      onChange={(e) => ctx.setLogFilter(e.target.value)}
                      placeholder="Lọc từ khóa trong log..."
                      className="px-3 py-1.5 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    />
                    <select
                      value={ctx.logLevel}
                      onChange={(e) => ctx.setLogLevel(e.target.value as 'ALL' | 'INFO' | 'WARNING' | 'ERROR')}
                      className="px-2.5 py-1.5 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    >
                      <option value="ALL" className="bg-[#0D0A14]">Mức: ALL</option>
                      <option value="INFO" className="bg-[#0D0A14]">INFO</option>
                      <option value="WARNING" className="bg-[#0D0A14]">WARNING</option>
                      <option value="ERROR" className="bg-[#0D0A14]">ERROR</option>
                    </select>
                    <select
                      value={ctx.logCount}
                      onChange={(e) => ctx.setLogCount(Number(e.target.value))}
                      className="px-2.5 py-1.5 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white tabular-nums"
                    >
                      <option value={100} className="bg-[#0D0A14]">100 dòng</option>
                      <option value={200} className="bg-[#0D0A14]">200 dòng</option>
                      <option value={500} className="bg-[#0D0A14]">500 dòng</option>
                    </select>
                    <label className="flex items-center gap-1.5 text-xs text-[#B4B4B4] cursor-pointer px-2">
                      <input
                        type="checkbox"
                        checked={ctx.autoRefreshLogs}
                        onChange={(e) => ctx.setAutoRefreshLogs(e.target.checked)}
                        className="accent-[#C4A6FF]"
                      />
                      <span>Tự làm mới</span>
                    </label>
                    <button
                      onClick={ctx.fetchLogs}
                      disabled={ctx.loadingLogs}
                      className="h-9 sm:h-8 px-3 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-white flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingLogs ? 'animate-spin' : ''}`} />
                      <span>Tải lại</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={ctx.fetchAuditLogs}
                    disabled={ctx.loadingAudit}
                    className="h-9 sm:h-8 px-3 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-white flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingAudit ? 'animate-spin' : ''}`} />
                    <span>Làm mới Audit Log</span>
                  </button>
                )}
              </div>

              {ctx.logSubView === 'console' ? (
                <pre className="bg-[#08070C] ring-1 ring-[#221a35] rounded-xl p-4 font-mono text-[11px] leading-relaxed max-h-[540px] overflow-y-auto space-y-1 whitespace-pre-wrap">
                  {ctx.filteredLogLines.length === 0 ? (
                    <AdminListState loading={ctx.loadingLogs}>
                      {ctx.loadingLogs ? 'Đang tải nhật ký…' : 'Không có dòng log nào.'}
                    </AdminListState>
                  ) : (
                    ctx.filteredLogLines.map((ln: any, idx: number) => {
                      const isErr = ln.includes('[ERROR');
                      const isWarn = ln.includes('[WARNING');
                      return (
                        <div
                          key={idx}
                          className={`break-all ${
                            isErr ? 'text-[#FDA4AF]' : isWarn ? 'text-[#FCD34D]' : 'text-[#CBD5E1]'
                          }`}
                        >
                          {ln}
                        </div>
                      );
                    })
                  )}
                </pre>
              ) : (
                <div className="space-y-2 max-h-[540px] overflow-y-auto">
                  {ctx.auditEntries.length === 0 ? (
                    <AdminListState loading={ctx.loadingAudit}>
                      {ctx.loadingAudit ? 'Đang tải kiểm toán…' : 'Chưa có bản ghi kiểm toán nào.'}
                    </AdminListState>
                  ) : (
                    ctx.auditEntries.map((en: any) => (
                      <div
                        key={en.id}
                        className="p-3.5 rounded-xl bg-[#0D0A14] ring-1 ring-[#221a35] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                          <span className="font-semibold text-[#FCD34D]">{en.action}</span> · Thực hiện bởi{' '}
                          <span className="font-semibold text-white">{en.actor}</span> → Mục tiêu:{' '}
                          <span className="text-[#38BDF8]">{en.target}</span>
                          {en.reason && <div className="text-[#949494] mt-0.5">Lý do: {en.reason}</div>}
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-[#949494] shrink-0">
                          {en.created_at ? new Date(en.created_at).toLocaleString('vi-VN') : ''}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
);

export default LogsTab;
