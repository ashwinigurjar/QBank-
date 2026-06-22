# ─────────────────────────────────────────────────────────────────────────────
# QBank — Makefile
# Convenience targets for common development operations
# ─────────────────────────────────────────────────────────────────────────────

.PHONY: up down logs ps build rebuild reset-db test-backend seed shell-backend shell-db lint-backend help

COMPOSE = docker compose -f devops/docker-compose.yml
COMPOSE_ENV = --env-file .env

## up: Start all services (build if needed)
up:
	$(COMPOSE) $(COMPOSE_ENV) up --build -d
	@echo ""
	@echo "  ✅ QBank is starting up..."
	@echo "  Customer Portal → http://localhost:3000"
	@echo "  Admin Portal    → http://localhost:3001"
	@echo "  Backend API     → http://localhost:8080"
	@echo "  MailPit UI      → http://localhost:8025"
	@echo "  MinIO Console   → http://localhost:9001"
	@echo "  Qdrant UI       → http://localhost:6333/dashboard"

## down: Stop all services and remove containers
down:
	$(COMPOSE) $(COMPOSE_ENV) down

## down-v: Stop all services and remove containers + volumes (DESTRUCTIVE)
down-v:
	$(COMPOSE) $(COMPOSE_ENV) down -v
	@echo "  ⚠️  All volumes removed — database and storage data is gone."

## logs: Tail logs from all services
logs:
	$(COMPOSE) $(COMPOSE_ENV) logs -f

## logs-backend: Tail backend logs only
logs-backend:
	$(COMPOSE) $(COMPOSE_ENV) logs -f backend

## ps: Show running container status
ps:
	$(COMPOSE) $(COMPOSE_ENV) ps

## build: Build all Docker images
build:
	$(COMPOSE) $(COMPOSE_ENV) build

## rebuild: Rebuild all images without cache
rebuild:
	$(COMPOSE) $(COMPOSE_ENV) build --no-cache

## reset-db: Drop and recreate the PostgreSQL volume (DESTRUCTIVE)
reset-db:
	@echo "⚠️  This will destroy all database data. Press Ctrl+C to cancel..."
	@sleep 5
	$(COMPOSE) $(COMPOSE_ENV) stop postgres
	$(COMPOSE) $(COMPOSE_ENV) rm -f postgres
	docker volume rm $$(docker volume ls -q | grep qbank.*postgres) 2>/dev/null || true
	$(COMPOSE) $(COMPOSE_ENV) up -d postgres
	@echo "✅ PostgreSQL volume reset. Flyway will re-run migrations on next backend start."

## test-backend: Run backend unit tests inside Docker
test-backend:
	$(COMPOSE) $(COMPOSE_ENV) run --rm \
		-e SPRING_PROFILES_ACTIVE=test \
		-e APP_USE_MOCK_AI=true \
		backend \
		sh -c "cd /build && mvn test"

## seed: Apply V4 seed data (requires backend to be healthy)
seed:
	@echo "Running V4 seed data..."
	docker exec qbank-postgres psql \
		-U $$(grep POSTGRES_USER .env | cut -d= -f2) \
		-d $$(grep POSTGRES_DB .env | cut -d= -f2) \
		-f /docker-entrypoint-initdb.d/V4__seed_demo_data.sql 2>/dev/null || \
	echo "Note: Use 'make shell-db' and run \\i /path/to/V4__seed_demo_data.sql manually"

## shell-backend: Open a shell in the running backend container
shell-backend:
	docker exec -it qbank-backend sh

## shell-db: Open a psql shell in the running postgres container
shell-db:
	docker exec -it qbank-postgres psql \
		-U $$(grep POSTGRES_USER .env | cut -d= -f2) \
		-d $$(grep POSTGRES_DB .env | cut -d= -f2)

## lint-backend: Run checkstyle on backend source
lint-backend:
	cd backend && mvn checkstyle:check

## help: Show this help message
help:
	@echo ""
	@echo "QBank Development Commands"
	@echo "══════════════════════════"
	@grep -E '^## ' $(MAKEFILE_LIST) | sed 's/## //' | awk -F': ' '{printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'
	@echo ""
