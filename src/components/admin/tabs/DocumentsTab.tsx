import React from 'react';
import { Trash2, Edit3, Search, RefreshCw, Check, ExternalLink, Cloud, Sparkles, Layers } from 'lucide-react';
import { getApiBaseUrl } from '../../../utils/apiConfig';

import { SUBJECT_OPTIONS, GRADE_LEVEL_OPTIONS, EXAM_TRACK_OPTIONS, AdminListState } from '../shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DocumentsTab: React.FC<{ ctx: any }> = ({ ctx }) => (
            <div className="space-y-4 hh-swap-panel">
              {/* Infinite Discord Vault & Turso Storage Telemetry Bar */}
              {ctx.tursoStats && (
                <div className="p-4 sm:p-5 rounded-xl bg-[#0D0A14] border border-[#221a35] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="text-xs font-medium text-[#949494] flex items-center gap-2">
                      <span>Kho Đề Vô Hạn Discord (#1556682296235393034) &amp; Chỉ Mục Bot SQLite</span>
                      <span className="px-2 py-0.2 rounded bg-[#13261C] text-[#3FC07A] ring-1 ring-[#23422D] text-[10px] font-bold">
                        ∞ Vô hạn
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-white tabular-nums">
                      Tổng kho: {(ctx.tursoStats.totalBytes / (1024 * 1024)).toFixed(2)} MB / ∞ Vô hạn (Lưu trữ trực tiếp trên Discord CDN #1556682296235393034)
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {ctx.duplicateDocsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          ctx.setDocSearch('');
                          ctx.setDocSubjectFilter('ALL');
                          ctx.setDocLevelFilter('ALL');
                          ctx.setDocTrackFilter('ALL');
                          ctx.setDocStatusFilter('DUPLICATE');
                          ctx.setDocPage(1);
                          ctx.setSelectedDocIds(
                            new Set(ctx.docs.filter((d: any) => d.is_duplicate_copy).map((d: any) => d.id))
                          );
                          ctx.showFeedback(
                            'success',
                            `Đã chọn tự động ${ctx.duplicateDocsCount} bản sao đề thi trùng lặp để bạn xử lý hoặc xóa 1-Click!`
                          );
                        }}
                        className="h-9 sm:h-8 px-3 rounded-lg bg-[#281F12] hover:bg-[#382B19] ring-1 ring-[#45341B] text-[#FCD34D] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer tabular-nums"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Chọn {ctx.duplicateDocsCount} bản trùng lặp</span>
                      </button>
                    )}
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch(`${getApiBaseUrl()}/api/documents/trigger_45s_scan`, {
                            method: 'POST',
                            headers: ctx.getAuthHeaders(),
                            body: JSON.stringify({ source: 'admin_hub' }),
                          });
                          const data = await res.json().catch(() => ({}));
                          if (!res.ok || data.success === false) {
                            ctx.showFeedback('error', data.error || data.message || `Yêu cầu thất bại (HTTP ${res.status})`);
                            return;
                          }
                          ctx.showFeedback(
                            'success',
                            data.message || `Đã chạy chu kỳ 45s quét các đề đã tổng hợp (${data.verified_docs || 0}/${data.total_docs || ctx.docs.length} đề chuẩn hóa)!`
                          );
                        } catch {
                          ctx.showFeedback('error', 'Không thể kích hoạt lô quét 45s');
                        }
                        await ctx.fetchDocs();
                      }}
                      disabled={ctx.loadingDocs}
                      className="h-9 sm:h-8 px-3 rounded-lg bg-[#13261C] hover:bg-[#1B3527] ring-1 ring-[#23422D] text-[#3FC07A] text-xs font-semibold flex items-center gap-1.5 cursor-pointer tabular-nums"
                      title="Mỗi 45s Bot sẽ tự động quét & chuẩn hóa các đề đã tổng hợp trong kho"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>🤖 Quét Lô 45s (Đề Đã Tổng Hợp)</span>
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch(`${getApiBaseUrl()}/api/documents/sync_pending`, {
                            method: 'POST',
                            headers: ctx.getAuthHeaders(),
                          });
                          const data = await res.json().catch(() => ({}));
                          if (!res.ok || data.success === false) {
                            ctx.showFeedback('error', data.error || data.message || `Yêu cầu thất bại (HTTP ${res.status})`);
                            return;
                          }
                          ctx.showFeedback(
                            'success',
                            data.message || 'Đã đồng bộ Kho Đề giữa Bot SQLite và Discord #database!'
                          );
                        } catch {
                          ctx.showFeedback('error', 'Không thể gọi đồng bộ Kho Đề');
                        }
                        await ctx.fetchDocs();
                      }}
                      disabled={ctx.loadingDocs}
                      className="h-9 sm:h-8 px-3 rounded-lg bg-[#14101F] hover:bg-[#221a35] ring-1 ring-[#32244d] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${ctx.loadingDocs ? 'animate-spin' : ''}`} />
                      <span>Đồng bộ Kho Đề</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Status Filter Pills (All / Unique / Duplicates / Pending Bot) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'ALL' as const, label: `Tất cả đề (${ctx.docs.length})` },
                    { id: 'UNIQUE' as const, label: `Đề gốc độc bản (${ctx.uniqueDocsCount})` },
                    { id: 'DUPLICATE' as const, label: `Bản sao trùng lặp (${ctx.duplicateDocsCount})` },
                    { id: 'PENDING_BOT' as const, label: `Chờ đồng bộ Bot (${ctx.pendingBotDocsCount})` },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        ctx.setDocStatusFilter(st.id);
                        ctx.setSelectedDocIds(new Set());
                        ctx.setDocPage(1);
                      }}
                      aria-pressed={ctx.docStatusFilter === st.id}
                      data-active={ctx.docStatusFilter === st.id}
                      className="hh-hub-chip whitespace-nowrap tabular-nums"
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
                <div className="text-xs text-[#949494] tabular-nums">
                  Hiển thị {ctx.paginatedDocs.length} / {ctx.filteredDocs.length} đề (Trang {ctx.docPage}/{ctx.totalDocPages})
                </div>
              </div>

              {/* Filter & Search Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 bg-[#0D0A14] ring-1 ring-[#221a35] p-3.5 rounded-xl">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#949494] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={ctx.docSearch}
                    onChange={(e) => {
                      ctx.setDocSearch(e.target.value);
                      ctx.setSelectedDocIds(new Set());
                      ctx.setDocPage(1);
                    }}
                    placeholder="Tìm tiêu đề, ID, trường, mô tả..."
                    className="w-full pl-8 pr-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white focus:outline-none focus:ring-[#FFB8E6]"
                  />
                </div>
                <select
                  value={ctx.docSubjectFilter}
                  onChange={(e) => {
                    ctx.setDocSubjectFilter(e.target.value);
                    ctx.setSelectedDocIds(new Set());
                    ctx.setDocPage(1);
                  }}
                  aria-label="Lọc theo môn học"
                  className="px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                >
                  <option value="ALL" className="bg-[#0D0A14]">Tất cả môn học ({ctx.docs.length})</option>
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value} className="bg-[#0D0A14]">
                      {s.label}
                    </option>
                  ))}
                </select>
                <select
                  value={ctx.docLevelFilter}
                  onChange={(e) => {
                    ctx.setDocLevelFilter(e.target.value);
                    ctx.setSelectedDocIds(new Set());
                    ctx.setDocPage(1);
                  }}
                  aria-label="Lọc theo khối lớp"
                  className="px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                >
                  <option value="ALL" className="bg-[#0D0A14]">Tất cả khối lớp</option>
                  {['12', '11', '10', '9', '8', '7', '6'].map((g) => (
                    <option key={g} value={g} className="bg-[#0D0A14]">
                      Khối lớp {g}
                    </option>
                  ))}
                </select>
                <select
                  value={ctx.docTrackFilter}
                  onChange={(e) => {
                    ctx.setDocTrackFilter(e.target.value);
                    ctx.setSelectedDocIds(new Set());
                    ctx.setDocPage(1);
                  }}
                  aria-label="Lọc theo phân ban đề thi"
                  className="px-3 py-2 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                >
                  <option value="ALL" className="bg-[#0D0A14]">Mọi phân ban (Thường / HSG / Chuyên / Quốc tế)</option>
                  {EXAM_TRACK_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value} className="bg-[#0D0A14]">
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Bulk Selection Action Bar */}
              <div className="p-3.5 rounded-xl bg-[#0D0A14] ring-1 ring-[#221a35] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#E2E2E2] cursor-pointer tabular-nums">
                    <input
                      type="checkbox"
                      checked={
                        ctx.filteredDocs.length > 0 &&
                        ctx.filteredDocs.every((d: any) => ctx.selectedDocIds.has(d.id))
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          ctx.setSelectedDocIds(new Set(ctx.filteredDocs.map((d: any) => d.id)));
                        } else {
                          ctx.setSelectedDocIds(new Set());
                        }
                      }}
                      className="accent-[#C4A6FF] w-4 h-4"
                    />
                    <span>
                      Chọn tất cả ({ctx.selectedDocIds.size}/{ctx.filteredDocs.length} đề đang chọn)
                    </span>
                  </label>
                </div>

                {ctx.selectedDocIds.size > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={ctx.bulkSubject}
                      onChange={(e) => ctx.setBulkSubject(e.target.value)}
                      className="px-2.5 py-1.5 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    >
                      <option value="">-- Đổi môn học --</option>
                      {SUBJECT_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value} className="bg-[#0D0A14]">
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={ctx.bulkLevel}
                      onChange={(e) => ctx.setBulkLevel(e.target.value)}
                      className="px-2.5 py-1.5 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    >
                      <option value="">-- Đổi khối lớp --</option>
                      {GRADE_LEVEL_OPTIONS.map((lvl) => (
                        <option key={lvl} value={lvl} className="bg-[#0D0A14]">
                          {lvl}
                        </option>
                      ))}
                    </select>
                    <select
                      value={ctx.bulkTrack}
                      onChange={(e) => ctx.setBulkTrack(e.target.value)}
                      className="px-2.5 py-1.5 bg-[#0B0911] ring-1 ring-[#32244d] rounded-lg text-xs text-white"
                    >
                      <option value="">-- Đổi phân ban --</option>
                      {EXAM_TRACK_OPTIONS.map((t) => (
                        <option key={t.value} value={t.value} className="bg-[#0D0A14]">
                          {t.value}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={ctx.submitting || ctx.bulkScanningDocs || ctx.scanningDocId !== null || ctx.archivingId !== null}
                      onClick={ctx.handleBulkScanDocs}
                      className="h-9 sm:h-8 px-3 rounded-lg bg-[#281F12] hover:bg-[#382B19] text-[#FCD34D] ring-1 ring-[#45341B] text-xs font-semibold flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer tabular-nums"
                      title="Quét tự động nội dung & chuẩn hóa nhãn phân loại cho các đề đang chọn"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${ctx.bulkScanningDocs ? 'animate-spin' : ''}`} />
                      <span>
                        {ctx.bulkScanningDocs
                          ? 'Đang quét đề...'
                          : `Quét & Chuẩn Hóa (${ctx.selectedDocIds.size})`}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={ctx.submitting || ctx.bulkScanningDocs || ctx.scanningDocId !== null || ctx.archivingId !== null}
                      onClick={() => ctx.handleBulkDocsAction('update')}
                      className="h-9 sm:h-8 px-3 rounded-lg bg-[#3FC07A] hover:bg-[#4CD088] text-[#0B0911] text-xs font-semibold flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer tabular-nums"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Áp dụng ({ctx.selectedDocIds.size})</span>
                    </button>
                    <button
                      type="button"
                      disabled={ctx.submitting || ctx.bulkScanningDocs || ctx.scanningDocId !== null || ctx.archivingId !== null}
                      onClick={() => ctx.handleBulkDocsAction('delete')}
                      className="h-9 sm:h-8 px-3 rounded-lg bg-[#9F1239] hover:bg-[#881337] text-white text-xs font-semibold flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer tabular-nums"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa ({ctx.selectedDocIds.size})</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Documents List (Paginated for 60fps DOM performance) */}
              <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                {ctx.loadingDocs ? (
                  <AdminListState loading>Đang tải kho đề…</AdminListState>
                ) : ctx.paginatedDocs.length === 0 ? (
                  <AdminListState>Không có đề thi nào phù hợp với bộ lọc.</AdminListState>
                ) : (
                  ctx.paginatedDocs.map((doc: any) => {
                    const checked = ctx.selectedDocIds.has(doc.id);
                    return (
                      <div
                        key={doc.id}
                        className={`p-3.5 rounded-xl ring-1 motion-safe:transition-colors duration-150 ease-out flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                          checked
                            ? 'bg-[#221a35] ring-[#32244d]'
                            : 'bg-[#0D0A14] hover:bg-[#14101F] ring-[#221a35]'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              ctx.setSelectedDocIds((prev: any) => {
                                const next = new Set(prev);
                                if (e.target.checked) next.add(doc.id);
                                else next.delete(doc.id);
                                return next;
                              });
                            }}
                            className="mt-1 accent-[#C4A6FF] w-4 h-4 shrink-0 cursor-pointer"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-0.5 text-[10px] font-mono tabular-nums font-semibold rounded bg-[#0B0911] text-[#C4A6FF] ring-1 ring-[#32244d]">
                                #{doc.id}
                              </span>
                              <span className="font-semibold text-sm text-white min-w-0 [overflow-wrap:anywhere]">{doc.title}</span>
                              <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#142234] text-[#38BDF8] ring-1 ring-[#233B59]">
                                {doc.subject}
                              </span>
                              <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#281F12] text-[#FCD34D] ring-1 ring-[#45341B]">
                                {doc.estimated_level}
                              </span>
                              <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#221a35] text-[#C4A6FF] ring-1 ring-[#32244d]">
                                {doc.exam_track || 'Thường'}
                              </span>
                              {doc.is_duplicate_copy && (
                                <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-[#2C1620] text-[#FDA4AF] ring-1 ring-[#4C2233]">
                                  Bản sao trùng lặp
                                </span>
                              )}
                              {doc.queue_status === 'pending_bot' && (
                                <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-[#281F12] text-[#FCD34D] ring-1 ring-[#45341B]">
                                  Chờ đồng bộ Bot
                                </span>
                              )}
                            </div>
                            {doc.notes && (
                              <p className="text-xs text-[#3FC07A] line-clamp-2">{doc.notes}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#949494] tabular-nums">
                              <span className="min-w-0 [overflow-wrap:anywhere]">Tệp: {doc.file_name}</span>
                              <span>· {ctx.formatBytes(doc.file_size_bytes)}</span>
                              {doc.school_or_department && <span>· Trường/Sở: {doc.school_or_department}</span>}
                              {doc.academic_year && <span>· Năm học: {doc.academic_year}</span>}
                              <span>· Tác giả: {doc.author_name || 'Thành viên Orbit'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-end lg:self-center">
                          <a
                            href={`${getApiBaseUrl()}/api/documents/${doc.id}/view`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1.5 rounded-lg bg-[#0B0911] hover:bg-[#221a35] ring-1 ring-[#32244d] text-[#E2E2E2] text-xs font-medium flex items-center gap-1 transition"
                            title="Mở xem trực tiếp tệp PDF đề thi"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Xem PDF</span>
                          </a>
                          <button
                            type="button"
                            disabled={ctx.scanningDocId === doc.id}
                            onClick={() => ctx.handleScanSingleDoc(doc)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#281F12] hover:bg-[#382B19] text-[#FCD34D] ring-1 ring-[#45341B] text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            title="Quét thẩm định nội dung, câu hỏi & chuẩn Bộ GD&ĐT 2025 của đề thi này"
                          >
                            <Sparkles className={`w-3.5 h-3.5 ${ctx.scanningDocId === doc.id ? 'animate-spin' : ''}`} />
                            <span>{ctx.scanningDocId === doc.id ? 'Đang quét...' : 'Quét đề'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => ctx.openEditDocModal(doc)}
                            className="px-3 py-1.5 rounded-lg bg-[#14101F] hover:bg-[#221a35] text-white ring-1 ring-[#32244d] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#C4A6FF]" />
                            <span>Sửa 100%</span>
                          </button>
                          <button
                            type="button"
                            disabled={ctx.archivingId === doc.id}
                            onClick={() => ctx.handleArchiveDoc(doc)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#142234] hover:bg-[#1D314B] text-[#38BDF8] ring-1 ring-[#233B59] text-xs font-medium flex items-center gap-1 transition cursor-pointer"
                            title="Offload tệp lên Discord Cloud"
                          >
                            <Cloud className="w-3.5 h-3.5" />
                            <span>{ctx.archivingId === doc.id ? 'Đang offload...' : 'Offload'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => ctx.handleDeleteDoc(doc)}
                            className="p-1.5 rounded-lg bg-[#2C1620] hover:bg-[#3D1D2B] text-[#FDA4AF] ring-1 ring-[#4C2233] transition cursor-pointer"
                            title="Xóa vĩnh viễn đề thi"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Pagination Footer */}
              {ctx.totalDocPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-[#949494] tabular-nums">
                    Trang <strong className="text-white">{ctx.docPage}</strong> / {ctx.totalDocPages} · Tổng {ctx.filteredDocs.length} đề
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={ctx.docPage <= 1}
                      onClick={() => ctx.setDocPage((p: any) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-lg bg-[#0D0A14] hover:bg-[#14101F] ring-1 ring-[#32244d] disabled:opacity-40 text-xs font-medium cursor-pointer"
                    >
                      ← Trang trước
                    </button>
                    <button
                      type="button"
                      disabled={ctx.docPage >= ctx.totalDocPages}
                      onClick={() => ctx.setDocPage((p: any) => Math.min(ctx.totalDocPages, p + 1))}
                      className="px-3 py-1.5 rounded-lg bg-[#0D0A14] hover:bg-[#14101F] ring-1 ring-[#32244d] disabled:opacity-40 text-xs font-medium cursor-pointer"
                    >
                      Trang sau →
                    </button>
                  </div>
                </div>
              )}
            </div>
);

export default DocumentsTab;
