import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useDeferredValue,
  useTransition,
} from 'react';
import {
  Search,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Save,
  FileText,
  X,
  ScrollText,
  Hash,
  Settings2,
  Users,
  Check,
  ChevronDown,
  Cloud,
  Crown,
  Sparkles,
  Layers,
} from 'lucide-react';
import {
  getApiBaseUrl,
  API_FETCH_HEADERS,
  setCustomApiUrl,
  notifyBotViaWebhookHandshake,
} from '../utils/apiConfig';
import { getDiscordAccessToken, getStoredDiscordUser } from '../utils/discordAuth';
import { getTursoStorageUsage, TursoStorageStats } from '../utils/tursoClient';
import {
  inspectTextSnippetClient,
  extractQuestionsPreviewClient,
  ExtractedQuestionItem,
  ClientInspectionReport,
} from '../utils/clientDocInspector';

interface BannedUser {
  user_id: string;
  username: string;
  display_name: string;
  avatar_url?: string;
  reason: string;
}

interface MemberRoleBadge {
  id: string;
  name: string;
  color: string;
  position: number;
}

interface DiscordMemberItem {
  user_id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  is_bot: boolean;
  is_owner?: boolean;
  is_admin?: boolean;
  top_role?: string;
  top_color?: string;
  roles?: MemberRoleBadge[];
  joined_at?: string;
  timed_out_until?: string | null;
}

interface DiscordRoleItem {
  id: string;
  name: string;
  color: string;
  color_int: number;
  position: number;
  hoist: boolean;
  mentionable: boolean;
  managed: boolean;
  is_default: boolean;
  permissions: string;
  permissions_list: string[];
  member_count: number;
  tier: 'bot' | 'divider' | 'staff' | 'honor' | 'grade' | 'member' | 'other' | 'default';
  editable: boolean;
}

interface GuildOption {
  id: string;
  name: string;
  member_count: number;
}

interface DiscordChannelItem {
  channel_id: string;
  name: string;
  raw_name?: string;
  kind?: 'text' | 'voice';
  category: string;
  category_id?: string;
  topic?: string;
  is_private?: boolean;
  position?: number;
}

interface AdminExamDocument {
  id: number;
  title: string;
  subject: string;
  file_name: string;
  file_size_bytes: number;
  estimated_level: string;
  exam_track?: string;
  academic_year?: string;
  school_or_department?: string;
  question_count: number;
  page_count: number;
  author_name: string;
  author_avatar?: string;
  timestamp: string;
  notes?: string;
  jump_url?: string;
  download_url?: string;
  is_chunked?: number;
  is_duplicate?: boolean;
  is_duplicate_copy?: boolean;
  duplicate_count?: number;
  queue_status?: string;
}

interface BotBridgeStatus {
  status?: string;
  bot_user?: string;
  bot_id?: string | number;
  ping_ms?: number;
  uptime_seconds?: number;
  bridge_mode?: string;
  web_connected?: boolean;
  last_web_signal_ts?: number;
  web_handshake_count?: number;
  webhook_id?: string;
}

interface AdminIdentity {
  is_admin?: boolean;
  user_id?: string | number;
  username?: string;
  display_name?: string;
  avatar_url?: string;
  role_name?: string;
  tier?: 'owner' | 'co_owner' | 'admin' | 'moderator';
  full_control?: boolean;
}

interface AdminPanelProps {
  onClose?: () => void;
  onRefreshParentDocs?: () => void;
}

type AdminTab = 'roles' | 'members' | 'documents' | 'channels' | 'config' | 'logs';

import {
  SUBJECT_OPTIONS,
  GRADE_LEVEL_OPTIONS,
  EXAM_TRACK_OPTIONS,
  ROLE_COLOR_SWATCHES,
  PERMISSION_PRESETS,
  TIER_META,
  AdminListState,
} from './admin/shared';

const RolesTab = React.lazy(() => import('./admin/tabs/RolesTab'));
const MembersTab = React.lazy(() => import('./admin/tabs/MembersTab'));
const DocumentsTab = React.lazy(() => import('./admin/tabs/DocumentsTab'));
const ChannelsTab = React.lazy(() => import('./admin/tabs/ChannelsTab'));
const ConfigTab = React.lazy(() => import('./admin/tabs/ConfigTab'));
const LogsTab = React.lazy(() => import('./admin/tabs/LogsTab'));

export const AdminPanel: React.FC<AdminPanelProps> = ({ onClose, onRefreshParentDocs }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('roles');
  const [isPendingTab, startTabTransition] = useTransition();
  const switchTab = useCallback((nextTab: AdminTab) => {
    startTabTransition(() => {
      setActiveTab(nextTab);
    });
  }, []);
  const [selectedGuildId, setSelectedGuildId] = useState<string>('1532265330079174697');
  const [guilds, setGuilds] = useState<GuildOption[]>([
    { id: '1532265330079174697', name: 'Orbit | Vietnam', member_count: 44 },
    { id: '1567904557076316250', name: 'Orbit | Toán', member_count: 2 },
  ]);
  const [adminIdentity, setAdminIdentity] = useState<AdminIdentity | null>(null);
  const [botBridgeStatus, setBotBridgeStatus] = useState<BotBridgeStatus | null>(null);
  const [botOnline, setBotOnline] = useState<boolean>(true);
  const [syncingSystem, setSyncingSystem] = useState<boolean>(false);
  const bootstrappedGuildRef = useRef<string>('');

  // Feedback Banner
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // ================= 1. ROLES STATE =================
  const [roles, setRoles] = useState<DiscordRoleItem[]>([]);
  const [loadingRoles, setLoadingRoles] = useState<boolean>(false);
  const [aligningRoles, setAligningRoles] = useState<boolean>(false);
  const [roleTierFilter, setRoleTierFilter] = useState<string>('ALL');
  const [roleSearch, setRoleSearch] = useState<string>('');

  // Create Role Form
  const [newRoleName, setNewRoleName] = useState<string>('');
  const [newRoleColor, setNewRoleColor] = useState<string>('#F59E0B');
  const [newRoleHoist, setNewRoleHoist] = useState<boolean>(true);
  const [newRoleMentionable, setNewRoleMentionable] = useState<boolean>(true);
  const [newRolePermPreset, setNewRolePermPreset] = useState<string>('none');

  // Edit Role Modal
  const [editingRole, setEditingRole] = useState<DiscordRoleItem | null>(null);
  const [editRoleName, setEditRoleName] = useState<string>('');
  const [editRoleColor, setEditRoleColor] = useState<string>('#F59E0B');
  const [editRoleHoist, setEditRoleHoist] = useState<boolean>(true);
  const [editRoleMentionable, setEditRoleMentionable] = useState<boolean>(true);
  const [editRolePermPreset, setEditRolePermPreset] = useState<string>('');

  // ================= 2. MEMBERS & MODERATION STATE =================
  const [members, setMembers] = useState<DiscordMemberItem[]>([]);
  const [loadingMembers, setLoadingMembers] = useState<boolean>(false);
  const [memberSearch, setMemberSearch] = useState<string>('');
  const [memberRoleFilter, setMemberRoleFilter] = useState<string>('ALL');
  const [selectedMemberForRoles, setSelectedMemberForRoles] = useState<DiscordMemberItem | null>(null);
  const [modalRoleSearch, setModalRoleSearch] = useState<string>('');
  const [togglingRoleId, setTogglingRoleId] = useState<string | null>(null);

  const [bans, setBans] = useState<BannedUser[]>([]);
  const [loadingBans, setLoadingBans] = useState<boolean>(false);
  const [targetUserId, setTargetUserId] = useState<string>('');
  const [modReason, setModReason] = useState<string>('');
  const [muteDuration, setMuteDuration] = useState<number>(600);
  const [deleteMsgDays, setDeleteMsgDays] = useState<number>(0);

  // ================= 3. DOCUMENTS STATE =================
  const [docs, setDocs] = useState<AdminExamDocument[]>([]);
  const [loadingDocs, setLoadingDocs] = useState<boolean>(false);
  const [docSearch, setDocSearch] = useState<string>('');
  const [docSubjectFilter, setDocSubjectFilter] = useState<string>('ALL');
  const [docLevelFilter, setDocLevelFilter] = useState<string>('ALL');
  const [docTrackFilter, setDocTrackFilter] = useState<string>('ALL');
  const [docStatusFilter, setDocStatusFilter] = useState<'ALL' | 'UNIQUE' | 'DUPLICATE' | 'PENDING_BOT'>('ALL');
  const [docPage, setDocPage] = useState<number>(1);
  const DOC_PAGE_SIZE = 30;
  const [selectedDocIds, setSelectedDocIds] = useState<Set<number>>(new Set());
  const [bulkSubject, setBulkSubject] = useState<string>('');
  const [bulkLevel, setBulkLevel] = useState<string>('');
  const [bulkTrack, setBulkTrack] = useState<string>('');
  const [tursoStats, setTursoStats] = useState<TursoStorageStats | null>(null);
  const [archivingId, setArchivingId] = useState<number | null>(null);

  // Edit Document Modal (100% fields)
  const [editingDoc, setEditingDoc] = useState<AdminExamDocument | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editSubject, setEditSubject] = useState<string>('MATHEMATICS');
  const [editLevel, setEditLevel] = useState<string>('Khối 12 (Ôn thi THPT)');
  const [editTrack, setEditTrack] = useState<string>('Thường');
  const [editYear, setEditYear] = useState<string>('');
  const [editSchool, setEditSchool] = useState<string>('');
  const [editAuthorName, setEditAuthorName] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');

  // ================= 4. CHANNELS & PANELS STATE =================
  const [channels, setChannels] = useState<DiscordChannelItem[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [loadingChannels, setLoadingChannels] = useState<boolean>(false);
  const [channelSearch, setChannelSearch] = useState<string>('');
  const [channelKindFilter, setChannelKindFilter] = useState<'ALL' | 'PUBLIC' | 'PRIVATE' | 'TEXT' | 'VOICE'>('ALL');
  const [newChannelName, setNewChannelName] = useState<string>('');
  const [newChannelKind, setNewChannelKind] = useState<'voice' | 'text'>('text');
  const [newChannelCategoryId, setNewChannelCategoryId] = useState<string>('');
  const [newChannelLimit, setNewChannelLimit] = useState<number>(0);
  const [newChannelTopic, setNewChannelTopic] = useState<string>('');
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [announceTitle, setAnnounceTitle] = useState<string>('');
  const [announceMsg, setAnnounceMsg] = useState<string>('');
  const [announceColor, setAnnounceColor] = useState<string>('#C6F24E');
  const [refreshingPanels, setRefreshingPanels] = useState<boolean>(false);

  // ================= 5. CONFIG & SYSTEM STATE =================
  const [configData, setConfigData] = useState<{
    bot?: Record<string, unknown>;
    runtime?: Record<string, unknown>;
    config?: Record<string, unknown>;
  } | null>(null);
  const [loadingConfig, setLoadingConfig] = useState<boolean>(false);
  const [customUrlInput, setCustomUrlInput] = useState<string>(() => getApiBaseUrl());
  const [testingUrl, setTestingUrl] = useState<boolean>(false);
  const [reloadingBot, setReloadingBot] = useState<boolean>(false);

  // ================= 5B. SYSTEM UPGRADE (3-REPO OTA SYNC) & EXAM SCANNER STATE =================
  const [updateStatus, setUpdateStatus] = useState<{
    local_hash?: string;
    remote_hash?: string;
    has_update?: boolean;
    github_api_online?: boolean;
    commits?: string[];
    checked_at?: string;
    message?: string;
    repos?: Array<{
      id: string;
      label: string;
      slug: string;
      url: string;
      online: boolean;
      hash: string;
      message: string;
      committed_at?: string;
    }>;
  } | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState<boolean>(false);
  const [applyingUpdate, setApplyingUpdate] = useState<boolean>(false);

  const [scanningDocId, setScanningDocId] = useState<number | null>(null);
  const [bulkScanningDocs, setBulkScanningDocs] = useState<boolean>(false);
  const [scannedDocModal, setScannedDocModal] = useState<{
    doc: AdminExamDocument;
    report: ClientInspectionReport;
    questions: ExtractedQuestionItem[];
    answerMap: Record<number, string>;
  } | null>(null);
  const [applyingScannedDoc, setApplyingScannedDoc] = useState<boolean>(false);

  // ================= 6. LOGS & AUDIT STATE =================
  const [logSubView, setLogSubView] = useState<'console' | 'audit'>('console');
  const [logLines, setLogLines] = useState<string[]>([]);
  const [logLevel, setLogLevel] = useState<'ALL' | 'INFO' | 'WARNING' | 'ERROR'>('ALL');
  const [logCount, setLogCount] = useState<number>(200);
  const [logSize, setLogSize] = useState<number>(0);
  const [logFilter, setLogFilter] = useState<string>('');
  const [loadingLogs, setLoadingLogs] = useState<boolean>(false);
  const [autoRefreshLogs, setAutoRefreshLogs] = useState<boolean>(false);
  const [auditEntries, setAuditEntries] = useState<
    Array<{ id: string; action: string; actor: string; target: string; reason: string; created_at: string }>
  >([]);
  const [loadingAudit, setLoadingAudit] = useState<boolean>(false);

  const showFeedback = useCallback((type: 'success' | 'error', text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => {
      setStatusMsg((prev) => (prev?.text === text ? null : prev));
    }, 6500);
  }, []);

  const getAuthHeaders = useCallback((): Record<string, string> => {
    const token = getDiscordAccessToken();
    const headers: Record<string, string> = {
      ...API_FETCH_HEADERS,
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }, []);

  // Escape key closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingRole) setEditingRole(null);
        else if (editingDoc) setEditingDoc(null);
        else if (selectedMemberForRoles) setSelectedMemberForRoles(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingRole, editingDoc, selectedMemberForRoles]);

  // ================= FETCHERS =================
  const fetchRoles = useCallback(
    async (guildId: string = selectedGuildId, forceLive: boolean = false) => {
      setLoadingRoles(true);
      setLoadingChannels(true);
      setLoadingBans(true);
      try {
        const apiBase = getApiBaseUrl();
        const qs = new URLSearchParams({ guild_id: guildId });
        if (forceLive) qs.set('live', '1');
        const res = await fetch(`${apiBase}/api/admin/roles?${qs.toString()}`, {
          headers: getAuthHeaders(),
        });
        const data = await res.json();
        if (res.ok && data.roles) {
          setRoles(data.roles);
          if (Array.isArray(data.guilds) && data.guilds.length > 0) {
            setGuilds(data.guilds);
          }
        } else {
          showFeedback('error', data.error || data.message || 'Không thể tải danh sách Role');
        }
      } catch {
        showFeedback('error', 'Lỗi kết nối tới máy chủ khi tải hệ thống Role');
      } finally {
        setLoadingRoles(false);
        setLoadingChannels(false);
        setLoadingBans(false);
      }
    },
    [selectedGuildId, getAuthHeaders, showFeedback]
  );

  const fetchMembers = useCallback(
    async (searchQuery: string = '', guildId: string = selectedGuildId, forceLive: boolean = false) => {
      setLoadingMembers(true);
      try {
        const apiBase = getApiBaseUrl();
        const qs = new URLSearchParams({
          limit: '150',
          guild_id: guildId,
        });
        if (searchQuery.trim()) qs.set('search', searchQuery.trim());
        if (forceLive) qs.set('live', '1');
        const res = await fetch(`${apiBase}/api/admin/members?${qs.toString()}`, {
          headers: getAuthHeaders(),
        });
        const data = await res.json();
        if (res.ok && data.members) {
          setMembers(data.members);
        }
      } catch {
        /* ignore */
      } finally {
        setLoadingMembers(false);
      }
    },
    [selectedGuildId, getAuthHeaders]
  );

  const fetchBans = useCallback(async () => {
    setLoadingBans(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/bans`, { headers: getAuthHeaders() });
      const data = await res.json();
      if (res.ok && data.bans) {
        setBans(data.bans);
      }
    } catch {
      /* ignore */
    } finally {
      setLoadingBans(false);
    }
  }, [getAuthHeaders]);

  const fetchDocs = useCallback(async () => {
    setLoadingDocs(true);
    try {
      const apiBase = getApiBaseUrl();
      const [res, tursoUsage] = await Promise.all([
        fetch(`${apiBase}/api/documents?limit=1000`, { headers: API_FETCH_HEADERS }),
        getTursoStorageUsage(),
      ]);
      const data = await res.json();
      if (res.ok && data.documents) {
        setDocs(data.documents);
      }
      setTursoStats(tursoUsage);
    } catch {
      showFeedback('error', 'Không thể tải danh sách đề thi');
    } finally {
      setLoadingDocs(false);
    }
  }, [showFeedback]);

  const fetchChannels = useCallback(
    async (guildId: string = selectedGuildId, forceLive: boolean = false) => {
      setLoadingChannels(true);
      try {
        const apiBase = getApiBaseUrl();
        const qs = new URLSearchParams({ guild_id: guildId });
        if (forceLive) qs.set('live', '1');
        const res = await fetch(`${apiBase}/api/admin/channels?${qs.toString()}`, {
          headers: getAuthHeaders(),
        });
        const data = await res.json();
        if (res.ok && data.channels) {
          setChannels(data.channels);
          if (Array.isArray(data.categories)) {
            setCategories(data.categories);
          }
          const firstText = data.channels.find((c: DiscordChannelItem) => c.kind !== 'voice');
          if (!selectedChannelId && firstText) {
            setSelectedChannelId(firstText.channel_id);
          }
        }
      } catch {
        /* ignore */
      } finally {
        setLoadingChannels(false);
      }
    },
    [selectedGuildId, selectedChannelId, getAuthHeaders]
  );

  const fetchConfig = useCallback(async (forceLive: boolean = false) => {
    setLoadingConfig(true);
    try {
      const apiBase = getApiBaseUrl();
      const suffix = forceLive ? '?live=1' : '';
      const [cfgRes, stRes, updRes] = await Promise.allSettled([
        fetch(`${apiBase}/api/admin/config${suffix}`, { headers: getAuthHeaders() }),
        fetch(`${apiBase}/api/status`, { headers: API_FETCH_HEADERS }),
        fetch(`${apiBase}/api/system/update_status${suffix}`, { headers: getAuthHeaders() }),
      ]);
      if (cfgRes.status === 'fulfilled' && cfgRes.value.ok) {
        setConfigData(await cfgRes.value.json());
      }
      if (stRes.status === 'fulfilled' && stRes.value.ok) {
        const stData = await stRes.value.json();
        setBotBridgeStatus(stData);
        setBotOnline(stData.bridge_mode !== 'vercel_cloud_standby');
      }
      if (updRes.status === 'fulfilled' && updRes.value.ok) {
        const updData = await updRes.value.json();
        if (updData) setUpdateStatus(updData);
      }
    } catch {
      /* ignore */
    } finally {
      setLoadingConfig(false);
    }
  }, [getAuthHeaders]);

  const fetchLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/logs?lines=${logCount}&level=${logLevel}`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.lines) {
        setLogLines(data.lines);
        setLogSize(data.log_size_bytes || 0);
      }
    } catch {
      /* ignore */
    } finally {
      setLoadingLogs(false);
    }
  }, [getAuthHeaders, logCount, logLevel]);

  const fetchAuditLogs = useCallback(async () => {
    setLoadingAudit(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/audit-logs?limit=60`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.entries) {
        setAuditEntries(data.entries);
      }
    } catch {
      /* ignore */
    } finally {
      setLoadingAudit(false);
    }
  }, [getAuthHeaders]);

  /**
   * Nạp hợp nhất toàn bộ dữ liệu Admin Hub trong 1 request duy nhất (/api/admin/bootstrap)
   * giúp loại bỏ hoàn toàn hiện tượng thác nước (Waterfall) và chuyển tab 0ms!
   */
  const fetchAdminBootstrap = useCallback(
    async (guildId: string = selectedGuildId, forceLive: boolean = false) => {
      setLoadingRoles(true);
      setLoadingChannels(true);
      setLoadingBans(true);
      try {
        const apiBase = getApiBaseUrl();
        const qs = new URLSearchParams({ guild_id: guildId });
        if (forceLive) qs.set('live', '1');
        const res = await fetch(`${apiBase}/api/admin/bootstrap?${qs.toString()}`, {
          headers: getAuthHeaders(),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.admin) setAdminIdentity(data.admin);
          if (data.status) {
            setBotBridgeStatus(data.status);
            setBotOnline(Boolean(data.bot_online ?? (data.status.bridge_mode !== 'vercel_cloud_standby')));
          }
          if (data.roles_data?.roles) {
            setRoles(data.roles_data.roles);
            if (Array.isArray(data.roles_data.guilds) && data.roles_data.guilds.length > 0) {
              setGuilds(data.roles_data.guilds);
            }
          }
          if (data.members_data?.members) {
            setMembers(data.members_data.members);
          }
          if (data.bans_data?.bans) {
            setBans(data.bans_data.bans);
          }
          if (data.channels_data?.channels) {
            setChannels(data.channels_data.channels);
            if (Array.isArray(data.channels_data.categories)) {
              setCategories(data.channels_data.categories);
            }
            const firstText = data.channels_data.channels.find((c: DiscordChannelItem) => c.kind !== 'voice');
            if (!selectedChannelId && firstText) {
              setSelectedChannelId(firstText.channel_id);
            }
          }
          if (data.config_data) {
            setConfigData(data.config_data);
          }
          if (data.update_status) {
            setUpdateStatus(data.update_status);
          }
          bootstrappedGuildRef.current = guildId;
          return;
        }
      } catch {
        /* fallback bên dưới */
      } finally {
        setLoadingRoles(false);
        setLoadingChannels(false);
        setLoadingBans(false);
      }
      // Fallback nếu chạy trên bản cũ chưa có /api/admin/bootstrap
      await Promise.allSettled([
        fetchRoles(guildId, forceLive),
        fetchMembers('', guildId, forceLive),
        fetchBans(),
        fetchChannels(guildId, forceLive),
        fetchConfig(forceLive),
      ]);
      bootstrappedGuildRef.current = guildId;
    },
    [selectedGuildId, selectedChannelId, getAuthHeaders, fetchRoles, fetchMembers, fetchBans, fetchChannels, fetchConfig]
  );

  const handleFullSystemSync = useCallback(async () => {
    setSyncingSystem(true);
    try {
      const apiBase = getApiBaseUrl();
      const stored = getStoredDiscordUser();
      const [whRes, syncDocRes] = await Promise.allSettled([
        notifyBotViaWebhookHandshake({
          event: 'manual_sync',
          view: 'dashboard',
          tab: 'admin',
          username: stored?.global_name || stored?.username || 'Admin Orbit',
          userId: stored?.id,
          force: true,
        }),
        fetch(`${apiBase}/api/documents/sync_pending`, {
          method: 'POST',
          headers: getAuthHeaders(),
        }).then((r) => r.json().catch(() => ({}))),
      ]);

      await Promise.allSettled([
        fetchAdminBootstrap(selectedGuildId, true),
        fetchDocs(),
      ]);
      onRefreshParentDocs?.();

      const syncedPending =
        syncDocRes.status === 'fulfilled' ? Number(syncDocRes.value?.synced_pending || 0) : 0;
      const whOk = whRes.status === 'fulfilled' && whRes.value.ok;
      showFeedback(
        'success',
        `Đã đồng bộ 2 chiều trực tiếp Bot ↔ Web (Bảo mật 7 Lớp · Kho đề #1556682296235393034)${
          syncedPending > 0 ? ` · Đã đồng bộ ${syncedPending} đề chờ lên Discord` : ''
        }${whOk ? ' · Tín hiệu Bot Active!' : '!'}`
      );
    } catch {
      showFeedback('error', 'Không thể thực hiện đồng bộ toàn hệ thống.');
    } finally {
      setSyncingSystem(false);
    }
  }, [selectedGuildId, getAuthHeaders, fetchAdminBootstrap, fetchDocs, onRefreshParentDocs, showFeedback]);

  // Khởi tạo song song 1 lần khi mở Admin Hub hoặc khi đổi Máy chủ Discord
  useEffect(() => {
    if (bootstrappedGuildRef.current !== selectedGuildId) {
      fetchAdminBootstrap(selectedGuildId, false);
      fetchDocs();
    }
  }, [selectedGuildId, fetchAdminBootstrap, fetchDocs]);

  // Chỉ tải Logs / Audit khi người dùng mở sang tab Logs
  useEffect(() => {
    if (activeTab === 'logs') {
      if (logSubView === 'console') fetchLogs();
      else fetchAuditLogs();
    }
  }, [activeTab, logSubView, fetchLogs, fetchAuditLogs]);

  // Reset trang kho đề về 1 khi thay đổi bộ lọc
  useEffect(() => {
    setDocPage(1);
  }, [docSearch, docSubjectFilter, docLevelFilter, docTrackFilter, docStatusFilter]);

  useEffect(() => {
    if (activeTab !== 'logs' || !autoRefreshLogs || logSubView !== 'console') return;
    const timer = setInterval(fetchLogs, 4000);
    return () => clearInterval(timer);
  }, [activeTab, autoRefreshLogs, logSubView, fetchLogs]);

  // ================= ROLE ACTIONS =================
  const handleAlignRoles = async () => {
    setAligningRoles(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/roles/align`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ guild_id: selectedGuildId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã căn chỉnh chuẩn toàn bộ hệ thống Role!');
        fetchRoles(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể căn chỉnh hệ thống Role');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi căn chỉnh hệ thống Role');
    } finally {
      setAligningRoles(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) {
      showFeedback('error', 'Vui lòng nhập tên Role mới');
      return;
    }
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/roles`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          guild_id: selectedGuildId,
          name: newRoleName.trim(),
          color: newRoleColor,
          hoist: newRoleHoist,
          mentionable: newRoleMentionable,
          permissions_preset: newRolePermPreset,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã tạo Role mới thành công!');
        setNewRoleName('');
        fetchRoles(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể tạo Role');
      }
    } catch {
      showFeedback('error', 'Lỗi mạng khi tạo Role');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickPatchRole = async (roleId: string, patch: Record<string, unknown>) => {
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/roles/${roleId}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ guild_id: selectedGuildId, ...patch }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã cập nhật Role!');
        fetchRoles(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể cập nhật Role');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi cập nhật Role');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveRoleModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole) return;
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        guild_id: selectedGuildId,
        name: editRoleName.trim(),
        color: editRoleColor,
        hoist: editRoleHoist,
        mentionable: editRoleMentionable,
      };
      if (editRolePermPreset) {
        payload.permissions_preset = editRolePermPreset;
      }
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/roles/${editingRole.id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã lưu cấu hình Role!');
        setEditingRole(null);
        fetchRoles(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể lưu cấu hình Role');
      }
    } catch {
      showFeedback('error', 'Lỗi mạng khi lưu cấu hình Role');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRole = async (role: DiscordRoleItem) => {
    if (!window.confirm(`Bạn có chắc chắn muốn XÓA Role "${role.name}" khỏi máy chủ?`)) return;
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(
        `${apiBase}/api/admin/roles/${role.id}?guild_id=${encodeURIComponent(selectedGuildId)}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || `Đã xóa Role ${role.name}`);
        fetchRoles(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể xóa Role');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi xóa Role');
    } finally {
      setSubmitting(false);
    }
  };

  // ================= MEMBER ROLE & MODERATION ACTIONS =================
  const handleToggleMemberRole = async (member: DiscordMemberItem, roleId: string) => {
    setTogglingRoleId(roleId);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/members/${member.user_id}/roles`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          guild_id: selectedGuildId,
          action: 'toggle',
          role_id: roleId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã cập nhật Role thành viên!');
        const updatedRoles: MemberRoleBadge[] = data.roles || [];
        setMembers((prev) =>
          prev.map((m) => (m.user_id === member.user_id ? { ...m, roles: updatedRoles } : m))
        );
        setSelectedMemberForRoles((prev) =>
          prev && prev.user_id === member.user_id ? { ...prev, roles: updatedRoles } : prev
        );
        fetchRoles(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể thay đổi Role cho thành viên');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi cấp/gỡ Role');
    } finally {
      setTogglingRoleId(null);
    }
  };

  const handleModAction = async (
    endpoint: 'ban' | 'unban' | 'kick' | 'timeout',
    extraPayload: Record<string, unknown> = {},
    overrideUserId?: string
  ) => {
    const uid = (overrideUserId || targetUserId).trim();
    if (!uid) {
      showFeedback('error', 'Vui lòng chọn thành viên hoặc nhập Discord User ID!');
      return;
    }
    if (
      (endpoint === 'kick' || endpoint === 'ban') &&
      !window.confirm(`Xác nhận ${endpoint === 'ban' ? 'Ban vĩnh viễn' : 'Kick'} tài khoản ${uid}?`)
    ) {
      return;
    }
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/${endpoint}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          user_id: uid,
          reason: modReason.trim() || undefined,
          ...extraPayload,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã thực thi lệnh thành công!');
        fetchBans();
        fetchMembers(memberSearch, selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể thực thi lệnh kỷ luật');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối tới Bot API');
    } finally {
      setSubmitting(false);
    }
  };

  // ================= DOCUMENT ACTIONS =================
  const openEditDocModal = (doc: AdminExamDocument) => {
    setEditingDoc(doc);
    setEditTitle(doc.title || '');
    setEditSubject(doc.subject || 'MATHEMATICS');
    setEditLevel(doc.estimated_level || 'Khối 12 (Ôn thi THPT)');
    setEditTrack(doc.exam_track || 'Thường');
    setEditYear(doc.academic_year || '');
    setEditSchool(doc.school_or_department || '');
    setEditAuthorName(doc.author_name || '');
    setEditNotes(doc.notes || '');
  };

  const handleSaveDocEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/documents/${editingDoc.id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: editTitle.trim(),
          subject: editSubject,
          estimated_level: editLevel,
          exam_track: editTrack,
          academic_year: editYear.trim(),
          school_or_department: editSchool.trim(),
          author_name: editAuthorName.trim(),
          notes: editNotes.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || `Đã cập nhật đề thi #${editingDoc.id}!`);
        setDocs((prev) =>
          prev.map((d) =>
            d.id === editingDoc.id
              ? {
                  ...d,
                  title: editTitle.trim(),
                  subject: editSubject,
                  estimated_level: editLevel,
                  exam_track: editTrack,
                  academic_year: editYear.trim(),
                  school_or_department: editSchool.trim(),
                  author_name: editAuthorName.trim(),
                  notes: editNotes.trim(),
                }
              : d
          )
        );
        setEditingDoc(null);
        onRefreshParentDocs?.();
      } else {
        showFeedback('error', data.error || 'Không thể lưu chỉnh sửa đề thi');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi lưu đề thi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDoc = async (doc: AdminExamDocument) => {
    if (!window.confirm(`Xác nhận XÓA VĨNH VIỄN đề thi #${doc.id}: "${doc.title}"?`)) return;
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/documents/${doc.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message);
        setDocs((prev) => prev.filter((d) => d.id !== doc.id));
        setSelectedDocIds((prev) => {
          const next = new Set(prev);
          next.delete(doc.id);
          return next;
        });
        onRefreshParentDocs?.();
      } else {
        showFeedback('error', data.error || 'Không thể xóa đề thi');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi xóa đề thi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkDocsAction = async (action: 'delete' | 'update') => {
    const ids = Array.from(selectedDocIds);
    if (ids.length === 0) {
      showFeedback('error', 'Vui lòng tích chọn ít nhất 1 đề thi!');
      return;
    }
    if (
      action === 'delete' &&
      !window.confirm(`Bạn có chắc chắn muốn XÓA HÀNG LOẠT ${ids.length} đề thi đã chọn?`)
    ) {
      return;
    }
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const payload: Record<string, unknown> = {
        action,
        doc_ids: ids,
      };
      if (action === 'update') {
        if (bulkSubject) payload.subject = bulkSubject;
        if (bulkLevel) payload.estimated_level = bulkLevel;
        if (bulkTrack) payload.exam_track = bulkTrack;
      }
      const res = await fetch(`${apiBase}/api/admin/documents/bulk`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã thực thi thao tác hàng loạt!');
        setSelectedDocIds(new Set());
        fetchDocs();
        onRefreshParentDocs?.();
      } else {
        showFeedback('error', data.error || 'Không thể thực hiện thao tác hàng loạt');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi xử lý hàng loạt');
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchiveDoc = async (doc: AdminExamDocument) => {
    setArchivingId(doc.id);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/documents/${doc.id}/archive`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message);
        fetchDocs();
      } else {
        showFeedback('error', data.error || 'Offload thất bại');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi offload đề thi');
    } finally {
      setArchivingId(null);
    }
  };

  // ================= CHANNEL & PANEL ACTIONS =================
  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) {
      showFeedback('error', 'Vui lòng nhập tên kênh cần tạo');
      return;
    }
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/channels`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          guild_id: selectedGuildId,
          name: newChannelName.trim(),
          kind: newChannelKind,
          category_id: newChannelCategoryId || undefined,
          user_limit: newChannelKind === 'voice' ? newChannelLimit : 0,
          topic: newChannelKind === 'text' ? newChannelTopic.trim() : '',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || `Đã tạo kênh #${data.name}!`);
        setNewChannelName('');
        setNewChannelTopic('');
        fetchChannels(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể tạo kênh');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi tạo kênh');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleChannelLock = async (ch: DiscordChannelItem) => {
    const mode = ch.is_private ? 'open' : 'lock';
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/channels/${ch.channel_id}/lockdown`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message);
        fetchChannels(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể đổi trạng thái khóa kênh');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi khóa/mở khóa kênh');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteChannel = async (ch: DiscordChannelItem) => {
    if (!window.confirm(`Bạn có chắc chắn muốn XÓA kênh "${ch.name}" khỏi máy chủ?`)) return;
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/channels/${ch.channel_id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message);
        fetchChannels(selectedGuildId);
      } else {
        showFeedback('error', data.error || 'Không thể xóa kênh');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi xóa kênh');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefreshDiscordPanels = async (target: 'all' | 'info' | 'intake' | 'search') => {
    setRefreshingPanels(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/admin/panels/refresh`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ target }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã làm mới các bảng điều khiển trên Discord!');
      } else {
        showFeedback('error', data.error || 'Không thể làm mới bảng điều khiển');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi làm mới bảng điều khiển Discord');
    } finally {
      setRefreshingPanels(false);
    }
  };

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChannelId || !announceMsg.trim()) {
      showFeedback('error', 'Vui lòng chọn kênh đích và nhập nội dung thông báo!');
      return;
    }
    setSubmitting(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/notify`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          channel_id: selectedChannelId,
          title: announceTitle.trim() || 'THÔNG BÁO TỪ BAN QUẢN TRỊ ORBIT',
          message: announceMsg.trim(),
          color: announceColor,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', 'Đã phát sóng thông báo lên kênh Discord thành công!');
        setAnnounceTitle('');
        setAnnounceMsg('');
      } else {
        showFeedback('error', data.error || 'Không thể gửi thông báo');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi gửi thông báo');
    } finally {
      setSubmitting(false);
    }
  };

  // ================= SYSTEM ACTIONS =================
  const handleHotReload = async () => {
    setReloadingBot(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/system/reload`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback('success', data.message || 'Đã Hot-Reload toàn bộ Cogs thành công!');
        fetchConfig();
      } else {
        showFeedback('error', data.error || 'Hot-Reload thất bại');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi Hot-Reload');
    } finally {
      setReloadingBot(false);
    }
  };

  const handleSaveApiEndpoint = async (urlToSave: string) => {
    if (testingUrl) return;
    const clean = urlToSave.trim().replace(/\/+$/, '');
    setTestingUrl(true);
    try {
      const res = await fetch(`${clean}/api/status`, {
        headers: API_FETCH_HEADERS,
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        setCustomApiUrl(clean);
        setCustomUrlInput(clean);
        showFeedback('success', `Đã kết nối và lưu cổng API: ${clean || 'Vercel Cloud Bridge'}`);
        fetchConfig();
      } else {
        showFeedback('error', `Máy chủ trả về mã lỗi HTTP ${res.status}`);
      }
    } catch {
      setCustomApiUrl(clean);
      setCustomUrlInput(clean);
      showFeedback('success', `Đã lưu cấu hình địa chỉ API: ${clean || 'Mặc định'}`);
    } finally {
      setTestingUrl(false);
    }
  };

  // ================= SYSTEM UPGRADE (3-REPO OTA SYNC) & EXAM SCANNER ACTIONS =================
  const handleCheckSystemUpdate = async () => {
    setCheckingUpdate(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/system/check_update`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data) {
        setUpdateStatus(data);
        showFeedback(
          'success',
          data.message || 'Đã kiểm tra trạng thái phiên bản trên cả 3 kho GitHub (hyproject, Hyperhub, hyperhub-bot)!'
        );
      } else {
        showFeedback('error', data.error || 'Không thể kiểm tra bản cập nhật');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi kiểm tra bản cập nhật hệ thống');
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleApplySystemUpgrade = async () => {
    setApplyingUpdate(true);
    try {
      const apiBase = getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/system/apply_update`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showFeedback(
          'success',
          data.message ||
            'Đã kích hoạt nâng cấp OTA & đồng bộ cả 3 repo (hyproject, Hyperhub, hyperhub-bot) qua Cầu nối Bảo mật 7 Lớp!'
        );
        await handleCheckSystemUpdate();
        fetchConfig(true);
      } else {
        showFeedback('error', data.error || 'Không thể kích hoạt nâng cấp hệ thống');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi kích hoạt nâng cấp OTA');
    } finally {
      setApplyingUpdate(false);
    }
  };

  const mapExamTypeToTrack = (examType: string): string => {
    if (/QUOC_TE|SAT|IELTS|OLYMPIAD/i.test(examType)) return 'Quốc tế';
    if (/CHUYEN/i.test(examType)) return 'Chuyên';
    if (/HSG/i.test(examType)) return 'HSG';
    return 'Thường';
  };

  const handleScanSingleDoc = async (doc: AdminExamDocument) => {
    setScanningDocId(doc.id);
    try {
      const apiBase = getApiBaseUrl();
      let rawText = `${doc.title}\n${doc.notes || ''}\n${doc.school_or_department || ''}`;
      try {
        const res = await fetch(`${apiBase}/api/documents/${doc.id}/content`, {
          headers: API_FETCH_HEADERS,
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.raw_text && String(data.raw_text).trim().length > 20) {
            rawText = String(data.raw_text);
          }
        }
      } catch {
        /* fallback sang tiêu đề + ghi chú */
      }

      const report = await inspectTextSnippetClient(doc.file_name || doc.title, rawText);
      const extracted = extractQuestionsPreviewClient(rawText, 50);
      setScannedDocModal({
        doc,
        report,
        questions: extracted.questions,
        answerMap: extracted.answerMap,
      });
      showFeedback(
        'success',
        `Đã quét xong đề #${doc.id}: ${report.shortLabel} (${report.questionCount} câu hỏi)!`
      );
    } catch {
      showFeedback('error', `Không thể quét đề thi #${doc.id}`);
    } finally {
      setScanningDocId(null);
    }
  };

  const handleApplyScannedDocReport = async () => {
    if (!scannedDocModal) return;
    setApplyingScannedDoc(true);
    try {
      const { doc, report } = scannedDocModal;
      const track = mapExamTypeToTrack(report.examType);
      const apiBase = getApiBaseUrl();
      const payload = {
        title: doc.title,
        subject: report.detectedSubject || doc.subject,
        estimated_level: report.estimatedLevel || doc.estimated_level,
        exam_track: track,
        academic_year: report.academicYear || doc.academic_year || '',
        school_or_department: report.schoolOrDepartment || doc.school_or_department || '',
        author_name: doc.author_name || '',
        notes: report.examDescription || report.summary || doc.notes || '',
      };
      const res = await fetch(`${apiBase}/api/admin/documents/${doc.id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDocs((prev) =>
          prev.map((d) =>
            d.id === doc.id
              ? {
                  ...d,
                  subject: payload.subject,
                  estimated_level: payload.estimated_level,
                  exam_track: payload.exam_track,
                  academic_year: payload.academic_year,
                  school_or_department: payload.school_or_department,
                  notes: payload.notes,
                }
              : d
          )
        );
        showFeedback(
          'success',
          `Đã áp dụng kết quả quét & chuẩn hóa đề thi #${doc.id} (${report.shortLabel})!`
        );
        setScannedDocModal(null);
        onRefreshParentDocs?.();
      } else {
        showFeedback('error', data.error || 'Không thể lưu kết quả quét đề');
      }
    } catch {
      showFeedback('error', 'Lỗi kết nối khi áp dụng kết quả quét đề');
    } finally {
      setApplyingScannedDoc(false);
    }
  };

  const handleBulkScanDocs = async () => {
    const ids = Array.from(selectedDocIds);
    if (ids.length === 0) {
      showFeedback('error', 'Vui lòng tích chọn ít nhất 1 đề thi để quét & chuẩn hóa!');
      return;
    }
    setBulkScanningDocs(true);
    const apiBase = getApiBaseUrl();
    let updatedCount = 0;
    try {
      for (const docId of ids.slice(0, 15)) {
        const doc = docs.find((d) => d.id === docId);
        if (!doc) continue;
        let rawText = `${doc.title}\n${doc.notes || ''}\n${doc.school_or_department || ''}`;
        try {
          const cRes = await fetch(`${apiBase}/api/documents/${doc.id}/content`, {
            headers: API_FETCH_HEADERS,
          });
          if (cRes.ok) {
            const cData = await cRes.json();
            if (cData?.raw_text && String(cData.raw_text).trim().length > 20) {
              rawText = String(cData.raw_text);
            }
          }
        } catch {}
        const report = await inspectTextSnippetClient(doc.file_name || doc.title, rawText);
        const track = mapExamTypeToTrack(report.examType);
        const pRes = await fetch(`${apiBase}/api/admin/documents/${doc.id}`, {
          method: 'PATCH',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            title: doc.title,
            subject: report.detectedSubject || doc.subject,
            estimated_level: report.estimatedLevel || doc.estimated_level,
            exam_track: track,
            academic_year: report.academicYear || doc.academic_year || '',
            school_or_department: report.schoolOrDepartment || doc.school_or_department || '',
            author_name: doc.author_name || '',
            notes: report.examDescription || report.summary || doc.notes || '',
          }),
        });
        if (pRes.ok) updatedCount++;
      }
      showFeedback(
        'success',
        `Đã quét & tự động chuẩn hóa xong ${updatedCount}/${Math.min(ids.length, 15)} đề thi đã chọn!`
      );
      await fetchDocs();
      onRefreshParentDocs?.();
    } catch {
      showFeedback('error', 'Có lỗi xảy ra khi quét chuẩn hóa hàng loạt');
    } finally {
      setBulkScanningDocs(false);
    }
  };

  // ================= FILTERED DATA & TELEMETRY COUNTERS (DEFERRED FOR 60FPS) =================
  const deferredRoleSearch = useDeferredValue(roleSearch);
  const deferredMemberSearch = useDeferredValue(memberSearch);
  const deferredDocSearch = useDeferredValue(docSearch);
  const deferredChannelSearch = useDeferredValue(channelSearch);
  const deferredLogFilter = useDeferredValue(logFilter);
  const deferredModalRoleSearch = useDeferredValue(modalRoleSearch);

  const filteredRoles = useMemo(() => {
    return roles.filter((r) => {
      if (roleTierFilter !== 'ALL' && r.tier !== roleTierFilter) return false;
      if (deferredRoleSearch.trim()) {
        const q = deferredRoleSearch.toLowerCase();
        if (!r.name.toLowerCase().includes(q) && !r.id.includes(q)) return false;
      }
      return true;
    });
  }, [roles, roleTierFilter, deferredRoleSearch]);

  const assignableRoles = useMemo(() => {
    return roles.filter((r) => !r.is_default && !r.managed && r.tier !== 'divider');
  }, [roles]);

  const memberByIdMap = useMemo(() => {
    const map = new Map<string, DiscordMemberItem>();
    for (const m of members) {
      map.set(m.user_id, m);
    }
    return map;
  }, [members]);

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      if (memberRoleFilter !== 'ALL') {
        const hasR = (m.roles || []).some((r) => r.id === memberRoleFilter);
        if (!hasR) return false;
      }
      if (deferredMemberSearch.trim()) {
        const q = deferredMemberSearch.toLowerCase();
        const hay = `${m.display_name} ${m.username} ${m.user_id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [members, memberRoleFilter, deferredMemberSearch]);

  const selectedTargetMember = useMemo(() => {
    const clean = targetUserId.trim();
    if (!clean) return null;
    return memberByIdMap.get(clean) || null;
  }, [memberByIdMap, targetUserId]);

  const duplicateDocsCount = useMemo(
    () => docs.filter((d) => d.is_duplicate_copy).length,
    [docs]
  );
  const pendingBotDocsCount = useMemo(
    () => docs.filter((d) => d.queue_status === 'pending_bot').length,
    [docs]
  );
  const uniqueDocsCount = useMemo(
    () => docs.filter((d) => !d.is_duplicate_copy).length,
    [docs]
  );
  const privateChannelsCount = useMemo(
    () => channels.filter((c) => c.is_private).length,
    [channels]
  );

  const filteredDocs = useMemo(() => {
    return docs.filter((d) => {
      if (docStatusFilter === 'UNIQUE' && d.is_duplicate_copy) return false;
      if (docStatusFilter === 'DUPLICATE' && !d.is_duplicate_copy) return false;
      if (docStatusFilter === 'PENDING_BOT' && d.queue_status !== 'pending_bot') return false;
      if (docSubjectFilter !== 'ALL' && d.subject !== docSubjectFilter) return false;
      if (docLevelFilter !== 'ALL' && !(d.estimated_level || '').includes(docLevelFilter)) return false;
      if (docTrackFilter !== 'ALL' && (d.exam_track || 'Thường') !== docTrackFilter) return false;
      if (deferredDocSearch.trim()) {
        const q = deferredDocSearch.toLowerCase();
        const hay = `${d.id} ${d.title} ${d.subject} ${d.estimated_level} ${d.school_or_department || ''} ${d.notes || ''} ${d.author_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [docs, docStatusFilter, docSubjectFilter, docLevelFilter, docTrackFilter, deferredDocSearch]);

  const totalDocPages = useMemo(
    () => Math.max(1, Math.ceil(filteredDocs.length / DOC_PAGE_SIZE)),
    [filteredDocs.length, DOC_PAGE_SIZE]
  );

  useEffect(() => {
    setDocPage((page) => Math.min(page, totalDocPages));
  }, [totalDocPages]);

  const paginatedDocs = useMemo(() => {
    const start = (docPage - 1) * DOC_PAGE_SIZE;
    return filteredDocs.slice(start, start + DOC_PAGE_SIZE);
  }, [filteredDocs, docPage, DOC_PAGE_SIZE]);

  const filteredChannels = useMemo(() => {
    return channels.filter((ch) => {
      if (channelKindFilter === 'PUBLIC' && ch.is_private) return false;
      if (channelKindFilter === 'PRIVATE' && !ch.is_private) return false;
      if (channelKindFilter === 'TEXT' && ch.kind === 'voice') return false;
      if (channelKindFilter === 'VOICE' && ch.kind !== 'voice') return false;
      if (deferredChannelSearch.trim()) {
        const q = deferredChannelSearch.toLowerCase();
        const hay = `${ch.name} ${ch.category} ${ch.topic || ''} ${ch.channel_id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [channels, channelKindFilter, deferredChannelSearch]);

  const filteredLogLines = useMemo(() => {
    if (!deferredLogFilter.trim()) return logLines;
    const q = deferredLogFilter.toLowerCase();
    return logLines.filter((ln) => ln.toLowerCase().includes(q));
  }, [logLines, deferredLogFilter]);

  const formatBytes = (bytes: number) => {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const navTabs: Array<{
    id: AdminTab;
    label: string;
    subtitle: string;
    badge?: number | string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'roles',
      label: 'Phân Quyền & Role',
      subtitle: 'Thứ bậc, màu sắc & quyền hạn',
      badge: roles.length || undefined,
      icon: <Crown className="w-4 h-4" />,
    },
    {
      id: 'members',
      label: 'Thành Viên & Kỷ Luật',
      subtitle: 'Cấp Role, Mute, Kick & Ban',
      badge: members.length || undefined,
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'documents',
      label: 'Kho Đề Toàn Quyền',
      subtitle: 'Biên tập 100% & xử lý trùng lặp',
      badge: docs.length || undefined,
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: 'channels',
      label: 'Kênh & Bảng Discord',
      subtitle: 'Tạo kênh, khóa kênh & phát sóng',
      badge: channels.length || undefined,
      icon: <Hash className="w-4 h-4" />,
    },
    {
      id: 'config',
      label: 'Hệ Thống & Cầu Nối',
      subtitle: 'Hot-Reload Cogs, Kho Đề & API',
      badge: 'Online',
      icon: <Settings2 className="w-4 h-4" />,
    },
    {
      id: 'logs',
      label: 'Nhật Ký & Kiểm Toán',
      subtitle: 'Console logs & Audit Discord',
      badge: auditEntries.length || undefined,
      icon: <ScrollText className="w-4 h-4" />,
    },
  ];

  const activeModuleMeta = navTabs.find((t) => t.id === activeTab) || navTabs[0];
  const adminNavRef = React.useRef<HTMLDivElement>(null);
  const adminId = React.useId();

  React.useLayoutEffect(() => {
    const nav = adminNavRef.current;
    const bar = nav?.closest('.hh-hub-shell')?.querySelector<HTMLElement>('.hh-hub-mobile-bar');
    if (!nav || !bar) return;
    const update = () => {
      nav.style.top = `${bar.offsetHeight}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  const adminMetrics: Record<AdminTab, { label: string; value: number | string; detail: string; summary: string }> = {
    roles: {
      label: 'Vai trò',
      value: roles.length,
      detail: `${assignableRoles.length} có thể cấp`,
      summary: `${filteredRoles.length}/${roles.length} vai trò`,
    },
    members: {
      label: 'Thành viên',
      value: members.length,
      detail: `${bans.length} tài khoản cấm`,
      summary: `${filteredMembers.length}/${members.length} thành viên`,
    },
    documents: {
      label: 'Kho đề',
      value: docs.length,
      detail: duplicateDocsCount ? `${duplicateDocsCount} bản trùng` : `${uniqueDocsCount} đề độc bản`,
      summary: `${filteredDocs.length}/${docs.length} đề`,
    },
    channels: {
      label: 'Kênh',
      value: channels.length,
      detail: `${privateChannelsCount} riêng tư · ${Math.max(0, channels.length - privateChannelsCount)} mở`,
      summary: `${filteredChannels.length}/${channels.length} kênh`,
    },
    config: {
      label: 'Hệ thống',
      value: tursoStats ? `${(tursoStats.totalBytes / 1048576).toFixed(1)} MB` : '—',
      detail: 'Dung lượng kho đề',
      summary: botOnline ? 'Bot trực tuyến' : 'Cloud',
    },
    logs: {
      label: 'Nhật ký',
      value: logSubView === 'console' ? logLines.length : auditEntries.length,
      detail: logSubView === 'console' ? 'Dòng console' : 'Bản ghi kiểm toán',
      summary:
        logSubView === 'console'
          ? `${filteredLogLines.length}/${logLines.length} dòng`
          : `${auditEntries.length} bản ghi`,
    },
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-3 text-white [overflow-wrap:anywhere] [&_button:enabled]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-50">
      {/* ================= ADMIN HUB COMMAND DECK ================= */}
      <div className="hh-command-deck flex min-w-0 flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#d61f79]" />
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              Admin Hub
            </h1>
            <span className="rounded-md border border-[#493064] bg-[#241735] px-2 py-1 text-xs font-semibold text-[#E1CAFF]">
              {adminIdentity?.role_name || 'Quản trị viên'}
            </span>
            <span
              className={`px-2.5 py-1 text-xs font-medium rounded-md border flex items-center gap-1.5 tabular-nums ${
                botOnline
                  ? 'bg-[#13261C] text-[#3FC07A] border-[#23422D]'
                  : 'bg-[#142234] text-[#38BDF8] border-[#253748]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  botOnline ? 'bg-[#3FC07A]' : 'bg-[#38BDF8]'
                }`}
              />
              {botOnline
                ? `Bot trực tuyến · ${botBridgeStatus?.ping_ms ?? 15} ms`
                : 'Cloud trực tuyến 24/7'}
            </span>
            <code className="hidden rounded-md bg-[#0D0A14] border border-[#221a35] px-2 py-1 font-mono text-[11px] tabular-nums text-[#C4B5DB] xl:block">
              Kho Đề #1556682296235393034 · ∞ Vô hạn
            </code>
            {isPendingTab && (
              <span className="px-2 py-0.5 text-[11px] rounded-md bg-[#241735] text-[#E1CAFF] tabular-nums">
                Đang chuyển phân hệ...
              </span>
            )}
          </div>
          <p className="text-sm leading-5 text-[#B9B1CA]">
            Quản lý máy chủ Discord, thành viên và kho đề Orbit.
          </p>
        </div>

        {/* Right Command Controls */}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="flex h-11 w-full min-w-0 items-center gap-2 rounded-lg border border-[#493B60] bg-[#0D0A14] px-3 focus-within:border-[#C4A6FF] sm:w-64">
            <span className="shrink-0 text-xs text-[#B9B1CA]">Máy chủ</span>
            <select
              value={selectedGuildId}
              onChange={(e) => setSelectedGuildId(e.target.value)}
              aria-label="Chọn máy chủ Discord cần quản trị"
              className="h-11 min-w-0 flex-1 cursor-pointer truncate bg-transparent text-sm font-semibold text-white outline-none"
            >
              {guilds.map((g) => (
                <option key={g.id} value={g.id} className="bg-[#110F18] text-white">
                  {g.name} ({g.member_count})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleFullSystemSync}
            disabled={syncingSystem}
            className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-60 sm:flex-none"
            title="Đồng bộ trực tiếp kho đề + cấu hình giữa Bot và Web"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingSystem ? 'animate-spin' : ''}`} />
            <span>{syncingSystem ? 'Đang đồng bộ...' : 'Đồng bộ Bot ↔ Web'}</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="hh-hub-chip min-h-11 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Đóng</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= COLLAPSIBLE QUICK COMMANDS & TELEMETRY ================= */}
      <div className="min-w-0 space-y-3">
        <details className="group/quick hh-hub-surface min-w-0 px-3 sm:px-4">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[#E1CAFF] list-none flex items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
            <span>Lệnh nhanh và thông tin kho đề</span>
            <span className="flex shrink-0 items-center gap-2 text-[11px] font-mono text-[#B9B1CA] tabular-nums">
              {tursoStats ? `${(tursoStats.totalBytes / 1048576).toFixed(1)} MB` : '∞ Vô hạn'} · {botOnline ? 'Bot Online' : 'Cloud'}
              <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 rotate-0 text-[#C4A6FF] group-open/quick:rotate-180 motion-safe:transition-transform duration-200 ease-out" />
            </span>
          </summary>
          <div className="space-y-3 pb-3">
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
              <button
                type="button"
                onClick={handleAlignRoles}
                disabled={aligningRoles}
                className="min-h-11 px-3 rounded-lg bg-[#14101F] hover:bg-[#1E1B2B] border border-[#32244d] text-xs font-medium text-[#E2E2E2] flex items-center justify-between gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFB8E6]" />
                  <span>{aligningRoles ? 'Đang căn chỉnh...' : 'Căn chỉnh thứ bậc Role'}</span>
                </span>
                <span className="text-[10px] text-[#B9B1CA]">Chuẩn hóa</span>
              </button>
              <button
                type="button"
                onClick={() => handleRefreshDiscordPanels('all')}
                disabled={refreshingPanels}
                className="min-h-11 px-3 rounded-lg bg-[#14101F] hover:bg-[#1E1B2B] border border-[#32244d] text-xs font-medium text-[#E2E2E2] flex items-center justify-between gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>{refreshingPanels ? 'Đang làm mới...' : 'Làm mới Panel Discord'}</span>
                </span>
                <span className="text-[10px] text-[#B9B1CA]">3 kênh</span>
              </button>
              <button
                type="button"
                onClick={handleHotReload}
                disabled={reloadingBot}
                className="min-h-11 px-3 rounded-lg bg-[#14101F] hover:bg-[#1E1B2B] border border-[#32244d] text-xs font-medium text-[#E2E2E2] flex items-center justify-between gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <RefreshCw className={`w-3.5 h-3.5 text-[#F59E0B] ${reloadingBot ? 'animate-spin' : ''}`} />
                  <span>{reloadingBot ? 'Đang nạp Cogs...' : 'Hot-Reload Cogs'}</span>
                </span>
                <span className="text-[10px] text-[#B9B1CA]">22 Cogs</span>
              </button>
              <button
                type="button"
                onClick={handleFullSystemSync}
                disabled={syncingSystem}
                className="min-h-11 px-3 rounded-lg bg-[#14101F] hover:bg-[#1E1B2B] border border-[#32244d] text-xs font-medium text-[#E2E2E2] flex items-center justify-between gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Cloud className="w-3.5 h-3.5 text-[#3FC07A]" />
                  <span>{syncingSystem ? 'Đang đồng bộ...' : 'Đồng bộ Kho đề chờ'}</span>
                </span>
                <span className="text-[10px] font-mono text-[#3FC07A] tabular-nums">SQLite ↔ Discord</span>
              </button>
            </div>
            <div className="space-y-2 rounded-lg border border-[#221a35] bg-[#0D0A14] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#B9B1CA]">Kho Đề Discord (#1556682296235393034)</span>
                <span className="font-semibold font-mono text-[#3FC07A] tabular-nums">
                  {tursoStats
                    ? `${(tursoStats.totalBytes / (1024 * 1024)).toFixed(1)} MB / ∞ Vô hạn`
                    : '∞ Vô hạn'}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#1E1B2B] overflow-hidden">
                <div className="h-full bg-[#3FC07A]" style={{ width: '100%' }} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B9B1CA] tabular-nums">
                <span>{uniqueDocsCount} đề độc bản · {duplicateDocsCount} bản trùng</span>
                <span className="font-mono">
                  Cầu nối: {botOnline ? 'Active' : 'Cloud'}
                  {botBridgeStatus?.web_handshake_count ? ` · ${botBridgeStatus.web_handshake_count} nhịp` : ''}
                </span>
              </div>
            </div>
          </div>
        </details>

        {/* ================= UNIFIED STICKY 6-CARD KPI TAB BAR ================= */}
        <div
          ref={adminNavRef}
          role="tablist"
          aria-label="Phân hệ quản trị"
          className="sticky top-0 z-20 flex min-w-0 max-w-full snap-x gap-2 overflow-x-auto overscroll-x-contain rounded-xl border border-[#221a35] bg-[#0D0A14]/95 backdrop-blur-md p-1.5 xl:grid xl:grid-cols-6"
          onKeyDown={(e) => {
            const index = navTabs.findIndex((t) => t.id === activeTab);
            const count = navTabs.length;
            const next =
              e.key === 'ArrowRight' ? (index + 1) % count :
              e.key === 'ArrowLeft' ? (index + count - 1) % count :
              e.key === 'Home' ? 0 :
              e.key === 'End' ? count - 1 : -1;
            if (next < 0) return;
            e.preventDefault();
            const target = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next];
            target?.focus({ preventScroll: true });
            target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            switchTab(navTabs[next].id);
          }}
        >
          {navTabs.map((t) => {
            const selected = activeTab === t.id;
            const metric = adminMetrics[t.id];
            return (
              <button
                key={t.id}
                id={`${adminId}-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${adminId}-panel`}
                tabIndex={selected ? 0 : -1}
                title={t.label}
                onClick={(e) => {
                  switchTab(t.id);
                  e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }}
                className={`relative min-h-11 w-[136px] shrink-0 snap-start cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB8E6] xl:w-auto xl:min-w-0 ${
                  selected
                    ? 'border-[#98528A] bg-[#2B1626] text-white'
                    : 'border-[#32244d] bg-[#14101F] text-[#CBC2DB] hover:border-[#70558D] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <span aria-hidden="true" className={selected ? 'text-[#FFB8E6]' : 'text-[#C4A6FF]'}>
                    {t.icon}
                  </span>
                  <span className="truncate">{metric.label}</span>
                </span>
                <span className="mt-1 block font-mono text-base font-bold tabular-nums text-white">
                  {metric.value}
                </span>
                <span className="mt-0.5 hidden text-[11px] leading-4 text-[#C7BED6] sm:block truncate">
                  {metric.detail}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-3 h-0.5 w-8 origin-left scale-x-50 rounded-full bg-[#FF83C6] opacity-0 [button[aria-selected=true]_&]:scale-x-100 [button[aria-selected=true]_&]:opacity-100 motion-safe:transition-[transform,opacity] duration-200 ease-out"
                />
              </button>
            );
          })}
        </div>

        {/* ================= ACTIVE TAB PANEL ================= */}
        <section
          role="tabpanel"
          id={`${adminId}-panel`}
          aria-labelledby={`${adminId}-tab-${activeTab}`}
          aria-busy={isPendingTab}
          tabIndex={0}
          className="hh-hub-surface min-w-0 space-y-4 p-4 sm:p-5 max-sm:[&_button]:min-h-11 max-sm:[&_select]:min-h-11 max-sm:[&_input[type=text]]:min-h-11"
        >
          <header className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-[#32244d] pb-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#493064] bg-[#241735] text-[#D7BCFF]">
                {activeModuleMeta.icon}
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  {activeModuleMeta.label}
                </h2>
                <p className="text-xs leading-5 text-[#B9B1CA]">
                  {activeModuleMeta.subtitle}
                </p>
              </div>
            </div>
            <span className="rounded-md border border-[#32244d] bg-[#14101F] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#E1CAFF]">
              {adminMetrics[activeTab].summary}
            </span>
          </header>

          {/* Status Feedback Banner */}
          {statusMsg && (
            <div
              role={statusMsg.type === 'success' ? 'status' : 'alert'}
              className={`flex min-w-0 items-center justify-between gap-2 rounded-xl p-3 ring-1 ${
                statusMsg.type === 'success'
                  ? 'bg-[#13261C] ring-[#23422D] text-[#3FC07A]'
                  : 'bg-[#2C1620] ring-[#713346] text-[#FFA7BA]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5 text-xs font-medium [overflow-wrap:anywhere] sm:text-sm">
                {statusMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusMsg(null)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#CBC2DB] hover:bg-[#241735] hover:text-white"
                aria-label="Đóng thông báo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* =====================================================================
              TAB 1: QUẢN TRỊ ROLE & PHÂN QUYỀN (100% FULL CONTROL)
             ===================================================================== */}
              <React.Suspense
                fallback={
                  <AdminListState loading>Đang tải phân hệ quản trị...</AdminListState>
                }
              >
                {(() => {
                  const tabCtx = {
                    aligningRoles,
                    announceColor,
                    announceMsg,
                    announceTitle,
                    applyingUpdate,
                    archivingId,
                    assignableRoles,
                    auditEntries,
                    autoRefreshLogs,
                    bans,
                    bulkLevel,
                    bulkScanningDocs,
                    bulkSubject,
                    bulkTrack,
                    categories,
                    channelKindFilter,
                    channelSearch,
                    channels,
                    checkingUpdate,
                    configData,
                    customUrlInput,
                    deleteMsgDays,
                    docLevelFilter,
                    docPage,
                    docSearch,
                    docStatusFilter,
                    docSubjectFilter,
                    docTrackFilter,
                    docs,
                    duplicateDocsCount,
                    fetchAuditLogs,
                    fetchBans,
                    fetchChannels,
                    fetchConfig,
                    fetchDocs,
                    fetchLogs,
                    fetchMembers,
                    fetchRoles,
                    filteredChannels,
                    filteredDocs,
                    filteredLogLines,
                    filteredMembers,
                    filteredRoles,
                    formatBytes,
                    getAuthHeaders,
                    handleAlignRoles,
                    handleApplySystemUpgrade,
                    handleArchiveDoc,
                    handleBulkDocsAction,
                    handleBulkScanDocs,
                    handleCheckSystemUpdate,
                    handleCreateChannel,
                    handleCreateRole,
                    handleDeleteChannel,
                    handleDeleteDoc,
                    handleDeleteRole,
                    handleFullSystemSync,
                    handleHotReload,
                    handleModAction,
                    handleQuickPatchRole,
                    handleRefreshDiscordPanels,
                    handleSaveApiEndpoint,
                    handleScanSingleDoc,
                    handleSendAnnouncement,
                    handleToggleChannelLock,
                    loadingAudit,
                    loadingBans,
                    loadingChannels,
                    loadingConfig,
                    loadingDocs,
                    loadingLogs,
                    loadingMembers,
                    loadingRoles,
                    logCount,
                    logFilter,
                    logLevel,
                    logSize,
                    logSubView,
                    memberRoleFilter,
                    memberSearch,
                    members,
                    modReason,
                    muteDuration,
                    newChannelCategoryId,
                    newChannelKind,
                    newChannelLimit,
                    newChannelName,
                    newChannelTopic,
                    newRoleColor,
                    newRoleHoist,
                    newRoleMentionable,
                    newRoleName,
                    newRolePermPreset,
                    openEditDocModal,
                    paginatedDocs,
                    pendingBotDocsCount,
                    refreshingPanels,
                    reloadingBot,
                    roleSearch,
                    roleTierFilter,
                    roles,
                    scanningDocId,
                    selectedChannelId,
                    selectedDocIds,
                    selectedGuildId,
                    selectedTargetMember,
                    setAnnounceColor,
                    setAnnounceMsg,
                    setAnnounceTitle,
                    setAutoRefreshLogs,
                    setBulkLevel,
                    setBulkSubject,
                    setBulkTrack,
                    setChannelKindFilter,
                    setChannelSearch,
                    setCustomUrlInput,
                    setDeleteMsgDays,
                    setDocLevelFilter,
                    setDocPage,
                    setDocSearch,
                    setDocStatusFilter,
                    setDocSubjectFilter,
                    setDocTrackFilter,
                    setEditRoleColor,
                    setEditRoleHoist,
                    setEditRoleMentionable,
                    setEditRoleName,
                    setEditRolePermPreset,
                    setEditingRole,
                    setLogCount,
                    setLogFilter,
                    setLogLevel,
                    setLogSubView,
                    setMemberRoleFilter,
                    setMemberSearch,
                    setModReason,
                    setMuteDuration,
                    setNewChannelCategoryId,
                    setNewChannelKind,
                    setNewChannelLimit,
                    setNewChannelName,
                    setNewChannelTopic,
                    setNewRoleColor,
                    setNewRoleHoist,
                    setNewRoleMentionable,
                    setNewRoleName,
                    setNewRolePermPreset,
                    setRoleSearch,
                    setRoleTierFilter,
                    setSelectedChannelId,
                    setSelectedDocIds,
                    setSelectedMemberForRoles,
                    setTargetUserId,
                    showFeedback,
                    submitting,
                    syncingSystem,
                    targetUserId,
                    testingUrl,
                    totalDocPages,
                    tursoStats,
                    uniqueDocsCount,
                    updateStatus,
                  };
                  if (activeTab === 'roles') return <RolesTab ctx={tabCtx} />;
                  if (activeTab === 'members') return <MembersTab ctx={tabCtx} />;
                  if (activeTab === 'documents') return <DocumentsTab ctx={tabCtx} />;
                  if (activeTab === 'channels') return <ChannelsTab ctx={tabCtx} />;
                  if (activeTab === 'config') return <ConfigTab ctx={tabCtx} />;
                  return <LogsTab ctx={tabCtx} />;
                })()}
              </React.Suspense>
        </section>
      </div>

      {/* ================= MODAL 1: EDIT ROLE (100% OPTIONS) ================= */}
      {editingRole && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setEditingRole(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveRoleModal}
            className="w-full max-w-lg bg-[#110F18] ring-1 ring-[#262235] rounded-2xl p-6 space-y-4 hh-card-pop"
          >
            <div className="flex items-center justify-between pb-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#C6F24E]" />
                <span>Chỉnh sửa Role: {editingRole.name}</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingRole(null)}
                className="p-1 rounded-lg hover:bg-[#1E1B2B] text-[#949494] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!editingRole.is_default && (
              <>
                <div>
                  <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Tên Role</label>
                  <input
                    type="text"
                    value={editRoleName}
                    onChange={(e) => setEditRoleName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium tabular-nums">
                    Màu sắc ({editRoleColor})
                  </label>
                  <div className="flex items-center gap-2 mb-2">
                    <input
                      type="color"
                      value={editRoleColor}
                      onChange={(e) => setEditRoleColor(e.target.value)}
                      className="w-10 h-9 rounded-lg bg-[#0B0911] ring-1 ring-[#262235] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={editRoleColor}
                      onChange={(e) => setEditRoleColor(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs font-mono tabular-nums text-white"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ROLE_COLOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setEditRoleColor(hex)}
                        className="w-6 h-6 rounded-md ring-1 ring-[#262235] cursor-pointer"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#0B0911] ring-1 ring-[#262235] text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editRoleHoist}
                      onChange={(e) => setEditRoleHoist(e.target.checked)}
                      className="accent-[#C6F24E]"
                    />
                    <span>Hiển thị tách nhóm (Hoist)</span>
                  </label>
                  <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#0B0911] ring-1 ring-[#262235] text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editRoleMentionable}
                      onChange={(e) => setEditRoleMentionable(e.target.checked)}
                      className="accent-[#C6F24E]"
                    />
                    <span>Cho phép @mention</span>
                  </label>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">
                Cập nhật bộ quyền hạn (Để trống nếu giữ nguyên quyền hiện tại)
              </label>
              <select
                value={editRolePermPreset}
                onChange={(e) => setEditRolePermPreset(e.target.value)}
                className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white"
              >
                <option value="" className="bg-[#110F18]">-- Giữ nguyên quyền hạn hiện tại --</option>
                {PERMISSION_PRESETS.map((p) => (
                  <option key={p.value} value={p.value} className="bg-[#110F18]">
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingRole(null)}
                className="h-9 px-4 rounded-lg bg-[#161421] hover:bg-[#1E1B2B] ring-1 ring-[#262235] text-xs font-medium cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-9 px-5 rounded-lg bg-[#C6F24E] hover:bg-[#D4F773] text-[#0B0911] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Lưu thay đổi Role</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL 2: 100% MEMBER ROLE SELECTOR MATRIX ================= */}
      {selectedMemberForRoles && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setSelectedMemberForRoles(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#110F18] ring-1 ring-[#262235] rounded-2xl p-6 space-y-4 hh-card-pop max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-3">
                <img
                  src={
                    selectedMemberForRoles.avatar_url ||
                    'https://cdn.discordapp.com/embed/avatars/0.png'
                  }
                  alt={selectedMemberForRoles.display_name}
                  className="w-10 h-10 rounded-full ring-1 ring-[#2E3B1E]"
                />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Phân quyền &amp; cấp Role: {selectedMemberForRoles.display_name}
                  </h3>
                  <p className="text-xs text-[#949494]">
                    Bấm vào bất kỳ Role nào bên dưới để cấp hoặc gỡ ngay lập tức (100% quyền lựa chọn).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedMemberForRoles(null);
                  setModalRoleSearch('');
                }}
                className="p-1.5 rounded-lg hover:bg-[#1E1B2B] text-[#949494] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#949494] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={modalRoleSearch}
                onChange={(e) => setModalRoleSearch(e.target.value)}
                placeholder="Tìm nhanh Role để cấp / gỡ..."
                className="w-full pl-9 pr-3 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white focus:outline-none focus:ring-[#C6F24E]"
              />
            </div>

            {(['staff', 'honor', 'grade', 'member', 'other'] as const).map((tierKey) => {
              const tierRoles = assignableRoles.filter(
                (r) =>
                  r.tier === tierKey &&
                  (!deferredModalRoleSearch.trim() ||
                    r.name.toLowerCase().includes(deferredModalRoleSearch.trim().toLowerCase()))
              );
              if (tierRoles.length === 0) return null;
              const memberRoleIds = new Set((selectedMemberForRoles.roles || []).map((r) => r.id));
              return (
                <div key={tierKey} className="space-y-2">
                  <div className="text-xs font-semibold text-[#B4B4B4]">
                    {TIER_META[tierKey]?.label || tierKey}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tierRoles.map((r) => {
                      const active = memberRoleIds.has(r.id);
                      const busy = togglingRoleId === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleMemberRole(selectedMemberForRoles, r.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ring-1 flex items-center gap-2 transition cursor-pointer ${
                            active
                              ? 'bg-[#13261C] text-white ring-[#3FC07A]'
                              : 'bg-[#0B0911] text-[#B4B4B4] ring-[#262235] hover:text-white'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: r.color }}
                          />
                          <span>{r.name}</span>
                          {active && <Check className="w-3.5 h-3.5 text-[#3FC07A]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedMemberForRoles(null)}
                className="h-9 px-5 rounded-lg bg-[#C6F24E] hover:bg-[#D4F773] text-[#0B0911] text-xs font-semibold cursor-pointer"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: EDIT DOCUMENT (100% FIELDS) ================= */}
      {editingDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setEditingDoc(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveDocEdit}
            className="w-full max-w-2xl bg-[#110F18] ring-1 ring-[#262235] rounded-2xl p-6 space-y-4 hh-card-pop max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2 tabular-nums">
                <FileText className="w-5 h-5 text-[#C6F24E]" />
                <span>Chỉnh sửa 100% thông tin đề thi #{editingDoc.id}</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="p-1 rounded-lg hover:bg-[#1E1B2B] text-[#949494] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Tiêu đề đề thi</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Môn học</label>
                <select
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white"
                >
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value} className="bg-[#110F18]">
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Khối lớp</label>
                <select
                  value={editLevel}
                  onChange={(e) => setEditLevel(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white"
                >
                  {GRADE_LEVEL_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl} className="bg-[#110F18]">
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Phân ban / Cấp độ đề</label>
                <select
                  value={editTrack}
                  onChange={(e) => setEditTrack(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white"
                >
                  {EXAM_TRACK_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value} className="bg-[#110F18]">
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Năm học</label>
                <input
                  type="text"
                  value={editYear}
                  onChange={(e) => setEditYear(e.target.value)}
                  placeholder="VD: 2025-2026"
                  className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Trường / Sở GD&amp;ĐT</label>
                <input
                  type="text"
                  value={editSchool}
                  onChange={(e) => setEditSchool(e.target.value)}
                  placeholder="VD: Sở GD&ĐT Hà Nội"
                  className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">Tác giả đóng góp</label>
                <input
                  type="text"
                  value={editAuthorName}
                  onChange={(e) => setEditAuthorName(e.target.value)}
                  placeholder="Tên hiển thị tác giả"
                  className="w-full px-3 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#B4B4B4] mb-1.5 font-medium">
                Mô tả đề thi (VD: Lớp 9 Chuyên Tin · Đề thi chọn HSG...)
              </label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#0B0911] ring-1 ring-[#262235] rounded-lg text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="h-9 px-4 rounded-lg bg-[#161421] hover:bg-[#1E1B2B] ring-1 ring-[#262235] text-xs font-medium cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-9 px-5 rounded-lg bg-[#C6F24E] hover:bg-[#D4F773] text-[#0B0911] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Lưu toàn bộ thông tin</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL 4: ADMIN EXAM SCANNER & AUTO-CLASSIFIER ================= */}
      {scannedDocModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setScannedDocModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#110F18] ring-1 ring-[#45341B] rounded-2xl p-6 space-y-4 hh-card-pop max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#262235] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#FCD34D]" />
                  <h3 className="text-base font-bold text-white tabular-nums">
                    Hồ Sơ Quét &amp; Thẩm Định Đề Thi #{scannedDocModal.doc.id}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-[#13261C] text-[#3FC07A] ring-1 ring-[#23422D] text-[10px] font-bold">
                    Độ tin cậy {Math.round(scannedDocModal.report.confidenceScore * 100)}%
                  </span>
                </div>
                <p className="text-xs text-[#949494] mt-0.5 truncate">
                  {scannedDocModal.doc.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScannedDocModal(null)}
                className="p-1.5 rounded-lg hover:bg-[#1E1B2B] text-[#949494] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0911] ring-1 ring-[#262235] space-y-1">
              <div className="text-xs font-bold text-[#C6F24E]">
                Nhãn chuẩn đề xuất: {scannedDocModal.report.shortLabel}
              </div>
              <div className="text-xs text-[#3FC07A]">
                {scannedDocModal.report.examDescription}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#262235]">
                <div className="text-[11px] text-[#949494]">Môn học nhận diện</div>
                <div className="font-bold text-[#38BDF8] mt-0.5">
                  {scannedDocModal.report.detectedSubjectVi} ({scannedDocModal.report.detectedSubject})
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#262235]">
                <div className="text-[11px] text-[#949494]">Khối lớp</div>
                <div className="font-bold text-[#FCD34D] mt-0.5">
                  {scannedDocModal.report.estimatedLevel}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#262235]">
                <div className="text-[11px] text-[#949494]">Cấu trúc câu hỏi</div>
                <div className="font-bold text-white mt-0.5 tabular-nums">
                  {scannedDocModal.report.questionCount} câu · P.I: {scannedDocModal.report.moetPart1Count} · P.II:{' '}
                  {scannedDocModal.report.moetPart2Count} · P.III: {scannedDocModal.report.moetPart3Count}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#262235]">
                <div className="text-[11px] text-[#949494]">Trường / Sở &amp; Năm học</div>
                <div className="font-bold text-[#3FC07A] mt-0.5 truncate">
                  {scannedDocModal.report.schoolOrDepartment || 'Đề chung'} ·{' '}
                  {scannedDocModal.report.academicYear || 'Mới'}
                </div>
              </div>
            </div>

            {/* Danh sách câu hỏi bóc tách từ đề */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#B4B4B4]">
                Câu hỏi bóc tách từ đề ({scannedDocModal.questions.length} câu):
              </div>
              {scannedDocModal.questions.length === 0 ? (
                <pre className="p-3 rounded-lg bg-[#0B0911] ring-1 ring-[#262235] text-[11px] font-mono text-[#949494] max-h-44 overflow-y-auto whitespace-pre-wrap">
                  {scannedDocModal.report.rawTextSnippet || 'Không có văn bản trích xuất.'}
                </pre>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {scannedDocModal.questions.slice(0, 15).map((q, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#0B0911] ring-1 ring-[#262235] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#FCD34D]">
                          {q.label} · {q.partLabel}
                        </span>
                        {q.answer && (
                          <span className="px-2 py-0.5 rounded bg-[#13261C] text-[#3FC07A] text-[10px] font-bold">
                            Đáp án: {q.answer}
                          </span>
                        )}
                      </div>
                      <div className="text-[#E2E2E2]">{q.stem}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setScannedDocModal(null)}
                className="h-9 px-4 rounded-lg bg-[#161421] hover:bg-[#1E1B2B] ring-1 ring-[#262235] text-xs font-medium cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={applyingScannedDoc}
                onClick={handleApplyScannedDocReport}
                className="h-9 px-5 rounded-lg bg-[#C6F24E] hover:bg-[#D4F773] text-[#0B0911] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>
                  {applyingScannedDoc
                    ? 'Đang cập nhật...'
                    : 'Áp dụng kết quả quét vào Kho Đề'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
