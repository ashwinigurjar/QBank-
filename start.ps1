# start.ps1 — One-command startup for QBank (Windows PowerShell)
# Usage: .\start.ps1            (normal start)
#        .\start.ps1 -Clean     (rebuild without cache)
#        .\start.ps1 -Stop      (stop all containers)
param(
    [switch]$Clean,
    [switch]$Stop
)
$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot

function Write-Step { param($m) Write-Host "`n==> $m" -ForegroundColor Cyan }
function Write-OK   { param($m) Write-Host "  [OK] $m" -ForegroundColor Green }
function Write-Warn { param($m) Write-Host "  [!]  $m" -ForegroundColor Yellow }
function Abort      { param($m) Write-Host "  [X]  $m" -ForegroundColor Red; exit 1 }

if ($Stop) {
    Set-Location "$Root\devops"
    docker compose down
    Write-Host "`n  QBank stopped." -ForegroundColor Green
    exit 0
}

Write-Host "`n  QBank — AI-Native Banking Platform" -ForegroundColor Magenta
Write-Host "  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta

# ── 1. Docker check ───────────────────────────────────────────────────────────
Write-Step "Checking Docker"
try { docker info 2>&1 | Out-Null }
catch { Abort "Docker is not running. Start Docker Desktop first." }
Write-OK "Docker is running."

# ── 2. .env check ─────────────────────────────────────────────────────────────
Write-Step "Checking .env"
$EnvFile = "$Root\.env"
if (-not (Test-Path $EnvFile)) {
    Set-Content $EnvFile @"
# QBank Environment — fill in all values then re-run .\start.ps1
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
"@
    Write-Warn ".env created at $EnvFile"
    Write-Warn "Fill in the required values and re-run .\start.ps1"
    if (Get-Command notepad -ErrorAction SilentlyContinue) { notepad $EnvFile }
    exit 0
}
Write-OK ".env file found."

# ── 3. Required env var validation ────────────────────────────────────────────
Write-Step "Validating required env vars"
$Vars = @{}
Get-Content $EnvFile | ForEach-Object {
    if ($_ -match '^([^#][^=]+)=(.*)$') {
        $Vars[$matches[1].Trim()] = $matches[2].Trim()
    }
}
$RequiredVars = @(
    "POSTGRES_PASSWORD",
    "REDIS_PASSWORD",
    "JWT_SECRET",
    "JWT_REFRESH_SECRET",
    "ADMIN_JWT_SECRET",
    "MINIO_ROOT_PASSWORD",
    "TOTP_ENCRYPTION_KEY"
)
$Missing = $RequiredVars | Where-Object {
    -not $Vars[$_] -or $Vars[$_] -like "CHANGE_ME*"
}
if ($Missing) {
    Write-Warn "Missing or unfilled values in .env: $($Missing -join ', ')"
    if (Get-Command notepad -ErrorAction SilentlyContinue) { notepad $EnvFile }
    Abort "Fill in the missing values and re-run."
}
Write-OK "All required env vars are set."

# ── 4. Port conflict check ─────────────────────────────────────────────────────
Write-Step "Checking port availability"
@(3000, 3001, 8080, 5432, 6379, 9000, 9001, 6333, 1025, 8025) | ForEach-Object {
    $p = $_
    $used = netstat -ano 2>$null | Select-String ":$p\s" | Select-String "LISTENING"
    if ($used) {
        Write-Warn "Port $p is in use."
        $choice = Read-Host "  Kill process on port $p? (y/N)"
        if ($choice -ieq 'y') {
            $pidNum = ($used | Select-Object -First 1).ToString() -replace '.*\s+(\d+)\s*$', '$1'
            try {
                Stop-Process -Id ([int]$pidNum.Trim()) -Force
                Write-OK "Port $p freed."
            } catch {
                Write-Warn "Could not kill process $pidNum — free port $p manually."
            }
        } else {
            Abort "Free port $p manually and re-run."
        }
    } else {
        Write-OK "Port $p free."
    }
}

# ── 5. Create required host directories ───────────────────────────────────────
Write-Step "Creating required directories"
@("data", "data\postgres", "data\redis", "data\minio", "data\qdrant") | ForEach-Object {
    $d = "$Root\$_"
    if (-not (Test-Path $d)) {
        New-Item -ItemType Directory -Path $d -Force | Out-Null
        Write-OK "Created $_"
    }
}

# ── 6. Build & Start ──────────────────────────────────────────────────────────
Write-Step "Starting QBank"
Set-Location "$Root\devops"
if ($Clean) {
    Write-Host "  Building without cache (--clean)..."
    docker compose --env-file "$EnvFile" build --no-cache
} else {
    docker compose --env-file "$EnvFile" build
}
docker compose --env-file "$EnvFile" up -d

Write-Host "`n  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host "  QBank started successfully!" -ForegroundColor Green
Write-Host "  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host ""
Write-Host "  Customer Portal  -> http://localhost:3000"
Write-Host "  Admin Portal     -> http://localhost:3001"
Write-Host "  Backend API      -> http://localhost:8080"
Write-Host "  API Health       -> http://localhost:8080/api/health"
Write-Host "  MailPit Web UI   -> http://localhost:8025"
Write-Host "  MinIO Console    -> http://localhost:9001"
Write-Host "  Qdrant Dashboard -> http://localhost:6333/dashboard"
Write-Host ""
Write-Host "  Logs -> cd devops; docker compose logs -f"
Write-Host "  Stop -> .\start.ps1 -Stop"
Write-Host ""
Write-Host "  Default credentials (see README for full list):"
Write-Host "    Admin login: admin@demobank.com / Admin@1234"
Write-Host "    Demo customer: customer@demo.com / Demo@1234"
