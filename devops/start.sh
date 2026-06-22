#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
#  QBank — One-command startup (Linux / Mac / WSL / Git Bash)
#  Usage: ./start.sh             (normal start)
#         ./start.sh --clean     (rebuild without cache)
#         ./start.sh --stop      (stop all containers)
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

CLEAN=false
STOP=false
for a in "$@"; do
  case $a in
    --clean) CLEAN=true ;;
    --stop)  STOP=true  ;;
  esac
done

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

R='\033[0;31m'
G='\033[0;32m'
Y='\033[1;33m'
C='\033[0;36m'
M='\033[0;35m'
N='\033[0m'

step() { echo -e "\n${C}==> $1${N}"; }
ok()   { echo -e "  ${G}[OK]${N} $1"; }
warn() { echo -e "  ${Y}[!]  $1${N}"; }
fail() { echo -e "  ${R}[X]  $1${N}"; exit 1; }

# ── Stop mode ───────────────────────────────────────────────────
if $STOP; then
  echo -e "\n${M}QBank — stopping containers${N}"
  cd "$ROOT/devops" && docker compose down
  echo -e "\n  ${G}Stopped.${N}"
  exit 0
fi

echo -e "\n  ${M}QBank — AI-Native Banking Platform — startup${N}"

# ── Step 1: Docker check ────────────────────────────────────────
step "Checking Docker"
docker info > /dev/null 2>&1 || fail "Docker is not running. Start Docker Desktop (or the Docker daemon) first."
ok "Docker is running."

# ── Step 2: .env check ──────────────────────────────────────────
step "Checking .env"
if [ ! -f "$ROOT/.env" ]; then
  cat > "$ROOT/.env" <<'EOF'
# QBank — fill in the values below, then re-run ./start.sh

# PostgreSQL
POSTGRES_DB=qbank
POSTGRES_USER=qbank
POSTGRES_PASSWORD=change_me_postgres_password

# Redis
REDIS_PASSWORD=change_me_redis_password

# JWT Secrets (min 32 bytes — generate with: openssl rand -base64 48)
APP_JWT_SECRET=change_me_jwt_secret_must_be_at_least_32_bytes_long_here
APP_JWT_REFRESH_SECRET=change_me_refresh_secret_at_least_32_bytes_long_here
APP_ADMIN_JWT_SECRET=change_me_admin_jwt_secret_at_least_32_bytes_long

# MinIO
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=change_me_minio_password
MINIO_BUCKET_KYC=kyc-documents
MINIO_BUCKET_STATEMENTS=statements

# Anthropic AI (set APP_USE_MOCK_AI=false and add real key for live AI)
ANTHROPIC_API_KEY=sk-ant-replace-with-your-real-key
APP_USE_MOCK_AI=true

# Mail (Mailpit — no password needed for local dev)
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_USERNAME=noreply@qbank.local
MAIL_PASSWORD=

# TOTP Encryption (exactly 16 chars for AES-128)
TOTP_ENCRYPTION_KEY=change_me_totp16c

# AML
AML_VELOCITY_THRESHOLD=5
AML_VELOCITY_WINDOW_HOURS=1
AML_LARGE_OUTBOUND_THRESHOLD=10000

# CORS
APP_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
EOF
  warn ".env created from template. Fill in the required values and re-run ./start.sh"
  exit 0
fi

# Validate required vars
declare -a REQUIRED_VARS=(
  "POSTGRES_PASSWORD"
  "REDIS_PASSWORD"
  "APP_JWT_SECRET"
  "APP_JWT_REFRESH_SECRET"
  "APP_ADMIN_JWT_SECRET"
  "MINIO_ROOT_PASSWORD"
  "TOTP_ENCRYPTION_KEY"
)
missing=()
for k in "${REQUIRED_VARS[@]}"; do
  v=$(grep -E "^${k}=" "$ROOT/.env" 2>/dev/null | cut -d= -f2- | tr -d ' \r')
  if [ -z "$v" ] || [[ "$v" == change_me* ]]; then
    missing+=("$k")
  fi
done
if [ ${#missing[@]} -gt 0 ]; then
  warn "The following .env values are missing or still set to placeholders:"
  for m in "${missing[@]}"; do
    echo "    - $m"
  done
  fail "Update .env and re-run ./start.sh"
fi
ok ".env looks good."

# ── Step 3: Port conflict check ─────────────────────────────────
step "Checking ports"
declare -A PORTS=(
  [3000]="Customer Portal"
  [3001]="Admin Portal"
  [8080]="Backend API"
  [5432]="PostgreSQL"
  [6379]="Redis"
  [9000]="MinIO API"
  [9001]="MinIO Console"
  [8025]="Mailpit UI"
  [1025]="Mailpit SMTP"
  [6333]="Qdrant"
)

for port in "${!PORTS[@]}"; do
  service="${PORTS[$port]}"
  if lsof -iTCP:"$port" -sTCP:LISTEN -n -P > /dev/null 2>&1; then
    warn "Port $port ($service) is already in use."
    read -rp "  Kill the process on port $port? (y/N): " c
    if [[ "$c" =~ ^[Yy]$ ]]; then
      pid=$(lsof -iTCP:"$port" -sTCP:LISTEN -n -P | awk 'NR==2{print $2}')
      kill -9 "$pid" 2>/dev/null || true
      ok "Port $port freed."
    else
      fail "Free port $port manually and re-run."
    fi
  else
    ok "Port $port ($service) free."
  fi
done

# ── Step 4: Create required host-mount directories ───────────────
step "Creating directories"
for d in data uploads; do
  if [ ! -d "$ROOT/$d" ]; then
    mkdir -p "$ROOT/$d"
    ok "Created $d/"
  fi
done

# ── Step 5: Build & start ────────────────────────────────────────
step "Building and starting QBank"
cd "$ROOT/devops"

if $CLEAN; then
  echo "  Building without cache..."
  docker compose build --no-cache
else
  docker compose build
fi

docker compose up -d

echo -e "\n  ${G}QBank is starting!${N}"
echo ""
echo "  Customer portal  →  http://localhost:3000"
echo "  Admin portal     →  http://localhost:3001"
echo "  Backend API      →  http://localhost:8080/api/health"
echo "  Mailpit (email)  →  http://localhost:8025"
echo "  MinIO console    →  http://localhost:9001"
echo "  Qdrant UI        →  http://localhost:6333/dashboard"
echo ""
echo "  Default admin:   admin@demobank.com / Admin@1234"
echo ""
echo "  Logs   →  cd devops && docker compose logs -f"
echo "  Stop   →  ./start.sh --stop"
echo ""
