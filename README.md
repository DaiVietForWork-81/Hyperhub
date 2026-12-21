# Web — Orbit | Vietnam

Nền tảng web kho đề thi, làm đề online, chuỗi ngày học. Đồng bộ với Discord Bot qua Turso.

| Mục | Giá trị |
|-----|---------|
| Live | https://orbit-psi-black.vercel.app |
| Frontend | React 19 + Vite 6 + Tailwind 4 + TypeScript |
| Backend | Bot API Bridge hợp nhất (`Bot/services/api_bridge.py` serve `Web/dist` + SQLite `data/bot.db` + backup 30s Discord `#database`) |
| Test deploy | Vercel (`*.vercel.app`) — tự tắt Admin Hub, giữ Web chính để test |

## Khởi chạy

```powershell
cd Web
npm install
npm run dev        # localhost:3000
npm run build      # dist/ (Bot tự serve từ đây)
npm run test:smoke # regression check 0 dependency
```

## API (`/api/*` → `api/index.js`)

| Endpoint | Chức năng |
|----------|-----------|
| `/api/status`, `/api/health` | Trạng thái |
| `/api/documents` | Danh sách & tìm kiếm kho đề |
| `/api/documents/:id/content` | Câu hỏi & đáp án |
| `/api/documents/:id/view`, `/pdf`, `/download` | Xem/tải PDF |
| `/api/study/profile` | Hồ sơ, chuỗi ngày, XP |
| `POST /api/study/checkin` | Điểm danh +50 XP |
| `GET /api/study/leaderboard` | Bảng vàng |
| `/api/admin/*` | Quản trị (cần admin) |

## Bảo mật (quan trọng)

- Không commit token/secret. Đổi `BOT_API_SECRET` trước khi expose Internet.
- `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `DISCORD_TOKEN` qua env (Vercel hoặc `.env`).
- Xóa hardcode secret trong `api/index.js` (xem `70-Issues/Issues-Log.md` ISSUE-008/009 trong vault).

## Cấu trúc

```
Web/
├── api/index.js     # Vercel gateway
├── vercel.json      # Rewrites, CSP, headers
├── src/             # React components, hooks, context, motion, styles, utils
├── scripts/         # smoke-check.mjs, sync-khoahoc.mjs
├── bridge/          # discord_client.py, bot_client.py (dùng bởi Bot/tests/)
├── web_config.py    # cấu hình cho bridge/*
└── vercel.json      # Deploy config (test preview, tắt Admin Hub)
```

Deploy: push `main`, Vercel tự build.

---