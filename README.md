# Web — Orbit | Vietnam

Nền tảng web kho đề thi, làm đề online, chuỗi ngày học. Đồng bộ với Discord Bot qua Turso.

| Mục | Giá trị |
|-----|---------|
| Live | https://orbit-psi-black.vercel.app |
| Frontend | React 19 + Vite 6 + Tailwind 4 + TypeScript |
| Backend | Vercel Serverless (`api/index.js`) + Turso (libSQL) |
| Local | Flask (`app.py`) + Discord Bot (`Bot/bot.py`) |

## Khởi chạy

```powershell
cd Web
npm install
npm run dev   # localhost:3000
npm run build # dist/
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
├── bridge/          # discord_client.py, bot_client.py
├── app.py           # Flask local (tùy chọn)
└── vercel.json      # Deploy config
```

Deploy: push `main`, Vercel tự build.

---