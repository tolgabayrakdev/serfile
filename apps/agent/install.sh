#!/usr/bin/env bash
set -euo pipefail

GITHUB_REPO="tolgabayrakdev/serfile"
RELEASE_VERSION="${VERSION:-latest}"

API_KEY="${API_KEY:-}"
API_URL="${API_URL:-}"
INSTALL_DIR="/opt/serfile-agent"
SERVICE_NAME="serfile-agent"

# ─── Validation ──────────────────────────────────────────────────────────────
if [[ -z "$API_KEY" ]]; then
  echo "ERROR: API_KEY is required."
  echo ""
  echo "Usage:"
  echo "  curl -sSL https://raw.githubusercontent.com/${GITHUB_REPO}/main/apps/agent/install.sh \\"
  echo "    | API_KEY=<your-key> API_URL=https://your-api.com bash"
  exit 1
fi

if [[ -z "$API_URL" ]]; then
  echo "ERROR: API_URL is required."
  exit 1
fi

WS_URL="${API_URL/http/ws}"

echo "╔══════════════════════════════════════════╗"
echo "║       Serfile Agent Installer            ║"
echo "╚══════════════════════════════════════════╝"
echo ""
echo "  Repo    : ${GITHUB_REPO}"
echo "  Version : ${RELEASE_VERSION}"
echo "  API URL : ${API_URL}"
echo "  WS  URL : ${WS_URL}"
echo ""

# ─── Node.js ─────────────────────────────────────────────────────────────────
if ! command -v node &>/dev/null; then
  echo "==> Node.js bulunamadı, nvm ile kuruluyor..."
  export NVM_DIR="$HOME/.nvm"
  curl -sSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
  # shellcheck source=/dev/null
  [ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh"
  nvm install --lts
  nvm use --lts
fi

NODE_BIN="$(command -v node)"
echo "==> Node.js: $($NODE_BIN --version)"

# ─── Download agent from GitHub Releases ─────────────────────────────────────
if [[ "$RELEASE_VERSION" == "latest" ]]; then
  DOWNLOAD_URL="https://github.com/${GITHUB_REPO}/releases/latest/download/agent.tar.gz"
else
  DOWNLOAD_URL="https://github.com/${GITHUB_REPO}/releases/download/${RELEASE_VERSION}/agent.tar.gz"
fi

echo "==> Agent indiriliyor: ${DOWNLOAD_URL}"
mkdir -p "$INSTALL_DIR"
curl -sSL "$DOWNLOAD_URL" | tar -xz -C "$INSTALL_DIR" --strip-components=0

# ─── Install dependencies ────────────────────────────────────────────────────
echo "==> Bağımlılıklar yükleniyor..."
cd "$INSTALL_DIR"
npm install --omit=dev --silent

# ─── Write .env ──────────────────────────────────────────────────────────────
cat > "$INSTALL_DIR/.env" <<EOF
API_WS_URL=${WS_URL}
API_KEY=${API_KEY}
METRICS_INTERVAL_MS=5000
LOG_LEVEL=info
EOF
echo "==> .env oluşturuldu"

# ─── Systemd service ─────────────────────────────────────────────────────────
cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=Serfile Monitoring Agent
After=network.target

[Service]
Type=simple
WorkingDirectory=${INSTALL_DIR}
ExecStart=${NODE_BIN} src/index.js
Restart=always
RestartSec=10
EnvironmentFile=${INSTALL_DIR}/.env

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable --now "$SERVICE_NAME"

echo ""
echo "✓ Serfile Agent kurulumu tamamlandı!"
echo ""
systemctl status "$SERVICE_NAME" --no-pager -l
