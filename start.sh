#!/usr/bin/env bash
# start.sh — One-command startup for QBank (Linux / Mac / WSL / Git Bash)
# Usage: ./start.sh             (normal start)
#        ./start.sh --clean     (rebuild without cache)
#        ./start.sh --stop      (stop all containers)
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
warn() { echo -e "  ${Y}[!] $1${N}"; }
fail() { echo -e "  ${R}[X] $1${N}"; exit 1; }

# ── Stop mode ────────────────────────────────────────────────────────────────
if $STOP; then
  cd "$ROOT/devops"
  docker compose down
  echo -e "\n  ${G}QBank stopped.${N}"
  exit 0
fi

echo -e "\n  ${M}QBank — AI-Native Banking Platform${N}"
echo -e "  ${M}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${N}"

# ── 1. Docker check ───────────────────────────────────────────────────────────
step "Checking Docker"
docker info > /dev/null 2>&1 || fail "Docker is not running. Start Docker Desktop first."
ok "Docker is running."

# ── 2. .env check ─────────────────────────────────────────────────────────────
step "Checking .env"
ENV_FILE="$ROOT/.env"
if [ ! -f "$ENV_FILE" ]; then
  cat > "$ENV_FILE" <<'EOF'
# QBank Environment — fill in all values then re-run ./start.sh
# ─── PostgreSQL ──────────────────────────────────────────────
POSTGRES_DB=qbank
POSTGRES_USER=qbank
POSTGRES_PASSWORD=qbank_secret_change_me
# ─── Redis ────────────────────────────────────────────────────
REDIS_PASSWORD=redis_secret_change_me
# ─── JWT Secrets (generate: openssl rand -base64 48) ──────────
JWT_SECRET=CHANGE_ME_base64_encoded_256bit_key_for_customer_access_tokens
JWT_REFRESH_SECRET=CHANGE_ME_base64_encoded_256bit_key_for_customer_refresh_tokens
ADMIN_JWT_SECRET=CHANGE_ME_base64_encoded_256bit_key_for_admin_tokens
# ─── MinIO ───────────────────────────────────────────────────
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin_secret_change_me
# ─── Qdrant ──────────────────────────────────────────────────
QDRANT_URL=http://qdrant:6333
# ─── AI (set APP_USE_MOCK_AI=true for local dev) ─────────────
ANTHROPIC_API_KEY=sk-ant-CHANGE_ME
APP_USE_MOCK_AI=true
# ─── TOTP Encryption (generate: openssl rand -base64 32) ──────
TOTP_ENCRYPTION_KEY=CHANGE_ME_base64_encoded_256bit_totp_encryption_key
# ─── Mail ────────────────────────────────────────────────────
MAIL_USERNAME=noreply@qbank.local
MAIL_PASSWORD=
# ─── CORS ────────────────────────────────────────────────────
APP_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
EOF
  warn ".env created at $ENV_FILE"
  warn "Fill in the required values and re-run ./start.sh"
  exit 0
fi
ok ".env file found."

# ── 3. Required env var validation ────────────────────────────────────────────
step "Validating required env vars"
REQUIRED_VARS=(
  "POSTGRES_PASSWORD"
  "REDIS_PASSWORD"
  "JWT_SECRET"
  "JWT_REFRESH_SECRET"
  "ADMIN_JWT_SECRET"
  "MINIO_ROOT_PASSWORD"
  "TOTP_ENCRYPTION_KEY"
)
MISSING=()
for key in "${REQUIRED_VARS[@]}"; do
  val=$(grep -E "^${key}=" "$ENV_FILE" 2>/dev/null | cut -d= -f2- | tr -d ' ')
  if [ -z "$val" ] || [[ "$val" == CHANGE_ME* ]]; then
    MISSING+=("$key")
  fi
done
if [ ${#MISSING[@]} -gt 0 ]; then
  fail "Missing or unfilled values in .env: ${MISSING[*]}"
fi
ok "All required env vars are set."

# ── 4. Port conflict check ─────────────────────────────────────────────────────
step "Checking port availability"
PORTS=(3000 3001 8080 5432 6379 9000 9001 6333 1025 8025)
for p in "${PORTS[@]}"; do
  if lsof -iTCP:"$p" -sTCP:LISTEN -n -P > /dev/null 2>&1; then
    warn "Port $p is in use."
    read -rp "  Kill process on port $p? (y/N): " c
    if [[ "$c" =~ ^[Yy]$ ]]; then
      PID=$(lsof -iTCP:"$p" -sTCP:LISTEN -n -P | awk 'NR==2{print $2}')
      kill -9 "$PID" 2>/dev/null && ok "Port $p freed." || warn "Could not kill process on port $p — free it manually."
    else
      fail "Port $p is in use. Free it manually and re-run."
    fi
  else
    ok "Port $p free."
  fi
done

# ── 5. Create required host directories ───────────────────────────────────────
step "Creating required directories"
for d in "data" "data/postgres" "data/redis" "data/minio" "data/qdrant"; do
  if [ ! -d "$ROOT/$d" ]; then
    mkdir -p "$ROOT/$d"
    ok "Created $d/"
  fi
done

# ── 6. Build & Start ──────────────────────────────────────────────────────────
step "Starting QBank"
cd "$ROOT/devops"
if $CLEAN; then
  echo "  Building without cache (--clean)..."
  docker compose --env-file "$ENV_FILE" build --no-cache
else
  docker compose --env-file "$ENV_FILE" build
fi
docker compose --env-file "$ENV_FILE" up -d

echo -e "\n  ${G}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${N}"
echo -e "  ${G}QBank started successfully!${N}"
echo -e "  ${G}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${N}"
echo ""
echo "  Customer Portal  → http://localhost:3000"
echo "  Admin Portal     → http://localhost:3001"
echo "  Backend API      → http://localhost:8080"
echo "  API Health       → http://localhost:8080/api/health"
echo "  MailPit Web UI   → http://localhost:8025"
echo "  MinIO Console    → http://localhost:9001"
echo "  Qdrant Dashboard → http://localhost:6333/dashboard"
echo ""
echo "  Logs  → ./start.sh --logs  (or: cd devops && docker compose logs -f)"
echo "  Stop  → ./start.sh --stop"
echo ""
echo "  Default credentials (see README for full list):"
echo "    Admin login: admin@demobank.com / Admin@1234"
echo "    Demo customer: customer@demo.com / Demo@1234"
