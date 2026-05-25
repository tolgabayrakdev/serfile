# serfile

Gerçek zamanlı sunucu izleme platformu. Sunuculara kurulan hafif bir agent sistem metriklerini toplar, WebSocket üzerinden merkezi API'ye iletir ve dashboard'da canlı olarak gösterir.

---

## Mimari

```
┌─────────────────────────────────────────────────────────┐
│                        serfile                          │
├─────────────┬──────────────────────┬────────────────────┤
│  apps/api   │   apps/dashboard     │   apps/agent       │
│  Express.js │   React + Vite       │   Node.js          │
│  Port: 4000 │   Port: 5173         │   (hedef sunucu)   │
├─────────────┴──────────────────────┴────────────────────┤
│  PostgreSQL (metrics + servers)   Redis (son metrik)    │
└─────────────────────────────────────────────────────────┘

Agent ──WS──► API ──WS broadcast──► Dashboard
             │
             └──► PostgreSQL (kayıt)
             └──► Redis (cache, TTL 60s)
```

**Veri akışı:**
1. Agent her 5 saniyede CPU/RAM/Disk/Uptime toplar
2. WebSocket üzerinden API'ye `metric` mesajı gönderir
3. API PostgreSQL'e kaydeder, Redis'e yazar, dashboard'a broadcast eder
4. Dashboard grafiklere ekler (son 100 nokta)

---

## Teknolojiler

| Katman | Teknoloji |
|--------|-----------|
| Backend | Node.js + Express.js (ESM) |
| Realtime | WebSocket (`ws`) |
| Database | PostgreSQL + Knex.js |
| Cache | Redis + ioredis |
| Auth | JWT + bcryptjs |
| Frontend | React 19 + Vite |
| Routing | react-router (`createBrowserRouter`) |
| Charts | Recharts |
| State | Zustand |
| Styling | Tailwind CSS v4 |
| Agent | Node.js + systeminformation |

---

## Proje Yapısı

```
serfile/
├── package.json               # npm workspaces root
├── apps/
│   ├── api/                   # Express.js backend
│   │   ├── knexfile.cjs       # Knex CLI config
│   │   ├── db/migrations/     # DB şema migration'ları
│   │   └── src/
│   │       ├── index.js       # Bootstrap entry point
│   │       ├── app.js         # Express factory
│   │       ├── config/        # DB, Redis, env config
│   │       ├── logger/        # Winston logger
│   │       ├── middleware/    # JWT auth, error handler
│   │       ├── modules/
│   │       │   ├── auth/      # register / login
│   │       │   ├── servers/   # CRUD + api_key yönetimi
│   │       │   ├── metrics/   # save / query
│   │       │   └── agent/     # install.sh + agent.tar.gz serve
│   │       ├── websocket/
│   │       │   ├── wsServer.js        # WS sunucu
│   │       │   ├── agentHandler.js    # Agent bağlantı yönetimi
│   │       │   ├── dashboardHandler.js# Dashboard subscribe/unsub
│   │       │   └── broadcaster.js     # Fan-out Map
│   │       └── jobs/
│   │           └── heartbeatMonitor.js # Offline detection
│   │
│   ├── dashboard/             # React + Vite frontend
│   │   └── src/
│   │       ├── App.jsx        # createBrowserRouter tanımı
│   │       ├── api/client.js  # fetch wrapper (JWT header)
│   │       ├── hooks/
│   │       │   └── useWebSocket.js  # WS hook (auth + subscribe)
│   │       ├── store/authStore.js   # Zustand auth state
│   │       ├── components/    # Layout, Navbar, StatusBadge, MetricCard
│   │       └── pages/
│   │           ├── LoginPage.jsx
│   │           ├── ServersPage.jsx       # Server listesi
│   │           └── ServerDetailPage.jsx  # Canlı grafikler
│   │
│   └── agent/                 # Lightweight monitoring agent
│       ├── install.sh         # Uzak sunucu kurulum scripti
│       └── src/
│           ├── collectors/    # cpu, ram, disk, system
│           ├── transport/
│           │   └── wsClient.js  # WS bağlantısı + reconnect
│           └── scheduler.js   # setInterval orchestrator
```

---

## Kurulum

### Gereksinimler

- Node.js 20+
- PostgreSQL 14+
- Redis 7+

### 1. Repoyu klonla ve bağımlılıkları yükle

```bash
git clone https://github.com/tolgabayrakdev/serfile.git
cd serfile
npm install
```

### 2. Environment dosyalarını oluştur

```bash
cp apps/api/.env.example apps/api/.env
```

`apps/api/.env` içini düzenle:

```env
PORT=4000
JWT_SECRET=guclu_bir_secret_yaz_buraya
JWT_EXPIRES_IN=7d

DB_HOST=localhost
DB_PORT=5432
DB_NAME=serfile
DB_USER=postgres
DB_PASSWORD=postgres

REDIS_HOST=localhost
REDIS_PORT=6379

HEARTBEAT_TIMEOUT_MS=30000
METRICS_INTERVAL_MS=5000
LOG_LEVEL=info
```

### 3. Veritabanı oluştur ve migration çalıştır

```bash
createdb serfile
npm run migrate
```

### 4. Geliştirme sunucularını başlat

```bash
# Terminal 1
npm run dev:api

# Terminal 2
npm run dev:dashboard
```

Dashboard → http://localhost:5173

---

## Agent Kurulumu

### Local test

```bash
cp apps/agent/.env.example apps/agent/.env
# apps/agent/.env içine API_KEY'i yaz (sunucu oluştururken alınan key)
npm run dev:agent
```

### Uzak sunucuya kurulum (GitHub Releases)

Hedef sunucuda tek komut — agent GitHub Releases'den indirilir, API'ye bağımlılık yok:

```bash
curl -sSL https://raw.githubusercontent.com/tolgabayrakdev/serfile/main/apps/agent/install.sh \
  | API_KEY=<api-key> API_URL=https://your-api.com bash
```

Belirli bir versiyon kurmak için:

```bash
curl -sSL https://raw.githubusercontent.com/tolgabayrakdev/serfile/main/apps/agent/install.sh \
  | API_KEY=<api-key> API_URL=https://your-api.com VERSION=v1.2.0 bash
```

**Script şunları yapar:**
1. Node.js yüklü değilse nvm ile kurar
2. Agent'ı GitHub Releases'den `/opt/serfile-agent/` dizinine indirir
3. `.env` dosyasını `API_KEY` ve `API_URL` ile yazar
4. `systemd` service oluşturur ve başlatır

**Kurulum sonrası agent yönetimi:**

```bash
systemctl status serfile-agent
systemctl restart serfile-agent
journalctl -u serfile-agent -f
```

### Yeni release çıkarmak

```bash
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions otomatik olarak `agent.tar.gz` üretir ve release'e yükler.

---

## REST API

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| POST | `/api/auth/register` | — | Kullanıcı kaydı |
| POST | `/api/auth/login` | — | Giriş, JWT döner |
| GET | `/api/servers` | JWT | Sunucu listesi |
| POST | `/api/servers` | JWT | Sunucu ekle (api_key üretir) |
| GET | `/api/servers/:id` | JWT | Sunucu detayı |
| DELETE | `/api/servers/:id` | JWT | Sunucu sil (metrikler cascade) |
| GET | `/api/metrics/:serverId` | JWT | Metrik geçmişi (`?limit=100&since=<iso>`) |
| GET | `/api/metrics/:serverId/latest` | JWT | Son metrik |
| GET | `/install.sh` | — | Agent kurulum scripti |
| GET | `/agent.tar.gz` | — | Agent kaynak paketi |

### Örnek: Sunucu oluşturma

```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"secret123"}' | jq -r .token)

# Sunucu oluştur
curl -X POST http://localhost:4000/api/servers \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"web-01","hostname":"192.168.1.10"}'
```

---

## WebSocket Protokolü

**Bağlantı URL'leri:**

```
ws://localhost:4000?type=agent&apiKey=<uuid>     # Agent
ws://localhost:4000?type=dashboard               # Dashboard
```

### Agent → API

```json
{
  "type": "metric",
  "cpuUsage": 23.4,
  "ramUsage": 61.2,
  "diskUsage": 47.8,
  "uptime": 86400,
  "hostname": "web-01",
  "timestamp": 1720000000000
}
```

### Dashboard → API

```json
// İlk mesaj (5s timeout)
{ "type": "auth", "token": "<jwt>" }

// Sunucuya abone ol
{ "type": "subscribe", "serverId": 7 }

// Aboneliği kaldır
{ "type": "unsubscribe", "serverId": 7 }
```

### API → Dashboard (push)

```json
// Canlı metrik
{ "type": "metric", "serverId": 7, "data": { "cpu_usage": 23.4, "ram_usage": 61.2, "disk_usage": 47.8, "uptime": 86400 } }

// Durum değişikliği
{ "type": "status", "serverId": 7, "status": "online" }

// Abone olunca anlık veri (Redis'ten)
{ "type": "init", "serverId": 7, "data": { ... } }
```

---

## Database Şeması

```sql
-- Kullanıcılar
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- Sunucular
CREATE TABLE servers (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  hostname   VARCHAR(255) NOT NULL,
  api_key    UUID UNIQUE NOT NULL,
  status     VARCHAR(10) DEFAULT 'offline',  -- online | offline
  last_seen  TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Metrikler
CREATE TABLE metrics (
  id          SERIAL PRIMARY KEY,
  server_id   INTEGER REFERENCES servers(id) ON DELETE CASCADE,
  cpu_usage   DECIMAL(5,2) NOT NULL,
  ram_usage   DECIMAL(5,2) NOT NULL,
  disk_usage  DECIMAL(5,2) NOT NULL,
  uptime      BIGINT NOT NULL,
  recorded_at TIMESTAMP DEFAULT NOW(),
  INDEX (server_id, recorded_at)
);
```

---

## Geliştirme Scriptleri

```bash
npm run dev:api          # API geliştirme sunucusu (nodemon)
npm run dev:dashboard    # Vite HMR sunucusu
npm run dev:agent        # Agent geliştirme modu
npm run migrate          # DB migration çalıştır
npm run migrate:rollback # Son migration'ı geri al
```

---

## Ortam Değişkenleri Özeti

| Değişken | Default | Açıklama |
|----------|---------|----------|
| `PORT` | 4000 | API port |
| `JWT_SECRET` | — | JWT imzalama anahtarı |
| `JWT_EXPIRES_IN` | 7d | Token geçerlilik süresi |
| `DB_HOST` | localhost | PostgreSQL host |
| `DB_NAME` | serfile | Veritabanı adı |
| `REDIS_HOST` | localhost | Redis host |
| `HEARTBEAT_TIMEOUT_MS` | 30000 | Bu süreden uzun sessiz kalırsa offline |
| `METRICS_INTERVAL_MS` | 5000 | Agent metrik gönderim aralığı (ms) |
| `API_WS_URL` | ws://localhost:4000 | Agent bağlantı URL'i (agent .env) |
| `API_KEY` | — | Agent kimlik doğrulama anahtarı (agent .env) |
