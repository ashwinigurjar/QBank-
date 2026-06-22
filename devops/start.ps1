# ═══════════════════════════════════════════════════════════════
#  QBank — One-command startup (Windows PowerShell)
#  Usage: .\start.ps1            (normal start)
#         .\start.ps1 -Clean     (rebuild without cache)
#         .\start.ps1 -Stop      (stop all containers)
# ═══════════════════════════════════════════════════════════════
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

# ── Stop mode ───────────────────────────────────────────────────
if ($Stop) {
    Write-Host "`n  QBank — stopping containers" -ForegroundColor Magenta
    Set-Location "$Root\devops"
    docker compose down
    Write-Host "`n  Stopped." -ForegroundColor Green
    exit 0
}

Write-Host "`n  QBank — AI-Native Banking Platform — startup" -ForegroundColor Magenta

# ── Step 1: Docker check ────────────────────────────────────────
Write-Step "Checking Docker"
try {
    docker info 2>&1 | Out-Null
} catch {
    Abort "Docker is not running. Start Docker Desktop first."
}
Write-OK "Docker is running."

# ── Step 2: .env check ──────────────────────────────────────────
Write-Step "Checking .env"
$EnvFile = "$Root\.env"

if (-not (Test-Path $EnvFile)) {
    $envContent = @"
# QBank — fill in the values below, then re-run .\start.ps1

# PostgreSQL
POSTGRES_DB=qbank
POSTGRES_USER=qbank
POSTGRES_PASSWORD=change_me_postgres_password

# Redis
REDIS_PASSWORD=change_me_redis_password

# JWT Secrets (min 32 bytes)
APP_JWT_SECRET=change_me_jwt_secret_must_be_at_least_32_bytes_long_here
APP_JWT_REFRESH_SECRET=change_me_refresh_secret_at_least_32_bytes_long_here
APP_ADMIN_JWT_SECRET=change_me_admin_jwt_secret_at_least_32_bytes_long

# MinIO
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=change_me_minio_password
MINIO_BUCKET_KYC=kyc-documents
MINIO_BUCKET_STATEMENTS=statements

# Anthropic AI
ANTHROPIC_API_KEY=sk-ant-replace-with-your-real-key
APP_USE_MOCK_AI=true

# Mail (Mailpit local)
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_USERNAME=noreply@qbank.local
MAIL_PASSWORD=

# TOTP Encryption (exactly 16 chars)
TOTP_ENCRYPTION_KEY=change_me_totp16c

# AML
AML_VELOCITY_THRESHOLD=5
AML_VELOCITY_WINDOW_HOURS=1
AML_LARGE_OUTBOUND_THRESHOLD=10000

# CORS
APP_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
"@
    Set-Content -Path $EnvFile -Value $envContent -Encoding UTF8
    Write-Warn ".env created from template. Fill in the required values and re-run."
    if (Get-Command notepad -ErrorAction SilentlyContinue) { notepad $EnvFile }
    exit 0
}

# Parse .env
$vars = @{}
Get-Content $EnvFile | ForEach-Object {
    if ($_ -match '^([^#\s][^=]+)=(.*)$') {
        $vars[$matches[1].Trim()] = $matches[2].Trim()
    }
}

# Validate required vars
$requiredVars = @(
    "POSTGRES_PASSWORD",
    "REDIS_PASSWORD",
    "APP_JWT_SECRET",
    "APP_JWT_REFRESH_SECRET",
    "APP_ADMIN_JWT_SECRET",
    "MINIO_ROOT_PASSWORD",
    "TOTP_ENCRYPTION_KEY"
)
$missingVars = $requiredVars | Where-Object {
    -not $vars[$_] -or $vars[$_].StartsWith("change_me")
}
if ($missingVars) {
    Write-Warn "The following .env values are missing or still placeholders:"
    $missingVars | ForEach-Object { Write-Host "    - $_" -ForegroundColor Yellow }
    if (Get-Command notepad -ErrorAction SilentlyContinue) { notepad $EnvFile }
    Abort "Update .env and re-run .\start.ps1"
}
Write-OK ".env looks good."

# ── Step 3: Port conflict check ─────────────────────────────────
Write-Step "Checking ports"
$portsToCheck = @{
    3000 = "Customer Portal"
    3001 = "Admin Portal"
    8080 = "Backend API"
    5432 = "PostgreSQL"
    6379 = "Redis"
    9000 = "MinIO API"
    9001 = "MinIO Console"
    8025 = "Mailpit UI"
    1025 = "Mailpit SMTP"
    6333 = "Qdrant"
}

foreach ($port in $portsToCheck.Keys) {
    $service = $portsToCheck[$port]
    $used = netstat -ano 2>$null | Select-String ":$port\s" | Select-String "LISTENING"
    if ($used) {
        Write-Warn "Port $port ($service) is already in use."
        $choice = Read-Host "  Kill the process on port $port? (y/N)"
        if ($choice -eq 'y' -or $choice -eq 'Y') {
            $pidLine = ($used | Select-Object -First 1).ToString()
            $pidVal  = ($pidLine -replace '.*\s+(\d+)\s*$', '$1').Trim()
            try {
                Stop-Process -Id ([int]$pidVal) -Force
                Write-OK "Port $port freed."
            } catch {
                Abort "Could not kill process $pidVal on port $port. Free it manually and re-run."
            }
        } else {
            Abort "Free port $port manually and re-run."
        }
    } else {
        Write-OK "Port $port ($service) free."
    }
}

# ── Step 4: Create required host-mount directories ───────────────
Write-Step "Creating directories"
@("data", "uploads") | ForEach-Object {
    $dir = "$Root\$_"
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-OK "Created $_\"
    }
}

# ── Step 5: Build & start ────────────────────────────────────────
Write-Step "Building and starting QBank"
Set-Location "$Root\devops"

if ($Clean) {
    Write-Host "  Building without cache..." -ForegroundColor Yellow
    docker compose build --no-cache
} else {
    docker compose build
}

docker compose up -d

Write-Host "`n  QBank is starting!" -ForegroundColor Green
Write-Host ""
Write-Host "  Customer portal  ->  http://localhost:3000"
Write-Host "  Admin portal     ->  http://localhost:3001"
Write-Host "  Backend API      ->  http://localhost:8080/api/health"
Write-Host "  Mailpit (email)  ->  http://localhost:8025"
Write-Host "  MinIO console    ->  http://localhost:9001"
Write-Host "  Qdrant UI        ->  http://localhost:6333/dashboard"
Write-Host ""
Write-Host "  Default admin:   admin@demobank.com / Admin@1234"
Write-Host ""
Write-Host "  Logs   ->  cd devops; docker compose logs -f"
Write-Host "  Stop   ->  .\start.ps1 -Stop"
Write-Host ""
